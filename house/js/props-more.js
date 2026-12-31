/* The house prop collection, part two (2026-12-31): the 33 room, kitchen and night-patch props, and the 3 garden tools,
 * and the aquarium shop props (group A, from Fish Tanks).
 * Kept out of house/js/props.js so the games that load props.js don't download drawings they don't use.
 * Load it AFTER house/js/props.js (it registers into the same window.HOUSE_PROPS with HOUSE_PROPS.add):
 *   <script src="../house/js/props.js"></script><script src="../house/js/props-more.js"></script>
 * A game that adopts one of these loads this file too (and lists it in its sw.js), or copies the function in.
 * house/props.html (the gallery) loads both. */

/* ======================= the room, kitchen and night-patch props (2026-12-31) =======================
 * Jaime: new scenes start from our best drawings, not plain first drafts. Each prop below is copied and adapted
 * from the best existing drawing in the repo (the comment and `source` name the file and function); every one has a
 * day colouring and a night one ({ night: true }) matching the spooky version where one exists, and named colours in
 * pal that a game can override with { palette }. The games keep their own copies until they are touched anyway. */

/* ---------- group F: furniture (book-row, book-lying, bookcase, grandfather-clock, wall-clock, fireplace, candle, window) ----------
 * The best furniture drawings from the rooms and the manor (2026-12-31, Jaime: "no more goofy-looking books, clocks, rugs
 * and armchairs"), copied from their sources and fitted into the prop box. Each takes { night: true } for the Lantern Manor
 * colouring (lantern-festival/js/manor.js), and palette keys to recolour. The outline stays the house #7a4e32 by night too
 * (a game with its own night outline swaps it, like galaxies' prop()).
 * Big pieces are drawn in their source coordinates and scaled into the box; S(w) keeps the outline at house weight
 * (a source width of 2.2 becomes about 1.6 box units) whatever the scale. */
(function () {
  "use strict";
  const H = window.HOUSE_PROPS, O = H.P.O;
  const f = (n) => Math.round(n * 100) / 100;
  // the outline at a source width w, drawn at scale sc: 2.2 -> ~1.57 box units, 1 -> ~0.85, 0.6 -> ~0.6
  const Sk = (sc) => (w = 2) => `stroke="${O}" stroke-width="${f((0.25 + 0.6 * w) / sc)}" stroke-linejoin="round" stroke-linecap="round"`;
  const at = (sc, tx, ty, inner) => `<g transform="scale(${f(sc)}) translate(${f(-tx)} ${f(-ty)})">${inner}</g>`;

  // the book colours: [cover, its shaded edge] (day: the Book Nook's; night: the manor's BK)
  const BK_DAY = [["#b85a4a", "#9a4a3c"], ["#4f6688", "#3f5470"], ["#d4a843", "#b88f35"], ["#7d8f55", "#65763f"], ["#8a5a7a", "#734866"], ["#b8643e", "#9a5232"], ["#7fa3a0", "#5f8380"]];
  const BK_NIGHT = [["#9e4a3c", "#7e3a30"], ["#3e5272", "#33445e"], ["#b88f35", "#94722a"], ["#6a7a46", "#56643a"], ["#74486a", "#5e3a56"], ["#b8643e", "#9a5232"], ["#4f6e6b", "#405a58"]];
  const BOOKS = { day: { band: "#d4a843", band2: "#efe4cc", label: "#efe4cc", mark: "#a8865a", page: "#efe4cc", pageL: "#c9b99a", pageD: "#d8ccb0", light: "#f2e6cc" },
    night: { band: "#e0bd72", band2: "#d8cdb4", label: "#d8cdb4", mark: "#5a3e2a", page: "#d8cdb4", pageL: "#b0a68e", pageD: "#c4b89c", light: "#c4b89c" } };

  // a book standing up (room-booknook2.js upBook2 / manor.js spine): a spine with a rounded head cap, raised bands, a title
  // label with lettering marks (or a gilt diamond), a light edge and a shaded edge. x the left edge, base its foot.
  function upBook(x, base, w, h, col, c, kind, S) {
    const t = base - h, [cv, cs] = col;
    let s = `<path d="M${f(x)},${base} V${f(t + 1.6)} Q${f(x + w / 2)},${f(t - 1)} ${f(x + w)},${f(t + 1.6)} V${base}Z" fill="${cv}" ${S(1.3)}/>`;
    s += `<path d="M${f(x + w - 1.7)},${f(t + 1.5)} H${f(x + w - 0.55)} V${base - 0.55} H${f(x + w - 1.7)}Z" fill="${cs}"/>`;
    s += `<path d="M${f(x + 0.6)},${f(t + 3.6)} H${f(x + w - 0.6)} M${f(x + 0.6)},${f(t + 5.4)} H${f(x + w - 0.6)} M${f(x + 0.6)},${base - 3} H${f(x + w - 0.6)}" stroke="${c.band}" stroke-width=".8"/>`;
    if (kind === 1) s += `<path d="M${f(x + w / 2)},${f(t + h * 0.4)} l${f(w * 0.28)},${f(h * 0.08)} l${f(-w * 0.28)},${f(h * 0.08)} l${f(-w * 0.28)},${f(-h * 0.08)}Z" fill="${c.band}"/><circle cx="${f(x + w / 2)}" cy="${f(t + h * 0.48)}" r=".6" fill="${cv}"/>`;
    else if (kind === 0) s += `<path d="M${f(x + 1.3)},${f(t + h * 0.34)} H${f(x + w - 1.9)} V${f(t + h * 0.34 + Math.min(6, h * 0.24))} H${f(x + 1.3)}Z" fill="${c.label}"/>` +
      `<path d="M${f(x + 2.1)},${f(t + h * 0.34 + 1.7)} H${f(x + w - 2.7)} M${f(x + 2.1)},${f(t + h * 0.34 + 3.4)} H${f(x + w - 3.3)}" stroke="${c.mark}" stroke-width=".6"/>`;
    return s;
  }
  // a book lying flat (room-booknook2.js flatBook): spine on the left with two bands, the cream page block between the boards
  function flatBook(x, y, w, h, col, c, S) {
    const t = Math.max(1.4, h * 0.16), sp = Math.min(7, Math.max(4.6, w * 0.16)), [cv, cs] = col;
    let b = `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="1.4" fill="${cv}" ${S(1.3)}/>` +
      `<rect x="${f(x + sp)}" y="${f(y + t)}" width="${f(w - sp - 1.2)}" height="${f(h - t * 2)}" fill="${c.page}"/>` +
      `<path d="M${f(x + sp)},${f(y + t + 0.5)} H${f(x + w - 1.2)}" stroke="${c.pageD}" stroke-width=".8"/>`;
    const n = Math.max(1, Math.round((h - t * 2) / 2.6));
    for (let i = 1; i <= n; i++) b += `<path d="M${f(x + sp + 1.6)},${f(y + t + (h - t * 2) * i / (n + 1))} H${f(x + w - 2.4)}" stroke="${c.pageL}" stroke-width=".5"/>`;
    b += `<path d="M${f(x + sp)},${f(y + t)} V${f(y + h - t)}" stroke="${cs}" stroke-width=".9"/>` +
      `<path d="M${f(x + 1.7)},${f(y + 1.1)} V${f(y + h - 1.1)} M${f(x + sp - 1.7)},${f(y + 1.1)} V${f(y + h - 1.1)}" stroke="${c.band}" stroke-width=".85"/>`;
    return b;
  }

  // ---------- book-row: room-booknook2.js upBook2 + lantern-festival/js/manor.js spine (a row of standing books) ----------
  H.add("book-row", {
    variants: 2, line: 1.3, pal: BOOKS,
    about: "a row of standing books with banded spines, title labels and gilt diamonds, the last one leaning (2 arrangements)",
    source: "arcade/js/room-booknook2.js upBook2 (the shelf books) + lantern-festival/js/manor.js spine (night colours)",
    draw(v, k) {
      const c = k.c, BK = k.night ? BK_NIGHT : BK_DAY, S = Sk(1);
      const rows = [
        [[-17, 6.4, 30, 0, 0], [-10.6, 7, 34, 1, 1], [-3.6, 5.6, 27, 2, 2], [2, 7, 32, 3, 0]],
        [[-17, 7, 33, 6, 1], [-10, 5.6, 26, 5, 0], [-4.4, 6.6, 36, 1, 0], [2.2, 6, 29, 4, 1]],
      ][v];
      let s = `<ellipse cx="0" cy="-.3" rx="18" ry="1.5" fill="#5a3e2a" opacity=".14"/>`;
      for (const [x, w, h, b, kind] of rows) s += upBook(x, 0, w, h, BK[b], c, kind, S);
      // the last book leans on its neighbour, its foot corner on the shelf
      const lb = v ? [9.2, 6.6, 30, 3, 0] : [9, 6.2, 28, 4, 1];
      s += `<g transform="rotate(${v ? 16 : 18} ${lb[0]} 0)">${upBook(lb[0], 0, lb[1], lb[2], BK[lb[3]], c, lb[4], S)}</g>`;
      return s;
    },
  });

  // ---------- book-lying: room-booknook2.js flatBook (books lying flat, spines to the front) ----------
  H.add("book-lying", {
    variants: 3, line: 1.3, pal: BOOKS,
    about: "books lying flat, spines to the front with two bands each and the cream page block between the boards (1, 2 or 3 books; the top one has a ribbon)",
    source: "arcade/js/room-booknook2.js flatBook (and the stack() ribbon) + lantern-festival/js/manor.js flat (night colours)",
    draw(v, k) {
      const c = k.c, BK = k.night ? BK_NIGHT : BK_DAY, S = Sk(1);
      const books = [[[-17, 34, 10, 0]], [[-17, 34, 9, 1], [-14, 29, 8, 5]], [[-17, 34, 9, 3], [-15, 31, 7.4, 0], [-12.6, 26, 8.4, 1]]][v];
      let s = `<ellipse cx="0" cy="-.3" rx="18" ry="1.5" fill="#5a3e2a" opacity=".14"/>`, y = 0;
      books.forEach(([x, w, h, b], i) => {
        y -= h;
        s += flatBook(x, y, w, h, BK[b], c, S);
        if (i === books.length - 1) { const bx = x + w - 7; s += `<path d="M${f(bx)},${f(y + h)} C${f(bx + .7)},${f(y + h + 3)} ${f(bx - 1)},${f(y + h + 4.4)} ${f(bx)},${f(y + h + 6.4)} L${f(bx + 1.4)},${f(y + h + 5)} L${f(bx + 2.4)},${f(y + h + 6.8)} C${f(bx + 1.8)},${f(y + h + 4)} ${f(bx + 2.4)},${f(y + h + 2)} ${f(bx + 2)},${f(y + h)}Z" fill="${k.night ? "#a8503a" : "#b85a4a"}" ${S(.9)}/>`; }
      });
      return s;
    },
  });

  // ---------- bookcase: lantern-festival/js/manor.js bookcase (crown, scalloped frieze, rosette, hourglass, globe) with
  // the room-booknook2.js shelf2 colours by day ----------
  H.add("bookcase", {
    variants: 1, line: 1.6,
    pal: {
      day: { case: "#8a5a3a", caseL: "#9e6c48", back: "#5a3a26", shelf: "#9e6c48", shelfL: "#c48e58", carve: "#c48e58", carveD: "#74482d", glass: "#a9bfd2", sea: "#7d97b5", land: "#7d8f55", brass: "#c9a050", brassL: "#e0bd72", brassD: "#a8823a", sand: "#e0b860", ink: "#7a4e32" },
      night: { case: "#5c3626", caseL: "#7a4a32", back: "#3a2218", shelf: "#7a4a32", shelfL: "#965e40", carve: "#a0663f", carveD: "#7e4c2c", glass: "#3f6472", sea: "#3f6472", land: "#6a7a46", brass: "#c9a050", brassL: "#e0bd72", brassD: "#a8823a", sand: "#f0a85a", ink: "#3a2a2a" },
    },
    about: "a carved bookcase: a crown with a scalloped frieze and a rosette, three shelves of banded books (some leaning, some lying), a brass hourglass, a little globe and the house book stack",
    source: "lantern-festival/js/manor.js bookcase (shape) + arcade/js/room-booknook2.js shelf2 (the walnut crown's day colours)",
    draw(v, k) {
      const c = k.c, sc = 40 / 116.6, S = Sk(sc), BK = k.night ? BK_NIGHT : BK_DAY, bc = BOOKS[k.night ? "night" : "day"];
      const sp = (x, base, w, h, b, kind) => upBook(x, base, w, h, BK[b], bc, kind, S);
      let o = `<ellipse cx="351" cy="112" rx="40" ry="3.4" fill="#5a3e2a" opacity=".14"/>`;
      o += `<path d="M316 112 V8 H386 V112 Z" fill="${c.case}" ${S(2.2)}/><path d="M322 13 H380 V104 H322 Z" fill="${c.back}"/>`;
      o += `<path d="M318.6 14 C319.6 40 317.8 70 318.8 104 M383.4 18 C382.4 46 384 76 383.2 102" fill="none" stroke="${c.caseL}" stroke-width="1" stroke-linecap="round"/>`;
      // shelf 1 (base 40): books, one leaning, a brass hourglass
      for (const [x, w, h, b, kd] of [[323, 6, 18, 0, 0], [329, 7, 20, 2, 1], [336, 5, 16, 1, 2], [341, 7, 19, 3, 0], [348, 6, 17, 4, 1]]) o += sp(x, 40, w, h, b, kd);
      o += `<g transform="rotate(-16 359 40)">${sp(359, 40, 6, 18, 6, 0)}</g>`;
      o += `<path d="M368 40 H379 V38 H368 Z M368 24 H379 V26 H368 Z" fill="${c.brass}" ${S(1)}/><path d="M370 26 Q370 31 373.5 32 Q370 33 370 38 H377 Q377 33 373.5 32 Q377 31 377 26 Z" fill="${c.glass}" ${S(1)}/>`;
      o += `<path d="M371.2 37.4 Q373.5 33.6 375.8 37.4 Z M372 27.6 H375 Q374.4 29.6 373.5 30.4 Q372.6 29.6 372 27.6 Z" fill="${c.sand}"/><path d="M373.5 31.6 V36" stroke="${c.sand}" stroke-width="0.5"/>`;
      // shelf 2 (base 72): books, one leaning, two lying flat, the globe on its brass stand
      for (const [x, w, h, b, kd] of [[323, 7, 22, 1, 0], [330, 6, 24, 5, 1], [336, 6, 19, 3, 2], [342, 7, 23, 0, 0]]) o += sp(x, 72, w, h, b, kd);
      o += `<g transform="rotate(-14 352 72)">${sp(352, 72, 6, 21, 4, 1)}</g>`;
      o += flatBook(357, 68, 20, 4, BK[2], bc, S) + flatBook(358.4, 64, 17, 4, BK[1], bc, S);
      o += `<path d="M363 64 H373 L371 62 H365 Z" fill="${c.brass}" ${S(0.9)}/><path d="M368 62 V60" stroke="${c.brassD}" stroke-width="1.6"/>`;
      o += `<circle cx="368" cy="54.6" r="5" fill="${c.sea}" ${S(1.1)}/><path d="M365 52 Q367 50.4 368.6 52 Q370 54 368 55.4 Q366.4 56 365.4 54.6 Z M369.6 57 Q371.6 56 372 58" fill="${c.land}"/>`;
      o += `<path d="M362 54.6 A6.2 6.2 0 0 0 374.2 54.6" fill="none" stroke="${c.brass}" stroke-width="1.2"/>`;
      // shelf 3 (base 104): tall books, one leaning, the house book stack
      for (const [x, w, h, b, kd] of [[323, 7, 24, 0, 1], [330, 6, 26, 6, 0], [336, 7, 22, 2, 2]]) o += sp(x, 104, w, h, b, kd);
      o += `<g transform="rotate(-18 346 104)">${sp(346, 104, 6, 22, 3, 0)}</g>`;
      o += H.svg("book", { x: 364, y: 104, size: 32, variant: 2 });
      // the shelves, the plinth, the crown with its scalloped frieze and rosette
      for (const y of [40, 72]) o += `<path d="M321 ${y} H381 V${y + 4} H321 Z" fill="${c.shelf}" ${S(1.4)}/>`;
      o += `<path d="M314 104 H388 V112 H314 Z" fill="${c.shelf}" ${S(1.8)}/><path d="M317 106.6 H385" stroke="${c.shelfL}" stroke-width="1"/>`;
      let hem = "M322 13 H380 V16";
      for (let i = 6; i > 0; i--) hem += ` Q${f(322 + (i - 0.5) * 58 / 6)} 21.4 ${f(322 + (i - 1) * 58 / 6)} 16`;
      o += `<path d="${hem} Z" fill="${c.case}" ${S(1.2)}/>`;
      for (let i = 0; i < 6; i++) o += `<path d="M${f(322 + (i + 0.22) * 58 / 6)} 16.6 Q${f(322 + (i + 0.5) * 58 / 6)} 13.8 ${f(322 + (i + 0.78) * 58 / 6)} 16.6" fill="none" stroke="${c.carve}" stroke-width="0.9" stroke-linecap="round"/>`;
      o += `<path d="M312 2 H390 V8.4 H312 Z" fill="${c.shelf}" ${S(1.8)}/><path d="M315 4.8 H387" stroke="${c.shelfL}" stroke-width="1"/><path d="M314 8.4 H388 V10.6 H314 Z" fill="${c.carveD}" ${S(1.2)}/>`;
      o += `<path d="M343 2 Q345 -3.4 351 -4.2 Q357 -3.4 359 2 Z" fill="${c.shelf}" ${S(1.4)}/><circle cx="351" cy="-0.6" r="2.2" fill="${c.carve}" ${S(1)}/><circle cx="351" cy="-0.6" r="0.8" fill="${c.case}"/>`;
      return at(sc, 351, 112, o);
    },
  });

  // ---------- grandfather-clock: spot-of-tea/js/scene.js clockArt (the five shop designs, CLOCKS) with the
  // lantern-festival/js/manor.js gClock night colours ----------
  const CLOCKS = [
    { name: "walnut moon-dial", c: "#b9794a", c2: "#8f5a36", t: "#dba673", n: ["#7a4a32", "#5c3626", "#a0663f"], top: "moon", inlay: "fan" },
    { name: "green lacquer", c: "#3f7758", c2: "#2f5a45", t: "#e0b040", n: ["#2f5a45", "#1f4031", "#c9a050"], top: "cornice", inlay: "sprig" },
    { name: "burgundy with brass finials", c: "#ae4650", c2: "#8f3540", t: "#e0b040", n: ["#7a3e4a", "#5e2e38", "#c9a050"], top: "finials", inlay: "diamond" },
    { name: "slim ivory and gold", c: "#efdcae", c2: "#d6bd85", t: "#e0b040", n: ["#a89a7e", "#8a7c62", "#c9a050"], top: "point", inlay: "diamond", slim: true },
    { name: "scroll-top sun and moon", c: "#8f5a36", c2: "#754829", t: "#dba673", n: ["#5c3626", "#4a2a1e", "#7a4a32"], top: "scroll", inlay: "star" },
  ];
  H.add("grandfather-clock", {
    variants: 5, line: 1.5,
    pal: {
      day: { gold: "#e0b040", gold2: "#b98528", cream: "#fbf3e2", glass: "#f8f0dc", sky: "#2f4479", shadow: "#cdab7c" },
      night: { gold: "#c9a050", gold2: "#a8823a", cream: "#f2e6cc", glass: "#16262d", sky: "#2c4a63", shadow: "#162a31" },
    },
    about: "a grandfather clock: bracket feet, a plinth with marquetry, the trunk's glass door with two brass weights and the pendulum, the hood with a brass dial plate (5: walnut moon-dial, green lacquer, burgundy with finials, slim ivory, scroll-top sun and moon)",
    source: "spot-of-tea/js/scene.js clockArt (CLOCKS, P.gclock); night colours from lantern-festival/js/manor.js gClock",
    draw(v, k) {
      const D = CLOCKS[v], P = k.c, sc = 40 / 168;
      // a finer outline than the other big pieces: the clock is slim, and the house weight swallowed its trunk
      const S = (w = 2) => `stroke="${O}" stroke-width="${f((0.12 + 0.42 * w) / sc)}" stroke-linejoin="round" stroke-linecap="round"`;
      const [c, c2, t] = k.night ? D.n : [D.c, D.c2, D.t];
      const GOLD = P.gold, GOLD2 = P.gold2, CREAM = P.cream, GL = P.glass, SKY = P.sky, INK = O;
      const hw = D.slim ? 11 : 13, bw = D.slim ? 15 : 17, hd = D.slim ? 16 : 18;
      const R = (x, y, w, h, fl, rx = 2, sw = 2) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fl}" ${S(sw)}/>`;
      const arch = D.top === "moon" || D.top === "scroll", pr = D.slim ? 11.8 : 13.2, fy = arch ? -126 : -131.5, dr = pr - 1.5, hands = [[0, -10.6], [6.4, 3.7]];
      const ball = (x, y, r = 2.5) => `<path d="M${x},${y + r + 2.4} V${y + r - 0.5}" ${S(2.4)}/><circle cx="${x}" cy="${y}" r="${r}" fill="${GOLD}" ${S(1.3)}/>`;
      const tube = (d, col, core = 2.6) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${f(core + 2 * (0.12 + 0.42 * 1.6) / sc)}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="${core}" stroke-linecap="round" stroke-linejoin="round"/>`;
      const sparkle = (x, y, r, col, w = 1.6) => `<path d="M${x},${y - r} Q${x + r * 0.2},${y - r * 0.2} ${x + r},${y} Q${x + r * 0.2},${y + r * 0.2} ${x},${y + r} Q${x - r * 0.2},${y + r * 0.2} ${x - r},${y} Q${x - r * 0.2},${y - r * 0.2} ${x},${y - r} Z" fill="${col}" ${S(w)}/>`;
      let top = "";
      if (D.top === "moon") top = ball(-hd + 2.5, -158) + ball(hd - 2.5, -158) + `<path d="M${-hd},-153 C${-hd},-167 ${hd},-167 ${hd},-153 Z" fill="${c}" ${S(2)}/><path d="M-9,-155.4 Q0,-162.6 9,-155.4" fill="none" stroke="${t}" stroke-width="1.5" stroke-linecap="round"/><circle cx="0" cy="-156.2" r="1.5" fill="${GOLD}" ${S(1)}/>`;
      else if (D.top === "cornice") top = ball(-13, -164.2, 2.2) + ball(13, -164.2, 2.2) + R(-16, -164.5, 32, 6, c, 2) + R(-20, -160, 40, 7, t, 2.5) + `<path d="M-15,-156.5 H15" stroke="${c2}" stroke-width="1.4" stroke-linecap="round"/><path d="M-11,-161.6 H11" stroke="${GOLD}" stroke-width="1.2" stroke-linecap="round"/>`;
      else if (D.top === "finials") top = `<path d="M-19,-153 L-4,-162 V-153 Z M19,-153 L4,-162 V-153 Z" fill="${c}" ${S(2)}/><path d="M-14.5,-154.8 L-6,-159.8 M14.5,-154.8 L6,-159.8" stroke="${GOLD}" stroke-width="1.2" stroke-linecap="round"/>` + ball(-15.5, -158.6) + ball(15.5, -158.6) + ball(0, -161.4, 2.8);
      else if (D.top === "point") top = ball(-hd + 2, -157.6, 2.2) + ball(hd - 2, -157.6, 2.2) + `<path d="M${-hd - 1},-153 L0,-165 L${hd + 1},-153 Z" fill="${c}" ${S(2)}/><path d="M0,-155 L-8.5,-155.2 M0,-155 L-5.4,-158.6 M0,-155 V-161 M0,-155 L5.4,-158.6 M0,-155 L8.5,-155.2" stroke="${GOLD}" stroke-width="1.2" stroke-linecap="round"/><circle cx="0" cy="-155" r="1.6" fill="${GOLD}" ${S(0.9)}/>`;
      else top = tube("M-18,-153 C-18,-162 -8,-164 -5.4,-158.6", c) + tube("M18,-153 C18,-162 8,-164 5.4,-158.6", c) +
        `<circle cx="-5.2" cy="-157.6" r="2.3" fill="${GOLD}" ${S(1.3)}/><circle cx="5.2" cy="-157.6" r="2.3" fill="${GOLD}" ${S(1.3)}/>` + ball(0, -161.6, 2.6);
      // the painted arch over the dial: a navy night with a gold moon and stars, or the sun and the moon together
      const lun = !arch ? "" : `<path d="M${-pr + 2.6},${fy - pr + 0.5} C${-pr + 2.6},${fy - pr - 11.5} ${pr - 2.6},${fy - pr - 11.5} ${pr - 2.6},${fy - pr + 0.5} Z" fill="${SKY}" ${S(1.4)}/>` +
        (D.top === "scroll" ? `<circle cx="-4.4" cy="${fy - pr - 3.6}" r="2.5" fill="${GOLD}"/><path d="M-4.4,${fy - pr - 7.4} v.1 M-8.1,${fy - pr - 3.6} h.1 M-7,${fy - pr - 6.3} h.1 M-1.8,${fy - pr - 6.3} h.1" stroke="${GOLD}" stroke-width="1.2" stroke-linecap="round"/><circle cx="4.6" cy="${fy - pr - 3.8}" r="2.4" fill="${CREAM}"/><circle cx="5.9" cy="${fy - pr - 4.6}" r="2" fill="${SKY}"/>`
          : `<circle cx="0" cy="${fy - pr - 3.8}" r="2.7" fill="${GOLD}"/><circle cx="1.5" cy="${fy - pr - 4.7}" r="2.2" fill="${SKY}"/><path d="M-6.4,${fy - pr - 2.6} h.1 M6,${fy - pr - 3.4} h.1 M4.2,${fy - pr - 6.4} h.1" stroke="${CREAM}" stroke-width="1.2" stroke-linecap="round"/>`);
      const inlay = D.inlay === "fan" ? `<path d="M-7,-12.6 A7,7 0 0 1 7,-12.6 Z" fill="${t}" ${S(1.1)}/><path d="M0,-12.6 V-19 M0,-12.6 L-4.6,-17.4 M0,-12.6 L4.6,-17.4" ${S(0.9)}/>`
        : D.inlay === "sprig" ? `<path d="M-7,-12 C-3,-13 2,-15 6.5,-20.5" fill="none" stroke="${GOLD}" stroke-width="1.3" stroke-linecap="round"/><circle cx="-2.6" cy="-17" r="1.7" fill="${GOLD}"/><circle cx="3.4" cy="-14" r="1.7" fill="${GOLD}"/><circle cx="6.6" cy="-20.6" r="1.6" fill="${GOLD}"/><circle cx="-6" cy="-14.6" r="1.1" fill="${GOLD}"/>`
        : D.inlay === "star" ? sparkle(0, -16.4, 5, GOLD, 1.1)
        : `<path d="M-6,-16.4 L0,-21.2 L6,-16.4 L0,-11.6 Z" fill="${GOLD}" ${S(1.1)}/><circle cx="0" cy="-16.4" r="1.2" fill="${c}"/>`;
      const wx = D.slim ? 4.3 : 5.6, weight = (x, y) => `<path d="M${x},-97 V${y - 9}" stroke="${GOLD2}" stroke-width="0.9" stroke-dasharray="1.4 1.2"/><rect x="${x - 1.8}" y="${y - 9}" width="3.6" height="9" rx="1.3" fill="${GOLD}" ${S(1.1)}/>`;
      const o = `<ellipse cx="0" cy="1" rx="19.8" ry="2.6" fill="${P.shadow}"/>` +
        R(-bw - 1, -4.5, 8, 4.5, c2, 1.5, 1.7) + R(bw - 7, -4.5, 8, 4.5, c2, 1.5, 1.7) + R(-bw - 2, -8, bw * 2 + 4, 4.5, t, 2, 1.7) +
        R(-bw, -27, bw * 2, 20, c) + `<rect x="${-bw + 3.4}" y="-24" width="${bw * 2 - 6.8}" height="14" rx="1.5" fill="none" stroke="${c2}" stroke-width="1.2"/>` + inlay +
        R(-hw, -104, hw * 2, 76, c) +
        `<rect x="${-hw + 3.6}" y="-99.5" width="${hw * 2 - 7.2}" height="66" rx="${arch ? hw - 3.6 : 2.4}" fill="${GL}" ${S(1.7)}/>` +
        weight(-wx, -66) + weight(wx, -74) +
        `<g transform="translate(0 -96)"><path d="M0,0 V40" stroke="${GOLD2}" stroke-width="1.5" stroke-linecap="round"/><circle cx="0" cy="43" r="5" fill="${GOLD}" ${S(1.5)}/><circle cx="0" cy="43" r="2.5" fill="none" stroke="${GOLD2}" stroke-width="1"/></g>` +
        `<circle cx="${hw - 1.9}" cy="-66" r="0.9" fill="${GOLD}"/>` +
        R(-bw - 1.5, -31.5, bw * 2 + 3, 5, t, 2, 1.7) +
        `<path d="M${-hw},-104.5 h${-(hd - hw)} q0,7 ${hd - hw},8 Z M${hw},-104.5 h${hd - hw} q0,7 ${-(hd - hw)},8 Z" fill="${c2}" ${S(1.5)}/>` +
        R(-hd - 1.5, -110.5, hd * 2 + 3, 5.5, t, 2, 1.8) +
        top + R(-hd, -154, hd * 2, 45, c) +
        `<path d="M${-hd + 2.3},-150.5 V-113.5 M${hd - 2.3},-150.5 V-113.5" stroke="${t}" stroke-width="1.4" stroke-linecap="round"/>` + lun +
        R(-pr, fy - pr, pr * 2, pr * 2, GOLD, 1.6, 1.6) +
        [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => `<circle cx="${a * (pr - 2.1)}" cy="${fy + b * (pr - 2.1)}" r="0.9" fill="${GOLD2}"/>`).join("") +
        `<circle cx="0" cy="${fy}" r="${dr}" fill="${CREAM}" ${S(1.1)}/><circle cx="0" cy="${fy}" r="${f(dr * 0.56)}" fill="none" stroke="${GOLD}" stroke-width="0.9"/>` +
        Array.from({ length: 12 }, (_, i) => i % 3 ? `<circle cx="0" cy="${-dr + 1.9}" r="0.5" fill="${INK}" transform="translate(0 ${fy}) rotate(${i * 30})"/>` : `<path d="M0,${-dr + 1.2} v2" transform="translate(0 ${fy}) rotate(${i * 30})" stroke="${INK}" stroke-width="1.2" stroke-linecap="round"/>`).join("") +
        `<g transform="translate(0 ${fy}) scale(${f(dr / 13.6)})"><path d="M0,0 L${hands[0][0]},${f(hands[0][1] * 0.84)}" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/><path d="M0,0 L${hands[1][0]},${hands[1][1]}" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/><circle cx="${f(hands[1][0] * 0.74)}" cy="${f(hands[1][1] * 0.74)}" r="1.7" fill="${INK}"/><circle r="1.9" fill="${GOLD}" ${S(1)}/></g>`;
      return `<g transform="scale(${f(sc)})">${o}</g>`;
    },
  });

  // ---------- wall-clock: arcade/js/room-cottage2.js draw (the little wall clock under the shelf) ----------
  H.add("wall-clock", {
    variants: 2, line: 1.6,
    pal: {
      day: { face: "#f5ecd6", tick: "#8a7a68", hands: "#7a4e32", nail: "#c9a050", shadow: "#3a2a1a" },
      night: { face: "#f2e6cc", tick: "#6c5a4a", hands: "#3a2a2a", nail: "#c9a050", shadow: "#0e1a1f" },
    },
    about: "a little round wall clock: a wooden rim, a cream face with four tick marks and two hands, hung on a brass nail (2: walnut, honey oak)",
    source: "arcade/js/room-cottage2.js draw (the little wall clock under the shelf)",
    draw(v, k) {
      const c = k.c, wood = k.night ? ["#5c3626", "#7a4a32"][v] : ["#8a5a3a", "#c48e58"][v], sc = 1.3, S = Sk(sc);
      const o = `<path d="M296,248 L296,244" stroke="${O}" stroke-width="1.2"/><circle cx="296" cy="243.4" r="1.4" fill="${c.nail}" ${S(.8)}/>` +
        `<circle cx="296" cy="262" r="14" fill="${c.shadow}" opacity=".12" transform="translate(1.6 2.2)"/><circle cx="296" cy="262" r="14" fill="${wood}" ${S(1.6)}/><circle cx="296" cy="262" r="10.5" fill="${c.face}"/>` +
        `<path d="M296,253 V255 M296,269 V271 M287,262 H289 M303,262 H305" stroke="${c.tick}" stroke-width="1.4"/><path d="M296,262 V256 M296,262 L301,265" stroke="${c.hands}" stroke-width="1.6" stroke-linecap="round"/><circle cx="296" cy="262" r="1" fill="${c.hands}"/>`;
      return at(sc, 296, 277.4, o);
    },
  });

  // ---------- fireplace: lantern-festival/js/manor.js fireplace (carved marble mantel, arch of stones, a grate of embers)
  // with the manor's mantelCandle on each end; the sleeping ghost and its cushion are left in the manor ----------
  const mantelCandle = (x, y, kk, c, S) => `<g transform="translate(${x} ${y}) scale(${kk})">` +
    `<path d="M-7 0 H7 L4 -4 H-4 Z" fill="${c.brass}" ${S(1.4)}/><path d="M-2.4 -4 H2.4 V-14 H-2.4 Z" fill="${c.brass}" ${S(1.4)}/>` +
    `<path d="M-6 -14 H6 L4 -17 H-4 Z" fill="${c.brassL}" ${S(1.4)}/><path d="M-3.2 -17 V-31 Q0 -32.4 3.2 -31 V-17 Z" fill="${c.wax}" ${S(1.4)}/>` +
    `<path d="M0.8 -30 V-18 H2.6 V-30 Z" fill="${c.waxS}"/><path d="M0 -31.6 V-33.4" stroke="${O}" stroke-width="1.1"/>` +
    `<path d="M0 -42 C-4 -38 -4 -34 0 -33.4 C4 -34 4 -38 0 -42 Z" fill="${c.flame}" ${S(1.4)}/><path d="M0 -39 C-1.6 -37 -1.4 -35 0 -34.4 C1.4 -35 1.6 -37 0 -39 Z" fill="${c.flameIn}"/></g>`;
  const FLAME = { brass: "#c9a050", brassL: "#e0bd72", brassD: "#a8823a", wax: "#f2e6cc", waxS: "#ddcfb0", flame: "#f0a04a", flameIn: "#ffe9a8" };
  H.add("fireplace", {
    variants: 1, line: 1.6,
    pal: {
      day: Object.assign({ marble: "#e2d6bc", marbleL: "#efe6d0", marbleD: "#c4b294", vein: "#d4c6a8", soot: "#4a3a30", fireback: "#5a4436", warm: "#7a4a32", coal: "#4a302a", ember: "#c8603e", emberL: "#e8884a", iron: "#4a4a48", ironL: "#6a6a66" }, FLAME),
      night: Object.assign({ marble: "#8a989c", marbleL: "#a3b0b3", marbleD: "#6c7a80", vein: "#b4c0c2", soot: "#1a1414", fireback: "#241b19", warm: "#3a2420", coal: "#4a302a", ember: "#c8603e", emberL: "#e8884a", iron: "#3c3c3e", ironL: "#55575a" }, FLAME),
    },
    about: "a carved marble fireplace: a mantel shelf with dentils, scroll corbels and a carved shell, panelled jambs, an arch of stones with a keystone, a low fire of embers in an iron basket grate, a lit candlestick at each end (cream stone by day, the manor's grey marble by night)",
    source: "lantern-festival/js/manor.js fireplace + mantelCandle",
    draw(v, k) {
      const M = k.c, C = M, sc = 40 / 142, S = Sk(sc);
      let o = `<path d="M174 112 V38 H294 V112 Z" fill="${M.marble}" ${S(2.2)}/>`;
      o += `<path d="M178 62 Q184 70 180 80 Q178 90 184 100 M288 58 Q284 68 289 78 M200 44 Q210 46 214 42 M254 45 Q262 42 268 46" fill="none" stroke="${M.vein}" stroke-width="0.8" stroke-linecap="round"/>`;
      o += `<path d="M195 112 V80 A39 24 0 0 1 273 80 V112 Z" fill="${M.marbleL}" ${S(1.6)}/>`;
      for (const a of [20, 45, 70, 110, 135, 160]) { const r = (a * Math.PI) / 180, cc = Math.cos(r), s2 = Math.sin(r); o += `<path d="M${f(234 - 34 * cc)} ${f(80 - 19 * s2)} L${f(234 - 39 * cc)} ${f(80 - 24 * s2)}" stroke="${M.marbleD}" stroke-width="1"/>`; }
      o += `<path d="M195 92 H200 M268 92 H273" stroke="${M.marbleD}" stroke-width="1"/>`;
      o += `<path d="M200 112 V80 A34 19 0 0 1 268 80 V112 Z" fill="${M.soot}" ${S(1.8)}/>`;
      o += `<path d="M208 112 V86 A26 13 0 0 1 260 86 V112 Z" fill="${M.fireback}"/>`;
      o += `<path d="M228.6 54.4 H239.4 L238 63.4 H230 Z" fill="${M.marbleL}" ${S(1.4)}/><path d="M232 57 H236" stroke="${M.marbleD}" stroke-width="0.9" stroke-linecap="round"/>`;
      // the fire, centred in the firebox (the manor's sat left of centre to leave room for the ghost)
      let fire = `<path d="M206 106 Q208 92 222 90 Q236 92 238 106 Z" fill="${M.warm}"/>`;
      fire += `<path d="M211 102 Q216 97 222 99 Q228 96 234 102 Z" fill="${M.ember}" ${S(1.1)}/>`;
      fire += `<path d="M213 101 Q215 86 219.4 92 Q221 82 224.6 92 Q229 87 231.4 101 Z" fill="${C.flame}" ${S(1.2)}/><path d="M217.4 101 Q218.4 93 220.6 96 Q222 90 224 96 Q226 93 227.4 101 Z" fill="${C.flameIn}"/>`;
      fire += `<circle cx="215" cy="102" r="2.6" fill="${M.coal}" ${S(0.9)}/><circle cx="222" cy="103" r="3" fill="${M.coal}" ${S(0.9)}/><circle cx="229.6" cy="102" r="2.6" fill="${M.coal}" ${S(0.9)}/><path d="M220.6 102 Q222 101 223.4 102.4 M214 101.4 Q215 100.8 216 101.6" fill="none" stroke="${M.emberL}" stroke-width="0.9" stroke-linecap="round"/>`;
      fire += `<circle cx="217" cy="82" r="0.8" fill="${M.emberL}"/><circle cx="227" cy="78" r="0.7" fill="${C.flameIn}"/>`;
      fire += `<path d="M207.6 103.6 H236.4 M208.6 107.6 H235.4" stroke="${O}" stroke-width="3"/><path d="M207.6 103.6 H236.4 M208.6 107.6 H235.4" stroke="${M.ironL}" stroke-width="1.4"/>`;
      fire += `<path d="M207.4 100 V112 M236.6 100 V112 M222 103.6 V107.6 M215 103.6 V107.6 M229 103.6 V107.6" stroke="${O}" stroke-width="2.6" stroke-linecap="round"/><path d="M207.4 100.6 V111 M236.6 100.6 V111" stroke="${M.iron}" stroke-width="1.2"/>`;
      fire += `<circle cx="207.4" cy="99" r="1.8" fill="${C.brass}" ${S(0.9)}/><circle cx="236.6" cy="99" r="1.8" fill="${C.brass}" ${S(0.9)}/>`;
      o += `<g transform="translate(12 0)">${fire}</g>`;
      for (const x of [176, 274]) {
        o += `<path d="M${x} 52 H${x + 18} V107 H${x} Z" fill="${M.marble}" ${S(1.4)}/><path d="M${x + 3.4} 57 H${x + 14.6} V102 H${x + 3.4} Z" fill="${M.marbleL}" stroke="${M.marbleD}" stroke-width="1"/>`;
        o += `<path d="M${x + 9} 62 L${x + 12} 66 L${x + 9} 70 L${x + 6} 66 Z" fill="${M.marble}" ${S(0.9)}/>`;
        o += `<rect x="${x - 1.6}" y="48.6" width="21.2" height="4" rx="1" fill="${M.marbleL}" ${S(1.3)}/><rect x="${x - 1.6}" y="106" width="21.2" height="6" rx="1" fill="${M.marbleL}" ${S(1.3)}/>`;
      }
      o += `<path d="M198 40.6 H270 V47 H198 Z" fill="none" stroke="${M.marbleD}" stroke-width="1"/>`;
      o += `<path d="M227 47.4 A7 6 0 0 1 241 47.4 Z" fill="${M.marbleL}" ${S(1.1)}/><path d="M234 47.4 V42.2 M234 47.4 L230.2 43.6 M234 47.4 L237.8 43.6 M234 47.4 L228.4 46 M234 47.4 L239.6 46" stroke="${M.marbleD}" stroke-width="0.7"/>`;
      for (const x of [177, 283]) o += `<path d="M${x} 38 H${x + 8} V41 Q${x + 8} 48.6 ${x + 4} 48.6 Q${x} 48.6 ${x} 45 Z" fill="${M.marbleL}" ${S(1.2)}/><circle cx="${x + 4}" cy="44.6" r="1.8" fill="none" stroke="${M.marbleD}" stroke-width="0.9"/>`;
      o += `<path d="M168 31 H300 V38 H168 Z" fill="${M.marble}" ${S(1.6)}/>`;
      for (let x = 171; x < 298; x += 5.4) o += `<rect x="${f(x)}" y="33.2" width="2.8" height="2.8" fill="${M.marbleD}"/>`;
      o += `<path d="M164 25 H304 V31 H164 Z" fill="${M.marbleL}" ${S(2)}/><path d="M166 27 H302" stroke="${M.vein}" stroke-width="0.9"/>`;
      o += `<path d="M166 112 H302 V117 H166 Z" fill="${M.marbleD}" ${S(1.8)}/><path d="M168 113.6 H300" stroke="${M.marble}" stroke-width="0.9"/>`;
      o += mantelCandle(182, 25, 0.62, M, (w) => S(w * 0.62)) + mantelCandle(286, 25, 0.62, M, (w) => S(w * 0.62));
      return at(sc, 234, 117, o);
    },
  });

  // ---------- candle: lantern-festival/js/manor.js candle (the brass chamberstick, lit) and mantelCandle (the tall
  // candlestick) ----------
  H.add("candle", {
    variants: 2, line: 1.4,
    pal: { day: Object.assign({ halo: "#f0a04a" }, FLAME), night: Object.assign({ halo: "#f0a04a" }, FLAME) },
    about: "a lit candle (2: a brass chamberstick with a ring handle and a wax drip, a tall brass candlestick); by night a soft flat pool of light behind the flame",
    source: "lantern-festival/js/manor.js candle (state 'lit') and mantelCandle",
    draw(v, k) {
      const C = k.c;
      if (v === 1) {
        const sc = 0.86, S = Sk(sc);
        return (k.night ? `<circle cx="0" cy="-32" r="9" fill="${C.halo}" opacity=".3"/>` : "") + `<ellipse cx="0" cy="-.3" rx="8" ry="1.4" fill="#5a3e2a" opacity=".14"/>` + `<g transform="scale(${sc})">${mantelCandle(0, 0, 1, C, S)}</g>`;
      }
      const sc = 0.9, S = Sk(sc);
      let s = k.night ? `<circle cx="0" cy="-31" r="10" fill="${C.halo}" opacity=".3"/>` : "";
      s += `<ellipse cx="0" cy="-.3" rx="14" ry="1.5" fill="#5a3e2a" opacity=".14"/><g transform="scale(${sc})">`;
      s += `<path d="M10 -3.5 C17 -4.5 19.5 -9 16.5 -12.2 C14 -14.6 10.4 -12.6 11.6 -9.6" fill="none" stroke="${O}" stroke-width="${f(3.6 / sc)}" stroke-linecap="round"/>`;
      s += `<path d="M10 -3.5 C17 -4.5 19.5 -9 16.5 -12.2 C14 -14.6 10.4 -12.6 11.6 -9.6" fill="none" stroke="${C.brass}" stroke-width="${f(1.7 / sc)}" stroke-linecap="round"/>`;
      s += `<path d="M-15 -4 Q-15 0 0 0 Q15 0 15 -4 Q15 -5.6 12 -5.6 H-12 Q-15 -5.6 -15 -4 Z" fill="${C.brass}" ${S(1.8)}/>`;
      s += `<path d="M-11 -3.4 Q0 -1.6 11 -3.4" fill="none" stroke="${C.brassD}" stroke-width="1.2" stroke-linecap="round"/>`;
      s += `<path d="M-5.6 -5.6 L-4.6 -10 H4.6 L5.6 -5.6 Z" fill="${C.brassL}" ${S(1.5)}/>`;
      s += `<path d="M-4.4 -10 V-26 Q0 -27.6 4.4 -26 V-10 Z" fill="${C.wax}" ${S(1.6)}/>`;
      s += `<path d="M1.6 -25.6 V-11 H3.6 V-25.8 Z" fill="${C.waxS}"/>`;
      s += `<path d="M-4.4 -24.8 Q-2.4 -25.4 -2.4 -23 V-19.4 Q-2.4 -18 -3.4 -18 Q-4.4 -18 -4.4 -19.4" fill="${C.wax}" ${S(1)}/>`;
      s += `<path d="M0 -26.8 V-29" stroke="${O}" stroke-width="1.3" stroke-linecap="round"/>`;
      s += `<path d="M0 -40 C-4.6 -36.5 -4.4 -29.4 0 -28.6 C4.4 -29.4 4.6 -36.5 0 -40 Z" fill="${C.flame}" ${S(1.2)}/>`;
      s += `<path d="M0 -35.4 C-2 -33.6 -1.8 -30.4 0 -30 C1.8 -30.4 2 -33.6 0 -35.4 Z" fill="${C.flameIn}"/>`;
      return s + "</g>";
    },
  });

  // ---------- window: arcade/js/room-booknook2.js draw (the arched window alcove, linen curtains on a brass rod with rings
  // and tie-backs, the sill); night: lantern-festival/js/manor.js moonWindow (moon, stars, a night cloud, plum curtains) ----------
  H.add("window", {
    variants: 1, line: 1.6,
    pal: {
      day: { frame: "#c48e58", reveal: "#a8743f", revealL: "#d8a874", sky: "#bcd6dc", skyD: "#a9c8d0", far: "#97b872", near: "#6e9a52", cloud: "#f5ecd6",
        cloth: "#e6dcc4", clothD: "#d6c9ac", fold: "#c9b48c", tie: "#b8643e", tieL: "#d4a843", sill: "#d8a874", sillD: "#a8743f", brass: "#c9a050", moon: "#f2e6cc", moonD: "#ddcfb0" },
      night: { frame: "#5c3626", reveal: "#7a4a32", revealL: "#965e40", sky: "#2c4a63", skyD: "#3a5a75", far: "#24405a", near: "#1f3640", cloud: "#3a5a75",
        cloth: "#7a3e4a", clothD: "#6a3440", fold: "#5e2e38", tie: "#f0a85a", tieL: "#c4843e", sill: "#7a4a32", sillD: "#5c3626", brass: "#c9a050", moon: "#f2e6cc", moonD: "#ddcfb0" },
    },
    about: "an arched window with a deep reveal and mullions, curtains on a brass rod with rings, gathered with tie-backs and tassels, and a sill; a cloudy day sky over green hills, or by night a moon, stars and plum curtains",
    source: "arcade/js/room-booknook2.js draw (window alcove, curtains on a rod, tie-backs, sill); night after lantern-festival/js/manor.js moonWindow",
    draw(v, k) {
      const c = k.c, sc = 40 / 246, S = Sk(sc), glass = "M40,262 V128 C40,96 66,78 93,78 C120,78 146,96 146,128 V262Z";
      let s = `<path d="M22,280 V122 C22,80 56,58 93,58 C130,58 164,80 164,122 V280Z" fill="${c.frame}" ${S(2.2)}/>` +
        `<path d="M30,276 V124 C30,88 60,68 93,68 C126,68 156,88 156,124 V276Z" fill="${c.reveal}"/><path d="M30,276 V124 C30,88 60,68 93,68 L93,78 C66,78 40,96 40,128 V262Z" fill="${c.revealL}"/>`;
      // the view, kept inside the glass: sky, then a cloud and hills by day, the moon, stars and a cloud by night
      s += `<path d="${glass}" fill="${c.sky}"/>`;
      const inView = (x, y) => (x > 44 && x < 142 && y > 96 + Math.abs(x - 93) * 0.6);
      if (k.night) {
        s += `<path d="M40,128 C40,96 66,78 93,78 C120,78 146,96 146,128 Z" fill="${c.skyD}"/>`;
        for (const [x, y, r] of [[62, 120, 2.6], [128, 150, 2], [56, 176, 1.6], [76, 100, 1.6], [134, 118, 1.8]]) if (inView(x, y)) s += `<path d="M${x} ${y - r * 2} L${x + r * 0.5} ${y - r * 0.5} L${x + r * 2} ${y} L${x + r * 0.5} ${y + r * 0.5} L${x} ${y + r * 2} L${x - r * 0.5} ${y + r * 0.5} L${x - r * 2} ${y} L${x - r * 0.5} ${y - r * 0.5} Z" fill="${c.moon}"/>`;
        s += `<circle cx="118" cy="134" r="13" fill="${c.moon}" ${S(1.6)}/><circle cx="113" cy="130" r="2.6" fill="${c.moonD}"/><circle cx="122" cy="139" r="2" fill="${c.moonD}"/><circle cx="116.6" cy="141" r="1.2" fill="${c.moonD}"/>`;
        s += `<path d="M48,198 Q48,188 60,188 Q65,178 76,183 Q88,183 86,198 Z" fill="${c.cloud}"/>`;
      } else {
        s += `<path d="M50,140 c0,-8 10,-10 14,-5 c3,-8 16,-6 16,2 c6,0 7,8 1,8 h-28 c-6,0 -7,-5 -3,-5z" fill="${c.cloud}" ${S(1.6)}/>`;
        s += `<path d="M104,118 c0,-6 8,-7 11,-4 c2,-6 12,-5 12,1 c5,0 5,6 1,6 h-21 c-4,0 -5,-3 -3,-3z" fill="${c.cloud}" ${S(1.4)}/>`;
      }
      s += `<path d="M40,232 Q66,212 94,222 Q120,210 146,220 V262 H40Z" fill="${c.far}"/><path d="M40,248 Q70,236 100,244 Q126,236 146,242 V262 H40Z" fill="${c.near}"/>`;
      s += `<path d="M93,78 V262 M40,166 H146" stroke="${O}" stroke-width="${f(5 + 2 * (0.25 + 0.6 * 1.2) / sc)}"/><path d="M93,78 V262 M40,166 H146" stroke="${c.frame}" stroke-width="5"/>`;
      s += `<path d="${glass}" fill="none" ${S(1.8)}/>`;
      // the sill
      s += `<rect x="16" y="276" width="154" height="9" rx="2" fill="${c.sill}" ${S(1.8)}/><rect x="16" y="285" width="154" height="5" fill="${c.sillD}" ${S(1.2)}/>`;
      // the curtains: each panel hangs from its rings, is cinched in at the tie-back, then falls loose to the sill
      s += [1, -1].map((d) => { const X = (x) => d > 0 ? x : 186 - x;
        return `<path d="M${X(6)},53 H${X(38)} C${X(38)},100 ${X(30)},160 ${X(22)},188 C${X(30)},220 ${X(40)},254 ${X(44)},288 H${X(6)}Z" fill="${c.cloth}" ${S(1.8)}/>` +
          `<path d="M${X(14)},56 C${X(14)},110 ${X(12)},160 ${X(12)},188 C${X(14)},222 ${X(18)},254 ${X(18)},286 M${X(22)},56 C${X(22)},110 ${X(17)},160 ${X(16)},188 C${X(22)},222 ${X(26)},254 ${X(28)},286 M${X(30)},56 C${X(30)},110 ${X(22)},160 ${X(20)},188 C${X(28)},222 ${X(34)},254 ${X(37)},286" fill="none" stroke="${c.fold}" stroke-width="2.4"/>` +
          `<path d="M${X(22)},188 C${X(30)},220 ${X(40)},254 ${X(44)},288 H${X(36)} C${X(32)},254 ${X(26)},220 ${X(21)},190Z" fill="${c.clothD}"/>`; }).join("");
      // the tie-backs: a band round the cinch, a brass knob on the wall, a tassel
      s += [1, -1].map((d) => { const X = (x) => d > 0 ? x : 186 - x;
        return `<path d="M${X(4)},186 C${X(8)},194 ${X(20)},195 ${X(24)},186 C${X(20)},182 ${X(8)},182 ${X(4)},186Z" fill="${c.tie}" ${S(1.5)}/><path d="M${X(8)},187 C${X(12)},190 ${X(18)},190 ${X(21)},187" fill="none" stroke="${c.tieL}" stroke-width="1.6"/>` +
          `<circle cx="${X(4)}" cy="186" r="3.6" fill="${c.brass}" ${S(1.2)}/><path d="M${X(23)},188 V198" stroke="${c.tie}" stroke-width="2"/><path d="M${X(20.6)},197 H${X(25.4)} L${X(26.4)},208 H${X(19.6)}Z" fill="${c.tie}" ${S(1.1)}/><path d="M${X(21)},200 H${X(25)}" stroke="${c.tieL}" stroke-width="1.4"/>`; }).join("");
      // the brass rod with ball ends and rings
      s += `<path d="M10,50 H176" stroke="${O}" stroke-width="${f(2.6 + 2 * (0.25 + 0.6 * 1.3) / sc)}" stroke-linecap="round"/><path d="M10,50 H176" stroke="${c.brass}" stroke-width="2.6" stroke-linecap="round"/>` +
        `<circle cx="8" cy="50" r="5" fill="${c.brass}" ${S(1.3)}/><circle cx="178" cy="50" r="5" fill="${c.brass}" ${S(1.3)}/>` +
        [16, 26, 36, 150, 160, 170].map((x) => `<circle cx="${x}" cy="51" r="3.6" fill="none" stroke="${O}" stroke-width="${f(1.4 + 2 * (0.25 + 0.6 * 0.9) / sc)}"/><circle cx="${x}" cy="51" r="3.6" fill="none" stroke="${c.brass}" stroke-width="1.4"/>`).join("");
      return at(sc, 93, 290, s);
    },
  });
})();

/* ---------- group R: room furniture (armchair, sofa, braid-rug, star-rug, manor-rug, floor-lamp, side-table, pot-plant, trailing-vine) ----------
 * Copied from the Book Nook (arcade/js/room-booknook2.js), the rooms kit (arcade/js/rooms.js) and the Lantern Festival
 * manor (lantern-festival/js/manor.js), each scaled into the 40 x 40 box. The source path data is kept; the outline
 * widths are scaled back up so they match the other props at 40 px. Day colours are the room versions; night colours
 * are the manor's spooky recolours (plum velvet, walnut, teal and candlelit gold). Upholstery reads the `cloth` key, so
 * a room can recolour it: HOUSE_PROPS.svg("armchair", { palette: { cloth: "#4f6688", clothL: "#5f769a" } }). */
(function () {
  "use strict";
  const H = window.HOUSE_PROPS, O = H.P.O;
  const r1 = (n) => Math.round(n * 100) / 100;
  // the outline at w box units inside a group scaled by s (so it shows w wide at the prop's size)
  const OL = (w, s) => `stroke="${O}" stroke-width="${r1(w / s)}" stroke-linejoin="round" stroke-linecap="round"`;
  const at = (s, tx, ty, inner) => `<g transform="scale(${s}) translate(${tx} ${ty})">${inner}</g>`;

  // ---------- armchair + sofa: arcade/js/room-booknook2.js draw(), the `chair` slot (night: manor.js armchair) ----------
  // Drawn in the Book Nook's own units (centre CX 222, floor FL 410, legs down to FL + 24). E widens the seat and back
  // for the sofa: the back gets a straight top between its two curved shoulders, the arms and legs move out by E.
  const CHAIR = {
    day: { cloth: "#b8643e", clothD: "#9e5232", clothL: "#c87a54", gleam: "#e0a080", leg: "#74482d" },   // Rust Velvet
    night: { cloth: "#7a3e4a", clothD: "#5e2e38", clothL: "#8e4c58", gleam: "#a0606a", leg: "#5c3626" },  // the manor's plum velvet
  };
  function chairArt(c, E, s) {
    const CX = 222, FL = 410, L = OL(1.4, s), Ls = OL(1.1, s);
    const xl = CX - E, xr = CX + E;
    const legs = E ? [CX - E - 66, CX - E - 52, CX, CX + E + 52, CX + E + 66] : [CX - 66, CX - 52, CX + 52, CX + 66];
    let o = `<ellipse cx="${CX}" cy="${FL + 25}" rx="${88 + E}" ry="7" fill="#5a3e2a" opacity=".16"/>`;
    o += legs.map((lx) => `<path d="M${lx - 4},${FL + 6} H${lx + 4} L${lx + 3},${FL + 24} H${lx - 3}Z" fill="${c.leg}" ${Ls}/>`).join("");
    // the curved high back, its shade side and the inner seam
    o += `<path d="M${xl - 62},360 C${xl - 68},300 ${xl - 56},270 ${xl},268 H${xr} C${xr + 56},270 ${xr + 68},300 ${xr + 62},360Z" fill="${c.cloth}" ${L}/>`;
    o += `<path d="M${xr + 10},270 C${xr + 56},272 ${xr + 68},300 ${xr + 62},360 H${xr + 30} C${xr + 34},320 ${xr + 30},290 ${xr + 10},270Z" fill="${c.clothD}"/>`;
    o += `<path d="M${xl - 48},356 C${xl - 52},312 ${xl - 42},290 ${xl},288 H${xr} C${xr + 42},290 ${xr + 52},312 ${xr + 48},356" fill="none" stroke="${c.clothD}" stroke-width="${r1(.9 / s)}"/>`;
    // the tufting buttons (manor.js armchair), spread along a sofa's longer back
    const btn = E ? [[-24 - E, 306], [-E / 2, 302], [E / 2, 302], [24 + E, 306], [-12 - E, 330], [-E / 4 - 4, 330], [E / 4 + 4, 330], [12 + E, 330]]
      : [[-24, 306], [0, 300], [24, 306], [-12, 330], [12, 330]];
    o += btn.map(([bx, by]) => `<circle cx="${CX + bx}" cy="${by}" r="3.6" fill="${c.clothD}"/>`).join("");
    // the seat base, then the cushion (two side by side on the sofa)
    o += `<path d="M${xl - 72},${FL + 8} V376 C${xl - 72},362 ${xl - 62},356 ${xl - 50},356 H${xr + 50} C${xr + 62},356 ${xr + 72},362 ${xr + 72},376 V${FL + 8}Z" fill="${c.cloth}" ${L}/>`;
    const cush = (a, b) => `<path d="M${a},380 C${a},368 ${a + 8},364 ${a + 18},364 H${b - 18} C${b - 8},364 ${b},368 ${b},380Z" fill="${c.clothL}" ${Ls}/>`;
    o += E ? cush(xl - 52, CX - 1) + cush(CX + 1, xr + 52) : cush(CX - 52, CX + 52);
    // the rolled arms with their round caps, a shade on the right arm and a soft gleam on the left
    o += `<path d="M${xl - 86},${FL + 6} V350 C${xl - 86},332 ${xl - 56},332 ${xl - 56},350 V${FL + 6}Z" fill="${c.cloth}" ${L}/><path d="M${xr + 56},${FL + 6} V350 C${xr + 56},332 ${xr + 86},332 ${xr + 86},350 V${FL + 6}Z" fill="${c.cloth}" ${L}/>`;
    o += `<path d="M${xr + 56},350 C${xr + 56},336 ${xr + 72},334 ${xr + 80},340 V${FL + 6} H${xr + 56}Z" fill="${c.clothD}"/><path d="M${xl - 84},350 C${xl - 84},338 ${xl - 76},334 ${xl - 70},336" fill="none" stroke="${c.gleam}" stroke-width="${r1(.7 / s)}" stroke-linecap="round"/>`;
    o += `<ellipse cx="${xl - 71}" cy="346" rx="15" ry="7" fill="${c.clothL}" ${Ls}/><ellipse cx="${xr + 71}" cy="346" rx="15" ry="7" fill="${c.clothL}" ${Ls}/>`;
    o += `<path d="M${xl - 52},396 H${xr + 52}" stroke="${c.clothD}" stroke-width="${r1(.8 / s)}"/>`;
    return at(s, -CX, -(FL + 25), o);
  }
  H.add("armchair", {
    variants: 1, pal: CHAIR,
    about: "the Book Nook reading chair: a curved high buttoned back, a seat cushion, rolled arms with round caps, four tapered legs (rust velvet; night: the manor's plum velvet)",
    source: "arcade/js/room-booknook2.js draw() (the chair slot); night colours from lantern-festival/js/manor.js armchair()",
    draw(v, k) { return chairArt(k.c, 0, .22); },
  });
  H.add("sofa", {
    variants: 1, pal: CHAIR,
    about: "a sofa: the Book Nook armchair widened (a long buttoned back, two seat cushions, the same rolled arms and tapered legs)",
    source: "arcade/js/room-booknook2.js draw() (the chair slot), widened; night colours from lantern-festival/js/manor.js armchair()",
    draw(v, k) { return chairArt(k.c, 64, .132); },
  });

  // ---------- braid-rug: arcade/js/rooms.js braidRug() (the refined kit's braided oval) ----------
  H.add("braid-rug", {
    variants: 1,
    pal: {
      day: { a: "#9aa6a0", aD: "#7c8984", b: "#c9a77a", bD: "#a8875c", c: "#b07060", cD: "#8f5446" },     // RP.rugs.braid
      night: { a: "#2c5a6a", aD: "#22404b", b: "#a8823a", bD: "#8a6a30", c: "#7a3e4a", cD: "#5e2e38" },   // manor teal, gold, plum
    },
    about: "an oval braided rag rug: nine coiled rounds of three colours, each with its braid dashes (sage, wheat, brick; night: teal, gold, plum)",
    source: "arcade/js/rooms.js braidRug()",
    draw(v, k) {
      const c = k.c, cols = [[c.a, c.aD], [c.b, c.bD], [c.c, c.cD]], n = 9, rx = 19, ry = 7, cy = -7.6, M = 1.7;
      const seq = [0, 0, 1, 2, 2, 1, 0, 2, 1, 0, 1];
      let s = `<ellipse cx="0" cy="${r1(cy + ry * .25)}" rx="${r1(rx * .98)}" ry="${r1(ry * .9)}" fill="#5a3e2a" opacity=".14"/>`;
      for (let i = 0; i < n; i++) {
        const q = 1 - i / n, [f, d] = cols[seq[i % seq.length]], a = rx * q, b = ry * q, w = rx / n;
        s += `<ellipse cx="0" cy="${cy}" rx="${r1(a)}" ry="${r1(b)}" fill="${f}"${i === 0 ? ` ${k.ol(1.3)}` : ""}/>` +
          `<ellipse cx="0" cy="${cy}" rx="${r1(a - w / 2)}" ry="${r1(Math.max(.4, b - w / 2 * ry / rx))}" fill="none" stroke="${d}" stroke-width="${r1(w * .55)}" stroke-dasharray="${r1(w * .3 * M)} ${r1(w * .36 * M)}" opacity=".8"/>` +
          `<ellipse cx="0" cy="${cy}" rx="${r1(a - w)}" ry="${r1(Math.max(.3, b - w * ry / rx))}" fill="none" stroke="#3a2a1a" stroke-width=".3" opacity=".18"/>`;
      }
      return s + `<ellipse cx="0" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" ${k.ol(1.3)}/>`;
    },
  });

  // ---------- star-rug: arcade/js/room-booknook2.js starRug() (the Starry Night rug) ----------
  // Already a night rug, so it has one colouring; its colours are in pal.day for a room to recolour.
  H.add("star-rug", {
    variants: 1,
    pal: { day: { b: "#3f4c6a", g: "#b8924e", f: "#2b3756", m: "#d8b45a", e: "#e8dcb8", fr: "#e0d2b0" } },
    about: "the Starry Night rug in perspective: a deep blue field of gold and cream stars, a dotted constellation, a crescent moon, a twinkle border and fringed ends",
    source: "arcade/js/room-booknook2.js starRug()",
    draw(v, k) {
      const c = k.c, wf = 300, wn = 340, h = 110, depth = 170, bw = 14, cx = 0, cy = -60, M = 2.4;
      const n = (x) => (+x).toFixed(1), W2 = (wf + wn) / 4, D2 = depth / 2;
      const P = (u, v) => { const t = (v + 1) / 2, hw = (wf + (wn - wf) * t) / 2; return n(cx + u * hw) + "," + n(cy - h / 2 + t * h); };
      const poly = (pts) => "M" + pts.map(([u, v]) => P(u, v)).join(" L") + "Z";
      const quad = (u0, v0, u1, v1) => poly([[u0, v0], [u1, v0], [u1, v1], [u0, v1]]);
      const U = (px) => px / W2, V = (px) => px / D2;
      const st = (u, v, r, fill, p = 5, inner = .45) => { const pts = []; for (let i = 0; i < p * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / p, q = i % 2 ? r * inner : r; pts.push([u + U(q * Math.cos(a)), v + V(q * Math.sin(a))]); } return `<path d="${poly(pts)}" fill="${fill}"/>`; };
      const dot = (u, v, r, fill) => { const pts = []; for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; pts.push([u + U(r * Math.cos(a)), v + V(r * Math.sin(a))]); } return `<path d="${poly(pts)}" fill="${fill}"/>`; };
      let s = `<ellipse cx="0" cy="${n(cy + h / 2 + 3)}" rx="${n(wn / 2 * .96)}" ry="8" fill="#5a3e2a" opacity=".16"/>`;
      const fr = (v, dir) => { let g = ""; for (let i = 0; i <= 18; i++) { const p = P(-.92 + i * 1.84 / 18, v).split(",").map(Number);
        g += `<path d="M${n(p[0])},${n(p[1])} l${i % 2 ? 1.4 : -1.4},${dir > 0 ? 12 : -7}" stroke="${O}" stroke-width="${n(1.5 * M + 2.4)}" stroke-linecap="round"/><path d="M${n(p[0])},${n(p[1])} l${i % 2 ? 1.4 : -1.4},${dir > 0 ? 12 : -7}" stroke="${c.fr}" stroke-width="${n(1.5 * M)}" stroke-linecap="round"/>`; } return g; };
      s += fr(-1, -1) + fr(1, 1) + `<path d="${quad(-1, -1, 1, 1)}" fill="${c.b}"/>`;
      const bU = U(bw), bV = V(bw), gU = U(3), gV = V(3);
      for (let i = 0; i < 15; i++) { const u = -1 + bU / 2 + (2 - bU) * (i + .5) / 15; [-1 + bV / 2, 1 - bV / 2].forEach((v) => { s += i % 2 ? dot(u, v, 1.8, c.e) : st(u, v, 4.6, c.m, 4, .32); }); }
      for (let i = 0; i < 5; i++) { const v = -1 + bV + (2 - 2 * bV) * (i + .5) / 5; [-1 + bU / 2, 1 - bU / 2].forEach((u) => { s += i % 2 ? dot(u, v, 1.8, c.e) : st(u, v, 4.6, c.m, 4, .32); }); }
      s += `<path d="${quad(-1 + bU, -1 + bV, 1 - bU, 1 - bV)}" fill="${c.g}"/><path d="${quad(-1 + bU + gU, -1 + bV + gV, 1 - bU - gU, 1 - bV - gV)}" fill="${c.f}"/>`;
      const fu = 1 - bU - gU, fv = 1 - bV - gV;
      [[-.86, -.62, 7, 1], [-.62, .5, 5, 0], [-.7, -.05, 3.4, 0], [-.42, -.7, 4, 0], [-.3, .66, 6.5, 1], [-.2, -.35, 3, 0], [.22, .62, 4, 0], [.3, -.66, 6.5, 1],
        [.56, .3, 3.4, 0], [.62, -.4, 4.4, 0], [.74, .62, 7, 1], [.88, -.06, 3.6, 0], [-.9, .74, 3, 0], [.92, -.74, 3.4, 0]]
        .forEach(([u, v, r, gold]) => { s += st(u * fu, v * fv, r * 1.3, gold ? c.m : c.e); });
      [[-.76, .26], [-.5, -.22], [-.12, .78], [.06, -.8], [.06, -.5], [.56, .74], [.8, .3], [-.36, .1], [-.94, -.3], [.66, -.84]]
        .forEach(([u, v]) => { s += dot(u * fu, v * fv, 1.8, c.e); });
      const con = [[.44, -.42], [.58, -.66], [.76, -.5], [.66, -.22]].map(([u, v]) => [u * fu, v * fv]);
      s += `<path d="M${con.map(([u, v]) => P(u, v)).join(" L")}" fill="none" stroke="${c.e}" stroke-width="${n(1 * M)}" stroke-dasharray="${n(2 * M)} ${n(2.4 * M)}" opacity=".7"/>` + con.map(([u, v]) => st(u, v, 4, c.e, 4, .35)).join("");
      const mu = .24 * fu, mv = .2 * fv;
      const moon = (rO, rI, off, fill) => { const pts = []; for (let q = 0; q <= 24; q++) { const a = Math.PI / 2 + q / 24 * Math.PI; pts.push([mu + U(rO * Math.cos(a)), mv + V(rO * Math.sin(a))]); }
        for (let q = 24; q >= 0; q--) { const a = Math.PI / 2 + q / 24 * Math.PI; pts.push([mu + U(off + rI * .55 * Math.cos(a)), mv + V(rI * Math.sin(a))]); } return `<path d="${poly(pts)}" fill="${fill}"/>`; };
      s += moon(31, 30, 3, c.e) + moon(28, 27.5, 4.6, c.m) + st(mu + U(14), mv, 7, c.e) + st(mu + U(14), mv, 3.4, c.m);
      s += `<path d="${quad(-1, -1, 1, -.2)}" fill="#3a2a1a" opacity=".05"/><path d="${quad(-1, -1, 1, 1)}" fill="none" ${OL(1.3, .112)}/>`;
      return at(.112, 0, 0, s);
    },
  });

  // ---------- manor-rug: lantern-festival/js/manor.js rug() (the rug in front of the manor fire) ----------
  // Its perspective drawn deeper so it reads in the box; the fringe is knotted onto the two SHORT ends (left and right).
  H.add("manor-rug", {
    variants: 1,
    pal: {
      day: { plum: "#a65e48", gold: "#d4a843", field: "#5f6e82", fieldM: "#71819a", lit: "#efe0b0", litB: "#d9b25a", fringe: "#e0d2b0" },
      night: { plum: "#7a3e4a", gold: "#f0a85a", field: "#2c5a6a", fieldM: "#346a7c", lit: "#f4d79c", litB: "#e9b46a", fringe: "#d8c9a8" },
    },
    about: "a bordered rug in perspective: knotted fringe on the short ends, a border of candlelit diamonds between gold dots, a gold guard line, a field with a diamond lattice and a medallion (brick and slate; night: the manor's plum and teal)",
    source: "lantern-festival/js/manor.js rug()",
    draw(v, k) {
      const C = k.c, s = .188, f = (n) => r1(n);
      const cx = 0, y0 = -56, y1 = 0, hw0 = 82, hw1 = 96, M = 2.2;
      const P = (u, v) => { const t = (v + 1) / 2; return f(cx + u * (hw0 + (hw1 - hw0) * t)) + " " + f(y0 + t * (y1 - y0)); };
      const xy = (u, v) => { const t = (v + 1) / 2; return [cx + u * (hw0 + (hw1 - hw0) * t), y0 + t * (y1 - y0)]; };
      const quad = (u0, v0, u1, v1) => `M${P(u0, v0)} L${P(u1, v0)} L${P(u1, v1)} L${P(u0, v1)} Z`;
      const dia = (u, v, ru, rv, fill, extra = "") => `<path d="M${P(u, v - rv)} L${P(u + ru, v)} L${P(u, v + rv)} L${P(u - ru, v)} Z" fill="${fill}" ${extra}/>`;
      const bu = .075, bv = .42 * 26 / 56 * 1.4, gu = .016, gv = .09 * 26 / 56 * 1.4;
      let o = `<ellipse cx="0" cy="${f(y1 - 26)}" rx="${hw1 + 4}" ry="34" fill="#5a3e2a" opacity=".12"/>`;
      for (const sd of [-1, 1]) for (let i = 0; i <= 10; i++) {
        const vv = -.92 + i * 1.84 / 10, [x, y] = xy(sd, vv), d = `M${f(x - sd * 1)} ${f(y)} l${f(sd * 9)} ${i % 2 ? 1 : -.6}`;
        o += `<path d="${d}" stroke="${O}" stroke-width="${f(1 * M + 2.6)}" stroke-linecap="round"/><path d="${d}" stroke="${C.fringe}" stroke-width="${f(1 * M)}" stroke-linecap="round"/>`;
      }
      o += `<path d="${quad(-1, -1, 1, 1)}" fill="${C.plum}" ${OL(1.3, s)}/>`;
      for (const vb of [-1 + bv / 2, 1 - bv / 2]) for (let i = 0; i < 13; i++) { const u = -1 + bu + (2 - 2 * bu) * (i + .5) / 13; o += i % 2 ? dia(u, vb, .014, .05, C.gold) : dia(u, vb, .04, .13, C.lit) + dia(u, vb, .017, .055, C.litB); }
      for (let i = 0; i < 5; i++) { const vv = -.5 + i * .25; for (const sd of [-1, 1]) o += i % 2 ? dia(sd * (1 - bu / 2), vv, .012, .05, C.gold) : dia(sd * (1 - bu / 2), vv, .028, .1, C.lit) + dia(sd * (1 - bu / 2), vv, .012, .045, C.litB); }
      o += `<path d="${quad(-1 + bu, -1 + bv, 1 - bu, 1 - bv)}" fill="${C.gold}"/><path d="${quad(-1 + bu + gu, -1 + bv + gv, 1 - bu - gu, 1 - bv - gv)}" fill="${C.field}"/>`;
      for (const vv of [-.3, .3]) for (let i = 0; i < 11; i++) { const u = -.78 + i * .156; if (Math.abs(u) < .42) continue; o += dia(u, vv, .022, .11, C.fieldM); }
      o += dia(0, 0, .3, .5, C.plum, OL(.9, s)) + dia(0, 0, .235, .38, C.gold) + dia(0, 0, .205, .32, C.field) + dia(0, 0, .1, .18, C.lit, OL(.7, s)) + dia(0, 0, .045, .08, C.litB);
      for (const u of [-.36, .36]) o += dia(u, 0, .024, .11, C.lit);
      return at(s, 0, -4, o);
    },
  });

  // ---------- floor-lamp: arcade/js/room-booknook2.js shade() on the brass pole (the `lamp` slot), refined colours ----------
  // Five shades (variants): Green Banker, Pleated, Tulip, Starry, Daisy, in the refined colours the room maps them to.
  // At night the bulb is lit and the lamp throws the room's own flat pool of light.
  const LAMP_PAL = {
    day: { brass: "#c9a050", brassL: "#e0bd72", bulb: "#f3e6b8" },
    night: { brass: "#a8823a", brassL: "#c9a050", bulb: "#f4d79c", pool: "#f4d79c" },
  };
  function shadeArt(v, c, S) {
    const star = (x, y, r, fill) => { let d = ""; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .48 : r; d += (i ? "L" : "M") + (x + q * Math.cos(a)).toFixed(1) + "," + (y + q * Math.sin(a)).toFixed(1); } return `<path d="${d}Z" fill="${fill}" stroke="${fill}" stroke-width="1.4" stroke-linejoin="round"/>`; };
    const bulb = `<ellipse cx="0" cy="2" rx="11" ry="6" fill="${c.bulb}" ${S(2)}/>`;
    if (v === 2) return bulb +   // tulip
      `<path d="M-34,-2 C-39,-22 -36,-42 -25,-54 C-14,-44 -4,-30 4,-2Z" fill="#c47e76" ${S(2.4)}/><path d="M34,-2 C39,-22 36,-42 25,-54 C14,-44 4,-30 -4,-2Z" fill="#c47e76" ${S(2.4)}/>` +
      `<path d="M-26,-48 C-30,-34 -30,-18 -26,-4 M26,-48 C30,-34 30,-18 26,-4" fill="none" stroke="#9a5a54" stroke-width="2.4" stroke-linecap="round"/>` +
      `<path d="M-22,-2 C-25,-22 -14,-40 0,-52 C14,-40 25,-22 22,-2Z" fill="#d98f86" ${S(2.4)}/>` +
      `<path d="M0,-46 C-2,-32 -2,-16 0,-4" fill="none" stroke="#b8706a" stroke-width="2.4" stroke-linecap="round"/>` +
      `<path d="M-10,-36 C-15,-28 -17,-18 -16,-9" fill="none" stroke="#efc2b6" stroke-width="3.6" stroke-linecap="round"/>` +
      `<rect x="-36" y="-5" width="72" height="7" rx="3.5" fill="${c.brass}" ${S(2.2)}/><path d="M-31,-2.6 H-12" stroke="${c.brassL}" stroke-width="2" stroke-linecap="round"/>`;
    if (v === 1) {   // pleated, with a scalloped rose hem
      let p = ""; for (let i = -3; i <= 3; i++) p += `<path d="M${i * 6.5},-44 L${i * 11},0" stroke="#dcc8a8" stroke-width="2.4"/>`;
      let hem = ""; for (let i = 0; i < 8; i++) hem += `<path d="M${-38 + i * 9.5},0 a4.75,4.75 0 0 0 9.5,0" fill="#d9a898" ${S(1.8)}/>`;
      return bulb + `<path d="M-22,-46 H22 L38,0 H-38Z" fill="#f2e8d2" ${S(2.6)}/>${p}${hem}<path d="M-22,-46 H22" ${S(2.6)}/>`;
    }
    if (v === 0) return bulb + `<path d="M-36,0 C-36,-26 -20,-38 0,-38 C20,-38 36,-26 36,0Z" fill="#6e9a52" ${S(2.6)}/><path d="M-26,-14 C-22,-26 -12,-31 -2,-32" fill="none" stroke="#8fae7a" stroke-width="4.4" stroke-linecap="round"/>` +
      `<rect x="-38" y="-3" width="76" height="6" rx="3" fill="${c.brass}" ${S(2.2)}/><circle cx="0" cy="-40" r="5" fill="${c.brass}" ${S(2)}/>`;
    if (v === 3) return bulb + `<path d="M-22,-46 H22 L36,0 H-36Z" fill="#4f6688" ${S(2.6)}/>` + star(-12, -30, 6, "#e0b860") + star(12, -18, 7, "#e0b860") + star(-20, -10, 4.5, "#f5ecd6") + star(10, -38, 4, "#f5ecd6") +
      `<rect x="-37" y="-3" width="74" height="5" rx="2.5" fill="#e0b860" ${S(2)}/>`;
    return bulb + `<g transform="translate(0 -6)">${[-60, -36, -12, 12, 36, 60].map((a) => `<ellipse cx="0" cy="-24" rx="10" ry="22" fill="#f5ecd6" ${S(2.2)} transform="rotate(${a})"/>`).join("")}</g>` +
      `<path d="M-20,-4 C-20,-24 20,-24 20,-4 C10,2 -10,2 -20,-4Z" fill="#d4a843" ${S(2.4)}/>`;
  }
  H.add("floor-lamp", {
    variants: 5, pal: LAMP_PAL,
    about: "a reading lamp: a shade on a brass pole with a pull chain and a round foot (5 shades: green banker, pleated with a scalloped hem, glass tulip, starry, daisy); at night the bulb is lit with a pool of light",
    source: "arcade/js/room-booknook2.js shade() and the lamp slot in draw()",
    draw(v, k) {
      const c = k.c, s = .36, top = -62, S = (w) => OL(w * 1.75, 1);
      let o = "";
      if (k.night) o += `<path d="M-26,${top + 4} L26,${top + 4} L44,2 L-44,2Z" fill="${c.pool}" opacity=".14"/><ellipse cx="0" cy="2" rx="48" ry="9" fill="${c.pool}" opacity=".3"/>`;
      o += `<ellipse cx="0" cy="2" rx="22" ry="4" fill="#5a3e2a" opacity=".16"/>`;
      o += `<path d="M0,-4 V${top}" stroke="${O}" stroke-width="${r1(1.4 / s + 2.8)}" stroke-linecap="round"/><path d="M0,-4 V${top}" stroke="${c.brass}" stroke-width="2.8"/>`;
      o += `<path d="M-15,0 C-15,-5 -8,-6 0,-6 C8,-6 15,-5 15,0Z" fill="${c.brass}" ${OL(1.2, s)}/><path d="M-10,-2.4 C-6,-4 -2,-4 2,-4" stroke="${c.brassL}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
      o += `<path d="M11,${top - 4} V${top + 16}" stroke="${O}" stroke-width="1.8"/><circle cx="11" cy="${top + 19}" r="3.4" fill="${c.brass}" ${OL(.8, s)}/>`;
      o += `<g transform="translate(0 ${top}) scale(.8)">${shadeArt(v, c, S)}</g>`;
      return at(s, 0, 0, o);
    },
  });

  // ---------- side-table: arcade/js/room-booknook2.js draw(), "the side table" (night: manor.js sideTable()) ----------
  H.add("side-table", {
    variants: 1,
    pal: {
      day: { wood: "#a8743f", woodD: "#8a5a3a", woodL: "#c48e58" },     // the Book Nook's oak
      night: { wood: "#7a4a32", woodD: "#5c3626", woodL: "#965e40" },   // the manor's walnut
    },
    about: "a round tripod side table: an oval top with a thick edge, three splayed legs and a stretcher bar (oak; night: walnut)",
    source: "arcade/js/room-booknook2.js draw() (the side table), drawn the way lantern-festival/js/manor.js sideTable() draws it",
    draw(v, k) {
      const c = k.c, TX = 336, TY = 438, s = .42, L = OL(1.3, s);
      let o = `<ellipse cx="${TX}" cy="${TY + 64}" rx="40" ry="6" fill="#5a3e2a" opacity=".16"/>`;
      const legs = `M${TX - 26},${TY + 6} L${TX - 30},${TY + 62} M${TX + 26},${TY + 6} L${TX + 30},${TY + 62} M${TX},${TY + 8} V${TY + 64}`;
      o += `<path d="${legs}" stroke="${O}" stroke-width="7" stroke-linecap="round"/><path d="${legs}" stroke="${c.woodD}" stroke-width="3.6" stroke-linecap="round"/>`;
      o += `<path d="M${TX - 28},${TY + 40} H${TX + 28}" stroke="${O}" stroke-width="6.4"/><path d="M${TX - 27},${TY + 40} H${TX + 27}" stroke="${c.woodD}" stroke-width="3.2"/>`;
      o += `<ellipse cx="${TX}" cy="${TY + 4}" rx="44" ry="10" fill="${c.woodD}" ${L}/><ellipse cx="${TX}" cy="${TY}" rx="44" ry="10" fill="${c.wood}" ${L}/>`;
      o += `<path d="M${TX - 36},${TY - 2} C${TX - 20},${TY - 7} ${TX + 10},${TY - 7} ${TX + 30},${TY - 3}" fill="none" stroke="${c.woodL}" stroke-width="3" stroke-linecap="round"/>`;
      return at(s, -TX, -(TY + 64), o);
    },
  });

  // ---------- pot-plant: arcade/js/room-booknook2.js potPlant() (the shelf plants) ----------
  // Two pots, as the Book Nook uses them (terracotta, rose); at night the leaves take the Book Nook's own night greens.
  H.add("pot-plant", {
    variants: 2,
    pal: {
      day: { pot0: "#b87048", pot1: "#c98478", soil: "#5a3e2a", stem: "#4a6a3a", vein: "#3e6238", l0: "#4f7a45", l1: "#6e9a52", l2: "#5d8a50" },
      night: { pot0: "#8a5238", pot1: "#8e4c58", soil: "#3a2a26", stem: "#2c4538", vein: "#23382e", l0: "#2c4538", l1: "#3d5c47", l2: "#34503f" },
    },
    about: "a leafy pot plant: six stems fanning out of a tapered pot with a rim, each with a long leaf and its vein (terracotta pot, rose pot)",
    source: "arcade/js/room-booknook2.js potPlant()",
    draw(v, kk) {
      const c = kk.c, pot = v ? c.pot1 : c.pot0, x = 0, y = 0, k = 1, s = .86, LS = (w) => OL(w * .86, s);
      const leaf = (lx, ly, a, q, f) => `<path d="M0,0 C${3 * q},${-5 * q} ${9 * q},${-5 * q} ${12 * q},0 C${9 * q},${4 * q} ${3 * q},${4 * q} 0,0Z" fill="${f}" ${OL(.75, s)} transform="translate(${lx} ${ly}) rotate(${a})"/>`;
      let o = `<ellipse cx="0" cy=".6" rx="11" ry="1.8" fill="#5a3e2a" opacity=".16"/>`;
      o += `<path d="M${x - 11 * k},${y - 16 * k} L${x - 8 * k},${y} H${x + 8 * k} L${x + 11 * k},${y - 16 * k}Z" fill="${pot}" ${LS(1.6)}/><rect x="${x - 12 * k}" y="${y - 19 * k}" width="${24 * k}" height="${5 * k}" rx="1.5" fill="${pot}" ${LS(1.4)}/>` +
        `<ellipse cx="${x}" cy="${y - 18.6 * k}" rx="${10 * k}" ry="${2 * k}" fill="${c.soil}"/><path d="M${x - 9 * k},${y - 10 * k} H${x + 9 * k}" stroke="#3a2a1a" stroke-opacity=".18" stroke-width="1"/>`;
      o += [[-8, -30, -120], [-2, -36, -95], [5, -33, -70], [9, -26, -40], [-11, -24, -150], [1, -28, -88]].map(([dx, dy, a], i) => {
        const lx = x + dx * k, ly = y + dy * k + 8 * k, sx = x + dx * .25 * k;
        return `<path d="M${sx},${y - 19 * k} Q${(sx + lx) / 2},${ly + 4 * k} ${lx},${ly}" fill="none" stroke="${c.stem}" stroke-width="1.6" stroke-linecap="round"/>` +
          leaf(lx, ly, a, 1.15 * k, [c.l0, c.l1, c.l2][i % 3]) + `<path d="M${lx},${ly} l${r1(Math.cos(a * Math.PI / 180) * 9 * k)},${r1(Math.sin(a * Math.PI / 180) * 9 * k)}" stroke="${c.vein}" stroke-width=".8"/>`;
      }).join("");
      return at(s, 0, 0, o);
    },
  });

  // ---------- trailing-vine: arcade/js/rooms.js ivy() (the refined ivy the Book Nook's vine() hangs off its shelves) ----------
  // It HANGS: its top (0, -40) is the shelf edge it trails from; two strands, a long one and a short one.
  H.add("trailing-vine", {
    variants: 1,
    pal: {
      day: { stem: "#5d8a50", g0: "#4f7a45", g1: "#6e9a52", g2: "#97b872" },
      night: { stem: "#34503f", g0: "#2c4538", g1: "#3d5c47", g2: "#4a6a52" },
    },
    about: "a trailing ivy hanging from a shelf edge: two stems with alternating leaves; place the box top at the shelf edge",
    source: "arcade/js/rooms.js ivy() (used by arcade/js/room-booknook2.js vine())",
    draw(v, kk) {
      const c = kk.c, G = [c.g0, c.g1, c.g2];
      const ivy = (x, y, len, k, nl) => {
        let s = `<path d="M${x},${y} C${r1(x + 6 * k)},${r1(y + len * .3)} ${r1(x - 6 * k)},${r1(y + len * .65)} ${r1(x + 2 * k)},${r1(y + len)}" fill="none" stroke="${c.stem}" stroke-width="1.6"/>`;
        for (let i = 1; i <= nl; i++) {
          const t = i / (nl + .4), yy = r1(y + len * t), xx = r1(x + Math.sin(t * 7) * 5 * k), sd = i % 2 ? 1 : -1;
          s += `<path d="M${xx},${yy} q${r1(7 * sd * k)},${r1(-3 * Math.abs(k))} ${r1(9 * sd * k)},${r1(3 * Math.abs(k))} q${r1(-4 * sd * k)},${r1(4 * Math.abs(k))} ${r1(-9 * sd * k)},${r1(-3 * Math.abs(k))}Z" fill="${G[i % 3]}" ${kk.ol(1)}/>`;
        }
        return s;
      };
      return ivy(-6, -40, 26, -1, 4) + ivy(3, -40, 38, 1, 5);
    },
  });
})();

/* ---------- group N: the night patch (patch-pumpkin, jack-o-lantern, ghost, patch-scarecrow, fence, shed, gravestone,
 * garden-lantern) ----------
 * Carrot Patch's "Pumpkin Patch" night scene (carrot-patch/js/night.js, Jaime's pick 2026-12-31) and Galaxies' Lantern
 * Graveyard (galaxies/js/art.js), copied over path for path and fitted into the 40 x 40 box. { night: true } gives the
 * colours of those spooky scenes exactly; the day colouring is the same drawing in daylight (the carrot-patch day
 * garden's woods, cream instead of moonlit blue). The outline is the house #7a4e32 (Galaxies draws its own near-black;
 * a game recolours the outline itself if it needs to). The scene art was drawn at about twice this size, so the big
 * pieces (scarecrow, shed, lantern post) have their line widths scaled back up with thick() to read at 40 px. */
(function () {
  "use strict";
  const H = window.HOUSE_PROPS, O = H.P.O;
  const f = (n) => Math.round(n * 100) / 100;
  // a smooth closed curve through points (night.js sm, from weigh-in/themes/gourd-kit.js)
  function sm(pts, t = 1, closed = true) {
    const n = pts.length, g = (i) => (closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
    let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
      d += `C${f(p1[0] + ((p2[0] - p0[0]) / 6) * t)} ${f(p1[1] + ((p2[1] - p0[1]) / 6) * t)} ${f(p2[0] - ((p3[0] - p1[0]) / 6) * t)} ${f(p2[1] - ((p3[1] - p1[1]) / 6) * t)} ${f(p2[0])} ${f(p2[1])}`;
    }
    return d + (closed ? "Z" : "");
  }
  const shp = (d, c, w = 2.2) => `<path d="${d}" fill="${c}" stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const ln = (d, c, w = 1.6) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const fl = (d, c) => `<path d="${d}" fill="${c}"/>`;
  const rng = (s) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  // scale every line width in a drawing by m (scene art shrunk into the box keeps a readable outline)
  const thick = (s, m) => s.replace(/stroke-width="([\d.]+)"/g, (_, n) => `stroke-width="${f(n * m)}"`);
  const at = (x, y, k, s) => `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k)})">${s}</g>`;
  let uid = 0;

  // ---------- patch-pumpkin: carrot-patch/js/night.js npumpkin() ----------
  // three outlined lobes (the outlines are the deep ribs), groove lines, a glaze stroke and dot, a curved stem, a curly tendril
  const PK = [["#e8893a", "#c96a26", "#f6b06a"], ["#f2b45a", "#d99436", "#f8cf88"], ["#e6dac0", "#c4b48e", "#f4ecda"]];
  function npumpkin(x, by, w, c, k, flip = 1) {
    const h = w * 0.7, cy = by - h / 2, sw = Math.max(1.2, Math.min(2.2, w / 22));
    const el = (dx, rx, ry, fill) => `<ellipse cx="${f(x + dx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}" fill="${fill}" stroke="${O}" stroke-width="${f(sw)}"/>`;
    let s = el(-w * 0.2, w * 0.3, h * 0.48, c[0]) + el(w * 0.2, w * 0.3, h * 0.48, c[0]);
    s += ln(`M${f(x - w * 0.36)} ${f(cy - h * 0.3)}Q${f(x - w * 0.44)} ${f(cy)} ${f(x - w * 0.36)} ${f(cy + h * 0.3)}M${f(x + w * 0.36)} ${f(cy - h * 0.3)}Q${f(x + w * 0.44)} ${f(cy)} ${f(x + w * 0.36)} ${f(cy + h * 0.3)}`, c[1], f(sw * 0.8));
    s += el(0, w * 0.22, h * 0.5, c[0]);
    s += ln(`M${f(x + w * 0.04)} ${f(cy - h * 0.36)}Q${f(x + w * 0.09)} ${f(cy)} ${f(x + w * 0.04)} ${f(cy + h * 0.36)}`, c[1], f(sw * 0.7));
    s += ln(`M${f(x - w * 0.14)} ${f(cy - h * 0.26)}Q${f(x - w * 0.17)} ${f(cy - h * 0.08)} ${f(x - w * 0.15)} ${f(cy + h * 0.06)}`, c[2], f(sw * 0.9));
    s += `<circle cx="${f(x - w * 0.12)}" cy="${f(cy + h * 0.18)}" r="${f(sw * 0.55)}" fill="${c[2]}"/>`;
    const st = by - h * 0.92, fx = (d) => f(x + d * flip);
    s += shp(`M${fx(-w * 0.05)} ${f(st + h * 0.06)}C${fx(-w * 0.05)} ${f(st - h * 0.14)} ${fx(w * 0.02)} ${f(st - h * 0.26)} ${fx(w * 0.12)} ${f(st - h * 0.3)}L${fx(w * 0.15)} ${f(st - h * 0.2)}C${fx(w * 0.08)} ${f(st - h * 0.16)} ${fx(w * 0.06)} ${f(st - h * 0.06)} ${fx(w * 0.06)} ${f(st + h * 0.06)}Z`, k.stem, f(sw * 0.8));
    s += ln(`M${fx(w * 0.02)} ${f(st - h * 0.1)}C${fx(-w * 0.14)} ${f(st - h * 0.22)} ${fx(-w * 0.24)} ${f(st - h * 0.06)} ${fx(-w * 0.16)} ${f(st + h * 0.02)}C${fx(-w * 0.11)} ${f(st + h * 0.06)} ${fx(-w * 0.08)} ${f(st - h * 0.04)} ${fx(-w * 0.12)} ${f(st - h * 0.06)}`, k.tendril, f(Math.max(0.9, sw * 0.6)));
    return s;
  }
  H.add("patch-pumpkin", {
    variants: 3, line: 1.5,
    pal: { day: { stem: "#7a7a44", tendril: "#6f8f60" } },
    about: "a plump field pumpkin of three outlined lobes with groove lines, a glaze mark, a curved stem and a curly tendril (orange, butter, cream ghost pumpkin)",
    source: "carrot-patch/js/night.js npumpkin() (the Pumpkin Patch scene); the same by day and by night",
    draw(v, k) {
      return `<ellipse cx="0" cy=".4" rx="15" ry="1.8" fill="#5a3e2a" opacity=".16"/>` + npumpkin(0, 0, 34, PK[v], k.c);
    },
  });

  // ---------- jack-o-lantern: carrot-patch/js/night.js jack() ----------
  // the big scene pumpkin with its carved face lit from inside, on a warm flat pool of light (two flat ellipses, no glow)
  H.add("jack-o-lantern", {
    variants: 1, line: 1.5,
    pal: {
      day: { pool: "#e2cf98", pool2: "#ecdba6", lit: "#ffd36a", carve: "#8a4a22", stem: "#7a7a44", tendril: "#6f8f60" },
      night: { pool: "#33382e", pool2: "#423f2e" },
    },
    about: "a carved jack-o'-lantern (pointed eyes, a nose and a toothy grin lit warm gold from inside) on a flat pool of its own light",
    source: "carrot-patch/js/night.js jack() with npumpkin(); night = the Pumpkin Patch colours, day = a paler pool on daylit ground",
    draw(v, k) {
      const c = k.c, w = 27, h = w * 0.7, cy = -h / 2;
      let s = `<ellipse cx="0" cy="1" rx="${f(w * 0.72)}" ry="${f(h * 0.2)}" fill="${c.pool}"/><ellipse cx="0" cy="1" rx="${f(w * 0.48)}" ry="${f(h * 0.13)}" fill="${c.pool2}"/>`;
      s += npumpkin(0, 0, w, PK[0], c);
      const P2 = (a, b) => `${f(a * w)} ${f(cy + b * h)}`;
      s += `<g fill="${c.lit}" stroke="${c.carve}" stroke-width="1" stroke-linejoin="round">` +
        `<path d="M${P2(-0.27, -0.06)}L${P2(-0.17, -0.3)}L${P2(-0.07, -0.06)}Z M${P2(0.07, -0.06)}L${P2(0.17, -0.3)}L${P2(0.27, -0.06)}Z"/>` +
        `<path d="M${P2(-0.03, 0.02)}L${P2(0, -0.08)}L${P2(0.03, 0.02)}Z"/>` +
        `<path d="M${P2(-0.3, 0.1)}Q${P2(0, 0.42)} ${P2(0.3, 0.1)}L${P2(0.2, 0.16)}L${P2(0.13, 0.1)}L${P2(0.05, 0.19)}L${P2(-0.05, 0.19)}L${P2(-0.13, 0.1)}L${P2(-0.2, 0.16)}Z"/></g>`;
      return at(0, 0, 1.12, s);
    },
  });

  // ---------- ghost: carrot-patch/js/night.js sceneGhost() ----------
  // a little sheet ghost: a round dome head, two nub arms, a soft wavy hem, a shaded side, rosy cheeks and a small smile;
  // variant 0 peeking (round eyes with a glint), 1 asleep (closed-eye smiles and a little drawn "z"). Never scary.
  function sceneGhost(x, y, k, c, sleep) {
    const Q = (pts) => pts.map(([a, b]) => [x + a * k, y + b * k]);
    const P2 = (a, b) => `${f(x + a * k)} ${f(y + b * k)}`;
    const body = c.body, eye = c.eye, shade = c.shade;
    let s = `<ellipse cx="${f(x + 13 * k)}" cy="${f(y - 7 * k)}" rx="${f(4.2 * k)}" ry="${f(2.6 * k)}" transform="rotate(-30 ${P2(13, -7)})" fill="${body}" stroke="${O}" stroke-width="1.6"/>`;
    s += `<ellipse cx="${f(x - 13 * k)}" cy="${f(y - 8 * k)}" rx="${f(4.2 * k)}" ry="${f(2.6 * k)}" transform="rotate(35 ${P2(-13, -8)})" fill="${body}" stroke="${O}" stroke-width="1.6"/>`;
    s += shp(sm(Q([[0, -22], [8, -19.6], [11.4, -12], [12, -3], [13.4, 5.4], [10, 8.4], [6.6, 6.2], [3.2, 8.8], [0, 6.6], [-3.2, 8.8], [-6.6, 6.2], [-10, 8.4], [-13.4, 5.4], [-12, -3], [-11.4, -12], [-8, -19.6]]), 0.85), body, 1.8);
    s += fl(sm(Q([[6.5, -18.4], [10, -12], [10.6, -3], [11.8, 4.6], [9.6, 6.6], [8.4, -2], [8.2, -12]]), 0.9), shade);
    const ey = -11;
    s += `<ellipse cx="${f(x - 7.4 * k)}" cy="${f(y - 6.6 * k)}" rx="${f(2.3 * k)}" ry="${f(1.4 * k)}" fill="${c.cheek}"/><ellipse cx="${f(x + 7.4 * k)}" cy="${f(y - 6.6 * k)}" rx="${f(2.3 * k)}" ry="${f(1.4 * k)}" fill="${c.cheek}"/>`;
    if (sleep) {
      s += ln(`M${P2(-6, ey)}Q${P2(-4, ey + 2.4)} ${P2(-2, ey)}M${P2(2, ey)}Q${P2(4, ey + 2.4)} ${P2(6, ey)}`, eye, f(Math.max(1, 1.3 * k)));
      s += ln(`M${P2(13, -27)}H${P2(17, -27).split(" ")[0]}L${P2(13, -23)}H${P2(17, -23).split(" ")[0]}`, c.z, f(Math.max(1, 1.1 * k)));
    } else {
      s += `<ellipse cx="${f(x - 4 * k)}" cy="${f(y + ey * k)}" rx="${f(1.9 * k)}" ry="${f(2.5 * k)}" fill="${eye}"/><ellipse cx="${f(x + 4 * k)}" cy="${f(y + ey * k)}" rx="${f(1.9 * k)}" ry="${f(2.5 * k)}" fill="${eye}"/>`;
      s += `<circle cx="${f(x - 3.4 * k)}" cy="${f(y + (ey - 1) * k)}" r="${f(0.7 * k)}" fill="#f2ecdf"/><circle cx="${f(x + 4.6 * k)}" cy="${f(y + (ey - 1) * k)}" r="${f(0.7 * k)}" fill="#f2ecdf"/>`;
    }
    s += ln(`M${P2(-1.6, -6.8)}Q${P2(0, -5.2)} ${P2(1.6, -6.8)}`, eye, f(Math.max(0.9, 1.1 * k)));
    return s;
  }
  H.add("ghost", {
    variants: 2, line: 1.6,
    pal: {
      day: { body: "#f4ecda", shade: "#e0d2b6", eye: "#4a3a30", cheek: "#f2b8c8", z: "#c4b48e" },
      night: { body: "#c4d8df", shade: "#a6c0ca", eye: "#3a4a58", cheek: "#e3b0c0", z: "#a6c0ca" },
    },
    about: "a friendly little sheet ghost with nub arms, a wavy hem, rosy cheeks and a small smile (peeking with glinting eyes, or asleep with a little z); it floats, the hem is the base",
    source: "carrot-patch/js/night.js sceneGhost(); night = its moonlit blue, day = a cream sheet",
    draw(v, k) {
      return sceneGhost(0, -10.6, 1.1, k.c, v === 1);
    },
  });

  // ---------- patch-scarecrow: carrot-patch/js/night.js scarecrow() and crow() (from weigh-in/themes/gourds.js) ----------
  // the Prize Gourds scarecrow: sack head with stitched X eyes and grin, a crooked witch's hat with an orange band and a
  // patch, a red flannel shirt (plaid is clothing), straw at the cuffs and hem, a rope belt, on his post; variant 0 with
  // his crow on one arm, 1 without. His colours are the same by day and night in the scene.
  function crow(x, y, k) {
    const Q = (pts) => pts.map(([a, b]) => [x + a * k, y + b * k]);
    let s = shp(sm(Q([[10, -4], [24, 2], [26, 5], [12, 4]]), 0.6), "#34313f", 1.6);
    s += shp(sm(Q([[-8, -12], [-2, -16], [8, -12], [14, -4], [8, 3], [-4, 3], [-10, -4]])), "#433f52", 2);
    s += shp(sm(Q([[-2, -8], [6, -9], [12, -4], [6, 0], [-1, -2]])), "#34313f", 1.4);
    s += `<circle cx="${f(x - 9 * k)}" cy="${f(y - 17 * k)}" r="${f(7.5 * k)}" fill="#433f52" stroke="${O}" stroke-width="2"/>`;
    s += shp(sm(Q([[-15, -19], [-25, -16], [-15, -14]]), 0.4), "#e8a83a", 1.4);
    s += `<circle cx="${f(x - 10.5 * k)}" cy="${f(y - 19 * k)}" r="${f(2.4 * k)}" fill="#f2c94c" stroke="${O}" stroke-width="1"/><circle cx="${f(x - 11 * k)}" cy="${f(y - 19 * k)}" r="${f(1.1 * k)}" fill="${O}"/>`;
    s += ln(`M${f(x - 2 * k)} ${f(y + 3 * k)}v${f(4 * k)}M${f(x + 3 * k)} ${f(y + 3 * k)}v${f(4 * k)}`, "#e8a83a", 1.8);
    return s;
  }
  function scarecrow(c, withCrow) {
    const id = "hp-flannel-" + (++uid);
    const straw = c.straw, sack = c.sack, sackD = c.sackD, thread = "#3a2a2e";
    let s = `<defs><pattern id="${id}" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(4)">` +
      `<rect width="12" height="12" fill="${c.flannel}"/><rect width="5" height="12" fill="${c.flannelD}"/><rect width="12" height="5" fill="${c.flannelD}"/><rect width="5" height="5" fill="#76282a"/>` +
      `<path d="M8.6 0V12M0 8.6H12" stroke="#e2b04f" stroke-width="0.9"/></pattern></defs>`;
    const plaid = `url(#${id})`;
    s += `<rect x="-3.6" y="-120" width="7.2" height="120" fill="${c.post}" stroke="${O}" stroke-width="2"/>` + ln("M-1 -112V-6", c.postD, 1.4);
    [[-15, -54, -19, -38], [-8, -54, -10, -36], [0, -54, 1, -37], [8, -54, 10, -38], [15, -54, 18, -40]].forEach(([a, b, cc, d]) => { s += ln(`M${a} ${b}L${cc} ${d}`, straw, 3); });
    [-1, 1].forEach((dd) => {
      s += shp(sm([[dd * 14, -101], [dd * 47, -99], [dd * 49, -84], [dd * 14, -82]], 0.3), plaid, 2.2);
      s += ln(`M${dd * 49} ${-97}L${dd * 58} ${-101}M${dd * 50} ${-91}L${dd * 60} ${-91}M${dd * 49} ${-86}L${dd * 57} ${-82}`, straw, 3);
      s += ln(`M${dd * 33} -99V-83`, "#6e2224", 1.4);
    });
    s += shp(sm([[-16, -103], [16, -103], [19, -77], [21, -57], [14, -52], [7, -57], [0, -51], [-7, -57], [-14, -52], [-21, -57], [-19, -77]], 0.35), plaid, 2.3);
    s += ln("M0 -101V-60", "#6e2224", 1.5);
    [-93, -83, -73].forEach((b) => { s += `<circle cx="3.6" cy="${b}" r="1.9" fill="#e8d4a0" stroke="${O}" stroke-width="0.9"/>`; });
    s += `<g transform="rotate(-8 -10 -75)"><rect x="-16" y="-81" width="11" height="11" rx="1.5" fill="#5e6f8c" stroke="${O}" stroke-width="1.4"/>` +
      ln("M-14.6 -79.6l2 2M-14.6 -77.6l2 -2M-8.6 -73.6l2 2M-8.6 -71.6l2 -2", "#e8d4a0", 1) + `</g>`;
    s += ln("M-20 -64H20", "#c9a05a", 3.6) + ln("M-20 -64H20", "#a8803a", 1) + ln("M-3 -64L-6 -55M1 -64L3 -55", "#c9a05a", 2.4);
    s += ln("M-7 -104L-10 -110M7 -104L10 -110M0 -104V-109", straw, 3);
    s += shp(sm([[0, -144], [16, -138], [21, -123], [15, -109], [0, -105], [-15, -109], [-21, -123], [-16, -138]], 1), sack, 2.3);
    s += fl(sm([[12, -134], [18, -126], [16, -114], [9, -109], [14, -120]], 1), sackD);
    s += ln("M-12 -109.5H12", "#8a5a34", 2.6) + `<circle cx="10" cy="-109.5" r="1.9" fill="#8a5a34" stroke="${O}" stroke-width="1"/>` + ln("M10 -108L12 -103M10 -108L8 -103.5", "#8a5a34", 1.4);
    [-7.5, 7.5].forEach((dx) => { s += ln(`M${dx - 3.4} -129.4l6.8 6.8M${dx + 3.4} -129.4l-6.8 6.8`, thread, 2.2); });
    s += ln("M-11 -116Q-1 -110 10 -117.5", thread, 1.8);
    [-8, -4, 0, 4, 8].forEach((dx) => { const yy = -114.4 + Math.abs(dx) * 0.08 + (dx > 0 ? -dx * 0.12 : 0); s += ln(`M${dx - 0.4} ${f(yy - 2.6)}l0.8 5.2`, thread, 1.3); });
    s += `<g transform="rotate(-9 0 -140)">`;
    s += shp(sm([[-28, -139], [0, -145], [28, -139], [0, -133]], 0.6), c.hat, 2.2);
    s += shp(sm([[-13, -141], [-8, -161], [0, -175], [11, -182], [20, -178], [12, -172], [7, -160], [13, -141]], 0.6), c.hat, 2.2);
    s += `<path d="${sm([[-13, -142], [13, -142], [12, -148.5], [-12.4, -148.5]], 0.2)}" fill="#e8963a" stroke="${O}" stroke-width="1.5"/>`;
    s += `<g transform="rotate(8 2 -158)"><rect x="-2" y="-162" width="8" height="7" rx="1" fill="#6a5a7a" stroke="${O}" stroke-width="1.2"/></g>` + ln("M-1 -161l2 2M-1 -159l2 -2", "#e8d4a0", 0.9);
    s += `</g>`;
    if (withCrow) s += crow(-40, -101, 0.95);
    return s;
  }
  H.add("patch-scarecrow", {
    variants: 2, line: 1.4,
    pal: { day: { straw: "#d9b85a", sack: "#d9c290", sackD: "#bfa774", flannel: "#b4443c", flannelD: "#933332", post: "#7a5236", postD: "#5e3e28", hat: "#2f2c3c" } },
    about: "the Prize Gourds scarecrow: a sack head with stitched X eyes and grin, a crooked witch's hat, a red flannel shirt with a patch, straw cuffs and a rope belt on his post (with his crow on one arm, or without)",
    source: "carrot-patch/js/night.js scarecrow() and crow() (copied from weigh-in/themes/gourds.js); the same by day and by night",
    draw(v, k) {
      return `<ellipse cx="0" cy=".2" rx="7" ry="1.2" fill="#5a3e2a" opacity=".16"/>` + at(v ? 0 : 1.2, 0, 0.214, thick(scarecrow(k.c, v === 0), 2.6));
    },
  });

  // ---------- fence: carrot-patch/js/night.js fence() (0) and carrot-patch/js/garden.js fence pickets (1) ----------
  function crooked(c, x0, x1, gy, h, seed) {
    const r = rng(seed); let t = "";
    const rail = (yy) => ln(`M${f(x0)} ${f(yy)}Q${f((x0 + x1) / 2)} ${f(yy + 4)} ${f(x1)} ${f(yy - 2)}`, O, 5.4) + ln(`M${f(x0)} ${f(yy)}Q${f((x0 + x1) / 2)} ${f(yy + 4)} ${f(x1)} ${f(yy - 2)}`, c.wood, 3.4) +
      ln(`M${f(x0)} ${f(yy - 0.8)}Q${f((x0 + x1) / 2)} ${f(yy + 3.2)} ${f(x1)} ${f(yy - 2.8)}`, c.grain, 1);
    const ry = (yy, x) => { const u = (x - x0) / (x1 - x0); return yy + 2 * u * (1 - u) * 4 + u * u * -2; };
    t += rail(gy - h * 0.65);
    for (let x = x0; x <= x1; x += 26) {
      const lean = (r() - 0.5) * 10, hh = h * (0.85 + r() * 0.3), round = r() < 0.35;
      const top = round ? `Q${f(x + lean)} ${f(gy - hh - 3)} ${f(x + 5 + lean)} ${f(gy - hh + 4)}` : `L${f(x + lean)} ${f(gy - hh)}L${f(x + 5 + lean)} ${f(gy - hh + 6)}`;
      t += shp(`M${f(x - 5)} ${f(gy)}L${f(x - 5 + lean)} ${f(gy - hh + (round ? 4 : 6))}${top}L${f(x + 5)} ${f(gy)}Z`, c.wood, 2);
      t += ln(`M${f(x - 2.6 + lean * 0.9)} ${f(gy - hh + 9)}L${f(x - 2.6)} ${f(gy - 3)}`, c.grain, 1.4);
      t += ln(`M${f(x + 2 + lean * 0.6)} ${f(gy - hh + 10)}L${f(x + 2)} ${f(gy - 4)}`, c.woodD, 1.2);
      [0.65, 0.3].forEach((q) => { const yy = ry(gy - h * q, x); t += `<circle cx="${f(x + lean * q)}" cy="${f(yy)}" r="1" fill="${c.nail}"/>`; });
    }
    t += rail(gy - h * 0.3);
    return t;
  }
  H.add("fence", {
    variants: 2, line: 1.4,
    pal: {
      day: { wood: "#b68759", woodD: "#94663e", grain: "#c99c6c", nail: "#5e3e28", picket: "#f4ecda", picketD: "#e4d6bf", grass: "#97c97b" },
      night: { wood: "#6a5a50", woodD: "#4e4038", grain: "#7c6a5e", nail: "#3a302a", picket: "#a9bcc2", picketD: "#8aa0a8", grass: "#2a4048" },
    },
    about: "a short run of fence: 0 a crooked post-and-rail fence (leaning posts with pointed or round tops, two wobbly rails, grain and nail heads), 1 a picket fence on a strip of grass",
    source: "carrot-patch/js/night.js fence() (crooked, night colours = Pumpkin Patch) and carrot-patch/js/garden.js fence (the day garden's pickets)",
    draw(v, k) {
      const c = k.c;
      if (v === 0) return at(0, 0, 0.62, crooked(c, -26, 26, 0, 24, 7));
      // the garden pickets: pointed boards in front of two rails, on a strip of grass (4 of the scene's boards)
      let s = `<rect x="-20" y="-3" width="40" height="3.4" rx="1" fill="${c.grass}"/>`;
      const rails = `<rect x="-1" y="14" width="80" height="5" fill="${c.picket}"/><rect x="-1" y="24" width="80" height="5" fill="${c.picket}"/>`;
      let boards = "";
      for (let i = 0; i < 4; i++) boards += `<path d="M${i * 22 + 4} 34 L${i * 22 + 4} 12 L${i * 22 + 11} 4 L${i * 22 + 18} 12 L${i * 22 + 18} 34 Z"/><path d="M${i * 22 + 15} 13 V31" fill="none" stroke="${c.picketD}" stroke-width="2" stroke-linecap="round"/>`;
      s += `<g transform="translate(-21.5 -17.4) scale(.55)" fill="${c.picket}" stroke="${O}" stroke-width="2.4" stroke-linejoin="round">${rails}${boards}</g>`;
      return s;
    },
  });

  // ---------- shed: carrot-patch/js/night.js shed() ----------
  // the little brown shed (never a barn): plank walls with nail heads, a scalloped shingle roof with a stovepipe and a
  // curl of smoke, a four-pane window (lit warm by night, clear glass by day), a plank door with a Z brace, latch and
  // stone step, a lantern on a bracket by the door
  function shed(c) {
    const x = 0, gy = 0, WD = c.plankD, WL = c.plankL, RO = c.roof, RD = c.roofD;
    let t = shp(`M${x} ${gy}V${gy - 44}H${x + 58}V${gy}Z`, c.wall, 2.2);
    t += fl(`M${x + 12.6} ${gy - 43}H${x + 23.4}V${gy - 1}H${x + 12.6}Z M${x + 36.6} ${gy - 43}H${x + 47.4}V${gy - 1}H${x + 36.6}Z`, WL);
    t += ln(`M${x + 12} ${gy - 42}V${gy}M${x + 24} ${gy - 42}V${gy}M${x + 36} ${gy - 42}V${gy}M${x + 48} ${gy - 42}V${gy}`, WD, 1.2);
    [6, 18, 30, 42, 53].forEach((dx) => { t += `<circle cx="${x + dx}" cy="${gy - 40}" r="0.8" fill="${RD}"/><circle cx="${x + dx}" cy="${gy - 4}" r="0.8" fill="${RD}"/>`; });
    t += shp(`M${x + 41} ${gy - 54}V${gy - 66}H${x + 47}V${gy - 54}Z`, c.pipe, 1.6) + shp(`M${x + 39.6} ${gy - 66}H${x + 48.4}V${gy - 69}H${x + 39.6}Z`, c.pipeD, 1.4);
    t += ln(`M${x + 44} ${gy - 71}c-3 -3 3 -5 0 -8c-3 -3 3 -5 1 -8`, c.smoke, 2) + ln(`M${x + 47} ${gy - 80}c2 -2 -1 -4 1 -6`, c.smokeD, 1.6);
    t += shp(`M${x - 6} ${gy - 42}L${x + 29} ${gy - 67}L${x + 64} ${gy - 42}Z`, RO, 2.2);
    [-61, -55.5, -50, -44.5].forEach((yy, n) => {
      const hw = (35 * (yy + 67)) / 25 - 2.4, x0 = x + 29 - hw, step = 6;
      let d = `M${f(x0)} ${gy + yy}`;
      for (let xx = x0 + (n % 2 ? step / 2 : 0); xx + step <= x + 29 + hw + 0.1; xx += step) d += `M${f(xx)} ${gy + yy}q${step / 2} 3.2 ${step} 0`;
      t += ln(d, RD, 1.1);
    });
    t += shp(`M${x - 8} ${gy - 43.6}H${x + 66}V${gy - 40}H${x - 8}Z`, c.eave, 1.6);
    t += `<circle cx="${x + 29}" cy="${gy - 66.4}" r="2.4" fill="${RO}" stroke="${O}" stroke-width="1.4"/>`;
    t += `<rect x="${x + 5}" y="${gy - 36}" width="20" height="18" rx="2" fill="${c.frame}" stroke="${O}" stroke-width="1.8"/>`;
    t += `<rect x="${x + 7.6}" y="${gy - 33.4}" width="14.8" height="12.8" rx="1" fill="${c.glass}"/>` + fl(`M${x + 7.6} ${gy - 27}H${x + 22.4}V${gy - 20.6}H${x + 7.6}Z`, c.glassD);
    t += ln(`M${x + 15} ${gy - 33.4}V${gy - 20.6}M${x + 7.6} ${gy - 27}H${x + 22.4}`, c.frame, 1.6) + ln(`M${x + 9.4} ${gy - 31.6}l2.6 0`, c.glint, 1.1);
    t += shp(`M${x + 3.4} ${gy - 18.4}H${x + 26.6}V${gy - 15.6}H${x + 3.4}Z`, WL, 1.4);
    t += `<rect x="${x + 31}" y="${gy - 31}" width="17" height="31" rx="2" fill="${c.frame}" stroke="${O}" stroke-width="1.8"/>`;
    t += ln(`M${x + 36.6} ${gy - 30}V${gy}M${x + 42.2} ${gy - 30}V${gy}`, c.doorD, 1);
    t += ln(`M${x + 33} ${gy - 25}H${x + 46}L${x + 33} ${gy - 7}H${x + 46}`, c.wall, 2.2);
    t += `<circle cx="${x + 45}" cy="${gy - 15}" r="1.6" fill="#d9a441" stroke="${O}" stroke-width="0.8"/>`;
    t += shp(`M${x + 28} ${gy + 0.5}Q${x + 39.5} ${gy - 3.5} ${x + 51} ${gy + 0.5}Z`, c.step, 1.2);
    t += ln(`M${x + 50} ${gy - 34}H${x + 55.6}V${gy - 31.6}`, c.pipeD, 1.4);
    t += shp(`M${x + 52.8} ${gy - 31.6}H${x + 58.4}L${x + 57.6} ${gy - 30}H${x + 53.6}Z`, c.pipeD, 1);
    t += `<rect x="${x + 53.4}" y="${gy - 30}" width="4.4" height="6" rx="0.8" fill="${c.lamp}" stroke="${O}" stroke-width="1"/>` + ln(`M${x + 55.6} ${gy - 29.6}V${gy - 24.4}`, c.pipeD, 0.7);
    t += shp(`M${x + 53} ${gy - 24}H${x + 58.2}V${gy - 22.8}H${x + 53}Z`, c.pipeD, 0.8);
    return t;
  }
  H.add("shed", {
    variants: 1, line: 1.4,
    pal: {
      day: { wall: "#8a5a3a", plankL: "#946240", plankD: "#74482d", roof: "#5c3a2a", roofD: "#3f271c", eave: "#6e4630", frame: "#6a4128", doorD: "#55331f",
        glass: "#cfe4ec", glassD: "#b8d4de", glint: "#f4f8f4", pipe: "#6a6670", pipeD: "#4e4a52", smoke: "#d8d0c4", smokeD: "#c8beb0", step: "#a8a49a", lamp: "#f2d68a" },
      night: { glass: "#ffd36a", glassD: "#f6bf52", glint: "#fff0c4", pipe: "#4e4a52", pipeD: "#3e3a44", smoke: "#4a6672", smokeD: "#3e5866", step: "#5a6a6a", lamp: "#ffd36a" },
    },
    about: "a little brown plank shed (never a barn): scalloped shingle roof, stovepipe with a curl of smoke, a four-pane window, a Z-braced door on a stone step, a lantern by the door (window lit warm by night)",
    source: "carrot-patch/js/night.js shed(); night = the Pumpkin Patch colours, day = clear glass and pale smoke",
    draw(v, k) {
      return at(-13.2, 0, 0.455, thick(shed(k.c), 1.5));
    },
  });

  // ---------- gravestone: galaxies/js/art.js headstone() ----------
  // four kinds (round-topped, cross on a plinth, obelisk, slab with a crack), carved lines, moss, a grassy mound at the foot
  H.add("gravestone", {
    variants: 4, line: 1.6,
    pal: {
      day: { stone: "#b8b2a4", stoneL: "#cfc9bb", stoneD: "#958f82", moss: "#7d9a5a", mound: "#8fb06e" },
      night: { stone: "#77748f", stoneL: "#8e8aa6", stoneD: "#5f5c78", moss: "#5d7d53", mound: "#3f5a3c" },
    },
    about: "a little graveyard headstone (round-topped with moss, a cross on a plinth, a mossy obelisk, a slab with a crack), carved lines, on a grassy mound",
    source: "galaxies/js/art.js headstone() (Lantern Graveyard); night = its stone colours, day = warm grey stone",
    draw(v, k) {
      const c = k.c, S = [c.stone, c.stoneL, c.stoneD], kind = ["round", "cross", "obelisk", "slab"][v], mossy = true;
      let b = "";
      if (kind === "round") b = `<path d="M-13 0V-24a13 13 0 0 1 26 0V0Z" fill="${S[0]}" stroke="${O}" stroke-width="2"/><path d="M-9-3V-24a9 9 0 0 1 9-9" fill="none" stroke="${S[1]}" stroke-width="2" stroke-linecap="round"/><path d="M-5-20h10M-5-14h7" stroke="${S[2]}" stroke-width="2" stroke-linecap="round"/>`;
      if (kind === "cross") b = `<path d="M-4 0V-26H-12V-33H-4V-42H4V-33H12V-26H4V0Z" fill="${S[0]}" stroke="${O}" stroke-width="2" stroke-linejoin="round"/><path d="M-2-28V-39" stroke="${S[1]}" stroke-width="1.8" stroke-linecap="round"/><path d="M-9 0h18v4h-18Z" fill="${S[2]}" stroke="${O}" stroke-width="1.8"/>`;
      if (kind === "obelisk") b = `<path d="M-9 0-6-40 0-47 6-40 9 0Z" fill="${S[0]}" stroke="${O}" stroke-width="2" stroke-linejoin="round"/><path d="M-3-6-1.5-38" stroke="${S[1]}" stroke-width="1.8" stroke-linecap="round"/><path d="M-13 0h26v5h-26Z" fill="${S[2]}" stroke="${O}" stroke-width="1.8"/><path d="M2-30l2 4-1 3" fill="none" stroke="${S[2]}" stroke-width="1.5" stroke-linecap="round"/>`;
      if (kind === "slab") b = `<path d="M-12 0V-26L-8-30H8L12-26V0Z" fill="${S[0]}" stroke="${O}" stroke-width="2" stroke-linejoin="round"/><path d="M-6-22H6M-6-16H4" stroke="${S[2]}" stroke-width="2" stroke-linecap="round"/><path d="M5-30 3-24 6-20" fill="none" stroke="${S[2]}" stroke-width="1.6" stroke-linecap="round"/>`;
      if (mossy) b += kind === "cross" ? `<path d="M-12-33q2-4 6-3 1-3 3-1 3-2 5 1 4-1 6 3Z" fill="${c.moss}" stroke="${O}" stroke-width="1.4" stroke-linejoin="round"/>` :
        `<path d="M-11-${kind === "obelisk" ? 8 : 18}q4-6 9-3 4-4 8 0 4-1 5 3" fill="none" stroke="${c.moss}" stroke-width="4" stroke-linecap="round"/>`;
      // the foot: the cross and the obelisk stand on a plinth that reaches y = 4/5, so lift them onto the mound
      const lift = kind === "cross" ? -4 : kind === "obelisk" ? -5 : 0;
      const mound = `<path d="M-15 1q15-6 30 0Z" fill="${c.mound}" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>`;
      const sc = kind === "obelisk" || kind === "cross" ? 0.76 : 0.86;
      return `<g transform="scale(${sc})"><g transform="translate(0 ${lift})">${b}</g>${mound}</g>`;
    },
  });

  // ---------- garden-lantern: galaxies/js/art.js the lantern posts by the graveyard gate (in the yard scene) ----------
  // a stone pillar with carved courses and a capstone, a hanging ivy strand (art.js ivy()), the house hurricane lantern
  // (props "lantern" variant 1) standing on top
  function ivy(c, x, y, n, dir) {
    let s = `<path d="M${f(x)} ${f(y)}q${dir * 4} ${n * 4} 0 ${n * 8}" fill="none" stroke="${c.ivyD}" stroke-width="1.6" stroke-linecap="round"/>`;
    for (let i = 0; i < n; i++) { const yy = y + 3 + i * 8, xx = x + (i % 2 ? 3 : -3) * dir;
      s += `<path transform="translate(${f(xx)} ${f(yy)}) rotate(${i % 2 ? 30 : -30})" d="M0 3.4C-1 1.6-4.4 1.8-4.2-.6-3.2-1.8-2-1.2-1.2-.9-2-2.6-1.4-4.6 0-4.8 1.4-4.6 2-2.6 1.2-.9 2-1.2 3.2-1.8 4.2-.6 4.4 1.8 1 1.6 0 3.4Z" fill="${i % 3 ? c.ivy : c.ivy2}" stroke="${O}" stroke-width="1" stroke-linejoin="round"/>`; }
    return s;
  }
  H.add("garden-lantern", {
    variants: 1, line: 1.5,
    pal: {
      day: { stone: "#b8b2a4", stoneL: "#cfc9bb", stoneD: "#958f82", ivy: "#7d9a5a", ivy2: "#6a8a4e", ivyD: "#56744a" },
      night: { stone: "#77748f", stoneL: "#8e8aa6", stoneD: "#5f5c78", ivy: "#5d7d53", ivy2: "#4b6a48", ivyD: "#3f5a3c" },
    },
    about: "a stone gate pillar with carved courses, a capstone and a strand of ivy, the house hurricane lantern standing lit on top",
    source: "galaxies/js/art.js the yard scene's lantern posts (pillar, ivy()) + props lantern variant 1; night = Lantern Graveyard stone",
    draw(v, k) {
      const c = k.c, K = 0.4;
      let p = `<rect x="-12" y="-58" width="24" height="60" rx="2" fill="${c.stone}" stroke="${O}" stroke-width="2.2"/><path d="M-8-44h10M-2-28h10M-8-14h8" stroke="${c.stoneD}" stroke-width="1.8" stroke-linecap="round"/>` +
        `<rect x="-16" y="-66" width="32" height="9" rx="3" fill="${c.stoneL}" stroke="${O}" stroke-width="2.2"/>` + ivy(c, -10, -56, 5, 1);
      return at(0, -0.8, K, thick(p, 1.7)) + H.svg("lantern", { x: 0, y: -65 * K - 0.8, size: 36 * K * 1.12, variant: 1, line: 3 });
    },
  });
})();

/* ---------- group K: kitchen and sewing basket (dome-oven, breadstick-oven, cloche, tiered-stand, rocking-chair,
 * sewing-basket, spool, pincushion) ----------
 * Copied from the best drawings in the repo (2026-12-31) and fitted into the 40 x 40 box: the pizzeria's two brick
 * dome ovens, the museum patisserie's glass cloche and three-tier stand, and the attic's rocking chair and sewing bits.
 * Each takes { night: true } for its after-dark colouring (the attic pieces by night ARE the attic's own colours; the
 * ovens and china go moonlit like Lantern Manor's teal parlour, the fires stay lit) and { palette } for its named
 * colours. Outlines are the house #7a4e32 (palette key `line`; the attic set itself uses #2a1c17). */
(function () {
  "use strict";
  const H = window.HOUSE_PROPS, O = H.P.O;
  const f = (n) => Math.round(n * 100) / 100;
  let ID = 0;
  const uid = (p) => "hp-" + p + (++ID);
  // stroke helpers in the source's own units: m scales every width so the outline lands near the house 1.6 in the box
  const kit = (line, m) => {
    const st = (w = 3.5, col = line) => `stroke="${col}" stroke-width="${f(w * m)}" stroke-linejoin="round" stroke-linecap="round"`;
    return {
      st,
      P: (d, fill, w, extra = "") => `<path d="${d}" fill="${fill}" ${st(w)} ${extra}/>`,
      L: (d, w = 3.5, col = line) => `<path d="${d}" fill="none" ${st(w, col)}/>`,
      R: (x, y, w, h, r, fill, sw = 3.5) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${sw ? st(sw) : ""}/>`,
      circ: (x, y, r, fill, sw = 3.5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${sw ? st(sw) : ""}/>`,
    };
  };
  // sunny-slice-pizzeria/js/pizza-art.js archD and fireD, unchanged
  const archD = (M, g = 0) => { const rx = (M.x1 - M.x0) / 2 + g, ry = M.spring - M.top + g, cx = (M.x0 + M.x1) / 2;
    return `M${f(cx - rx)},${M.bot + g} L${f(cx - rx)},${M.spring} A${f(rx)},${f(ry)} 0 0 1 ${f(cx + rx)},${M.spring} L${f(cx + rx)},${M.bot + g} Z`; };
  const fireD = (cx, by, hw, h, n) => {
    let d = `M${f(cx - hw)},${f(by)}`;
    for (let i = 0; i < n; i++) {
      const xa = cx - hw + (2 * hw) * i / n, xb = cx - hw + (2 * hw) * (i + 1) / n, xm = (xa + xb) / 2, hh = h * (0.7 + 0.3 * Math.sin(i * 2.1 + 1));
      d += ` C${f(xa)},${f(by - hh * 0.5)} ${f(xm - 3)},${f(by - hh * 0.6)} ${f(xm)},${f(by - hh)} C${f(xm + 3)},${f(by - hh * 0.6)} ${f(xb)},${f(by - hh * 0.5)} ${f(xb)},${f(by)}`;
    }
    return d + "Z";
  };
  const fit = (w, h, k, inner) => `<g transform="scale(${k}) translate(${-w / 2} ${-h})">${inner}</g>`;
  // the brick ovens' shared colours: day = the pizzeria's, night = moonlit bricks and grey stone, the fire still lit
  const OVEN = {
    day: { line: O, brick: "#b9603c", mortar: "#984a2c", brickHi: "#cf7c55", base: "#a65434", baseLine: "#8a4428", cap: "#c98a52",
      stone: "#ead7b2", stoneLine: "#c9b087", key: "#f1e3c4", hearth: "#ddc59c", mouth: "#3a2219", ember: "#6f4a36",
      fire: "#d86e2c", fire2: "#f0a23e", fire3: "#f8d27a", log: "#c8945c", logRing: "#a07040", feet: "#8a5a32",
      brass: "#d9a441", brassL: "#f1cf7a", plate: "#f3e8d2", dough: "#f8e8c8", doughLine: "#e6cfa2", doughTip: "#efdcb4",
      crust: "#e9b36b", crustLine: "#c98a3e", crustTip: "#b8742f" },
    night: { line: O, brick: "#7e4a46", mortar: "#5e3636", brickHi: "#96605a", base: "#6c3e3c", baseLine: "#542e2e", cap: "#8e6a4c",
      stone: "#97a4a8", stoneLine: "#7c8a8e", key: "#b4bfc0", hearth: "#8a979b", mouth: "#2a1818", ember: "#4a3030",
      fire: "#d86e2c", fire2: "#f0a23e", fire3: "#f8d27a", log: "#8e6a4c", logRing: "#6c4e36", feet: "#5c3626",
      brass: "#c9a050", brassL: "#e0bd72", plate: "#c9d8d4", dough: "#d8cdb4", doughLine: "#bfb294", doughTip: "#ccc0a2",
      crust: "#c9965c", crustLine: "#a8763a", crustTip: "#956030" },
  };

  // ---------- dome-oven: sunny-slice-pizzeria/js/pizza-art.js PIZZA_ART.oven (the wood-fired brick dome, tier 0) ----------
  H.add("dome-oven", {
    variants: 2, line: 1.6, pal: OVEN,
    about: "a wood-fired brick dome oven: a copper-capped flue, brick courses, a cream stone arch with a keystone round a dark mouth with the fire at the back, a stone hearth and a log store (2: logs, or a firebox of flames)",
    source: "sunny-slice-pizzeria/js/pizza-art.js PIZZA_ART.oven (2026-12-31 dome), scaled into the box",
    draw(v, k) {
      const c = k.c, { st, P, L, R, circ } = kit(c.line, 2.3), id = uid("ov");
      const M = { x0: 19, x1: 213, bot: 156, spring: 94, top: 50 }, cx = 116;
      const dome = "M4,160 L4,106 C4,46 52,16 116,16 C180,16 228,46 228,106 L228,160 Z";
      let s = R(104, 2, 24, 24, 3, c.base, 3.4) + R(98, 0, 36, 8, 4, c.cap, 3.2) + L("M106,12 L126,12", 2, c.baseLine);
      s += `<clipPath id="${id}"><path d="${dome}"/></clipPath><path d="${dome}" fill="${c.brick}"/><g clip-path="url(#${id})">`;
      for (let r = 0; r < 9; r++) {
        const y = 28 + r * 16;
        s += L(`M0,${y} L232,${y}`, 1.4, c.mortar);
        for (let x = (r % 2) * 16 - 6; x < 232; x += 32) s += L(`M${x},${y} L${x},${y + 16}`, 1.4, c.mortar);
      }
      s += `</g><path d="${dome}" fill="none" ${st(4)}/>`;
      s += L("M20,98 C22,66 42,42 72,30", 3, c.brickHi) + `<circle cx="84" cy="26" r="3" fill="${c.brickHi}"/>`;
      s += P(archD(M, 12), c.stone, 3.4);
      const rx = (M.x1 - M.x0) / 2 + 12, ry = M.spring - M.top + 12;
      for (let i = 1; i < 9; i++) { const t = Math.PI * i / 9, ca = Math.cos(t), sa = Math.sin(t);
        s += L(`M${f(cx - ca * (rx - 12))},${f(M.spring - sa * (ry - 12))} L${f(cx - ca * rx)},${f(M.spring - sa * ry)}`, 1.6, c.stoneLine); }
      s += L(`M${M.x0 - 12},${M.spring + 22} L${M.x0},${M.spring + 22} M${M.x1},${M.spring + 22} L${M.x1 + 12},${M.spring + 22}`, 1.6, c.stoneLine);
      s += P(`M${cx - 11},${M.top - 14} L${cx + 11},${M.top - 14} L${cx + 8},${M.top + 2} L${cx - 8},${M.top + 2} Z`, c.key, 3);
      s += P(archD(M), c.mouth, 3.6);
      s += `<path d="${fireD(cx, 98, 74, 38, 7)}" fill="${c.fire}"/><path d="${fireD(cx, 98, 56, 28, 6)}" fill="${c.fire2}"/><path d="${fireD(cx, 98, 32, 16, 4)}" fill="${c.fire3}"/>`;
      s += L(`M${M.x0 + 10},${M.bot - 10} L${M.x1 - 10},${M.bot - 10}`, 2.4, c.ember);
      s += R(2, 152, 228, 16, 6, c.hearth, 3.4) + L("M10,160 L222,160", 1.6, c.stoneLine)
        + R(10, 166, 212, 18, 3, c.base, 3.4) + L("M44,167 L44,183 M188,167 L188,183", 1.6, c.baseLine)
        + R(62, 167, 108, 17, 5, c.mouth, 3);
      if (v === 1) s += `<path d="M70,184 C72,176 80,172 86,168 C92,174 100,174 104,168 C110,174 120,174 126,168 C132,174 140,174 146,168 C152,172 160,176 162,184 Z" fill="${c.fire}"/>` +
        `<path d="M86,184 C88,178 94,176 98,174 C104,178 110,178 116,174 C122,178 128,178 134,174 C138,176 144,178 146,184 Z" fill="${c.fire2}"/>`;
      else [[80, 177], [98, 178], [116, 177], [134, 178], [152, 177], [89, 172], [107, 172], [125, 172], [143, 172]].forEach(([x, y]) => {
        s += circ(x, y, 6.4, c.log, 1.8) + `<circle cx="${x}" cy="${y}" r="2.6" fill="none" stroke="${c.logRing}" stroke-width="2"/>`;
      });
      return fit(232, 186, 0.168, s);
    },
  });

  // ---------- breadstick-oven: sunny-slice-pizzeria/js/pizza-art.js PIZZA_ART.stickOven and its stick() twists ----------
  H.add("breadstick-oven", {
    variants: 1, line: 1.6, pal: OVEN,
    about: "the little brick dome oven for breadsticks: an arched mouth with a fire and two raw twists baking, a stone hearth lip, a brick base with a brass timer dial and a name plate with a breadstick",
    source: "sunny-slice-pizzeria/js/pizza-art.js PIZZA_ART.stickOven + stick() (2026-12-31 second pass), scaled into the box",
    draw(v, k) {
      const c = k.c, { st, P, L, R, circ } = kit(c.line, 1.25), id = uid("so");
      const stick = (x, y, rot, q, raw) => {
        const col = raw ? c.dough : c.crust, dark = raw ? c.doughLine : c.crustLine, tip = raw ? c.doughTip : c.crustTip;
        const body = "M-26,0 C-26,-4 -23,-6.4 -19,-6 C-12,-7.4 -6,-5 0,-6.2 C6,-7.4 12,-5 19,-6 C23,-6.4 26,-4 26,0 C26,4 23,6.4 19,6 C12,7.4 6,5 0,6.2 C-6,7.4 -12,5 -19,6 C-23,6.4 -26,4 -26,0Z";
        let s = `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${q})"><path d="${body}" fill="${col}"/>`
          + `<path d="M-26,0 C-26,-4 -23,-6.4 -19,-6 L-17,-6 L-21,6 L-19,6 C-23,6.4 -26,4 -26,0Z M26,0 C26,-4 23,-6.4 19,-6 L21,-6 L17,6 L19,6 C23,6.4 26,4 26,0Z" fill="${tip}"/>`
          + [-14, -5, 4, 13].map((xx) => `<path d="M${xx + 3},-6 C${xx + 1},-2 ${xx - 1},2 ${xx - 3},6" fill="none" stroke="${dark}" stroke-width="2.6" stroke-linecap="round"/>`).join("");
        if (!raw) s += [[-9, 2.6], [8, 2.2], [-21, 1.2]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="1.3" fill="#9a5a26"/>`).join("")
          + [[-11, -2], [1, -1.4], [11, -2.2], [-3, 2.4]].map(([a, b]) => `<rect x="${a - 1.2}" y="${b - 0.9}" width="2.4" height="1.8" rx=".6" fill="#5f9440"/>`).join("");
        return s + `<path d="${body}" fill="none" ${st(2.6 / q * 0.8)}/></g>`;
      };
      const M = { x0: 12, x1: 90, bot: 68, spring: 42, top: 20 }, dome = "M3,74 L3,50 C3,20 24,4 51,4 C78,4 99,20 99,50 L99,74 Z";
      let s = R(14, 106, 18, 8, 3, c.feet, 3) + R(70, 106, 18, 8, 3, c.feet, 3);
      s += `<clipPath id="${id}"><path d="${dome}"/></clipPath><path d="${dome}" fill="${c.brick}"/><g clip-path="url(#${id})">`;
      for (let r = 0; r < 6; r++) { const y = 12 + r * 12; s += L(`M0,${y} L102,${y}`, 1.6, c.mortar); for (let x = (r % 2) * 12 - 4; x < 102; x += 24) s += L(`M${x},${y} L${x},${y + 12}`, 1.6, c.mortar); }
      s += `</g><path d="${dome}" fill="none" ${st(3.6)}/>` + L("M12,44 C14,28 24,16 38,11", 3, c.brickHi);
      s += P(archD(M, 7), c.stone, 3) + P("M46,7 L56,7 L54.5,17 L47.5,17 Z", c.key, 2.6);
      s += P(archD(M), c.mouth, 3.2)
        + `<path d="${fireD(51, 44, 30, 18, 4)}" fill="${c.fire}"/><path d="${fireD(51, 44, 18, 10, 3)}" fill="${c.fire2}"/>`
        + stick(51, 53, -3, 0.8, true) + stick(51, 61, 2, 0.8, true);
      s += R(1, 66, 100, 10, 4, c.hearth, 3) + R(4, 74, 94, 34, 8, c.base, 3.4) + L("M30,76 L30,106 M70,76 L70,106", 1.6, c.baseLine)
        + circ(28, 91, 11, c.brass, 3.2) + `<circle cx="28" cy="91" r="6.5" fill="${c.brassL}"/>` + L("M28,91 L28,83", 2.8)
        + R(46, 82, 46, 18, 7, c.plate, 2.8) + stick(69, 91, 0, 0.62, false);
      return fit(102, 116, 0.34, s);
    },
  });

  // the patisserie's china, gold and cake colours: day = museum-art.js, night = moonlit (Lantern Manor's pale greens)
  const CHINA = {
    day: { line: O, china: "#f5ecd6", chinaShade: "#e2d3b4", chinaLight: "#fffaf0", trim: "#c9a050", gold: "#e0b04a", goldLight: "#e2c27a",
      glass: "#e3efea", cake: "#f9e3c4", icing: "#fbf2de", cherry: "#c0564a",
      pf1: "#f3e3c4", pf1i: "#fbf2de", pf2: "#9a6440", pf2i: "#b98256", pf3: "#e0b47a", pf3i: "#f0d3a2", pf4: "#d6a35e", pf4i: "#ecc98e" },
    night: { line: O, china: "#c9d8d4", chinaShade: "#a9bcb8", chinaLight: "#e6eee9", trim: "#a8823a", gold: "#c9a050", goldLight: "#e0bd72",
      glass: "#9fc0c4", cake: "#d8c4ac", icing: "#e6dccb", cherry: "#9a4650",
      pf1: "#d8c8ae", pf1i: "#e6dccb", pf2: "#7a4e36", pf2i: "#94684a", pf3: "#b8946a", pf3i: "#cdb28c", pf4: "#ad8650", pf4i: "#c8a878" },
  };
  const china = (c, sc) => {
    const S = (w) => `stroke="${c.line}" stroke-width="${f(w * sc)}" stroke-linejoin="round" stroke-linecap="round"`;
    const In = (col, w) => `fill="none" stroke="${col}" stroke-width="${f(w * sc)}" stroke-linecap="round" stroke-linejoin="round"`;
    // museum-art.js footed(): foot, gold stem, a plate with a gold band under its rim (its top at y -h)
    const footed = (rx, h) => `<ellipse cx="0" cy="-2.6" rx="${rx * .42}" ry="2.6" fill="${c.chinaShade}" ${S(1.8)}/><path d="M-3,-3 L-2,${-h + 3} H2 L3,-3 Z" fill="${c.gold}" ${S(1.6)}/>
      <ellipse cx="0" cy="${-h + 2.2}" rx="${rx}" ry="3.4" fill="${c.chinaShade}" ${S(1.8)}/><ellipse cx="0" cy="${-h}" rx="${rx}" ry="3.4" fill="${c.china}" ${S(1.8)}/><path d="M${-rx + 2.4},${-h + 1.6} C${-rx * .5},${-h + 4} ${rx * .5},${-h + 4} ${rx - 2.4},${-h + 1.6}" ${In(c.trim, 1.1)}/>`;
    // museum-art.js pf(): a petit four, an iced cube with a drip edge and a gold or berry dot
    const pf = (x, y, col, cs, top) => `<g transform="translate(${x} ${y})"><path d="M-5,0 V-7 H5 V0 Z" fill="${col}" ${S(1.4)}/><path d="M-5,-7 H5 V-4.6 C3.6,-3.6 2.6,-5.4 1.4,-4.4 C.2,-3.4 -1,-5.2 -2.4,-4.2 C-3.4,-3.6 -4.4,-4.4 -5,-4.6 Z" fill="${cs}"/><path d="M-5,-7 H5" ${S(1.4)}/><circle cx="0" cy="-8.6" r="1.4" fill="${top}" ${S(.9)}/></g>`;
    return { S, In, footed, pf };
  };

  // ---------- cloche: arcade/js/museum-art.js, the patisserie counter's `cloche` (not yet full: the dome over a cake) ----------
  H.add("cloche", {
    variants: 1, line: 1.6, pal: CHINA,
    about: "a footed china cake stand with a gold band, a cream layer cake with a drippy top and a cherry, under a clear glass cloche with a gold knob and two glints",
    source: "arcade/js/museum-art.js patisserie counter `cloche` + `footed` (12-31 polish), scaled into the box",
    draw(v, k) {
      const c = k.c, sc = 1.15, { S, In, footed } = china(c, sc);
      const s = footed(30, 9) +
        `<g transform="translate(0 -2) scale(.86)"><path d="M-19,-8 V-22 C-19,-28 19,-28 19,-22 V-8 Z" fill="${c.cake}" ${S(2.2)}/><path d="M-19,-21 C-19,-28 19,-28 19,-21 C13,-16 9,-21 3,-17 C-3,-21 -9,-16 -19,-21 Z" fill="${c.icing}" ${S(1.8)}/><circle cx="0" cy="-29" r="3" fill="${c.cherry}" ${S(1.4)}/></g>` +
        `<path d="M-27,-10 C-28,-64 28,-64 27,-10" fill="${c.glass}" fill-opacity=".35" ${S(2.2)}/><path d="M-27,-10 C-14,-7 14,-7 27,-10" ${In(c.line, 1.6)}/>` +
        `<path d="M-20,-24 C-20,-36 -14,-45 -6,-49" ${In(c.chinaLight, 2.6)}/><circle cx="-21" cy="-17" r="1.6" fill="${c.chinaLight}"/><path d="M14,-46 C17,-44 19,-41 20,-38" ${In(c.chinaLight, 1.4)}/>` +
        `<path d="M-4,-52 C-4,-57 4,-57 4,-52 Z" fill="${c.gold}" ${S(1.4)}/><circle cx="0" cy="-58.4" r="3" fill="${c.gold}" ${S(1.6)}/><circle cx="-.9" cy="-59.4" r=".9" fill="${c.goldLight}"/>`;
      return `<g transform="scale(.63)">${s}</g>`;
    },
  });

  // ---------- tiered-stand: arcade/js/museum-art.js, the patisserie counter's `cloche` once every cupcake is found ----------
  H.add("tiered-stand", {
    variants: 1, line: 1.6, pal: CHINA,
    about: "a three-tier china cake stand on a gold pole with gold-banded plates, set with six iced petits fours (vanilla, chocolate, caramel) and a gold finial",
    source: "arcade/js/museum-art.js patisserie counter `cloche` (k.full) + `footed` + `pf` (12-31 polish), scaled into the box",
    draw(v, k) {
      const c = k.c, sc = 1.25, { S, In, footed, pf } = china(c, sc);
      const s = footed(16, 8) + `<path d="M-2,-8 V-48 H2 V-8 Z" fill="${c.gold}" ${S(1.6)}/>` +
        [[-22, 24], [-36, 18], [-50, 12]].map(([y, r]) => `<ellipse cx="0" cy="${y + 1.8}" rx="${r}" ry="${(r * .16).toFixed(1)}" fill="${c.chinaShade}" ${S(1.7)}/><ellipse cx="0" cy="${y}" rx="${r}" ry="${(r * .16).toFixed(1)}" fill="${c.china}" ${S(1.7)}/><path d="M${-r + 2},${y + 1} C${-r * .5},${y + 2.4} ${r * .5},${y + 2.4} ${r - 2},${y + 1}" ${In(c.trim, 1)}/>`).join("") +
        pf(-15, -24, c.pf1, c.pf1i, c.cherry) + pf(0, -24, c.pf2, c.pf2i, c.gold) + pf(15, -24, c.pf3, c.pf3i, c.cherry) +
        pf(-8, -38, c.pf2i, c.pf3i, c.gold) + pf(8, -38, c.pf1, c.pf1i, c.gold) + pf(0, -52, c.pf4, c.pf4i, c.cherry) +
        `<circle cx="0" cy="-58" r="2.6" fill="${c.gold}" ${S(1.4)}/>`;
      return `<g transform="scale(.64)">${s}</g>`;
    },
  });

  // the attic's wood, cushion and sewing colours: night = stuffy-sort/js/attic.js's own (ATTIC.C); day = the same
  // things in warm daylight (house walnut and oak, the Stuffy Sort plum, a red tomato pincushion)
  const ATTIC = {
    day: { line: O, wood: "#b07a4a", woodD: "#8a5a3a", woodL: "#c48e58", woodTop: "#d8a874", cushion: "#a58aa8", cushionD: "#86688a",
      wicker: "#c48e58", wickerD: "#a8743f", wickerRim: "#d8a874", yarn1: "#c98478", yarn1D: "#a86458", yarn2: "#efe0bc", yarn2D: "#d0bd92",
      strand: "#efe0bc", brass: "#c9a050", brassL: "#e0bd72", thread: "#c9774f", threadD: "#a95f3c", spool: "#d8a874",
      tomato: "#d9574a", tomatoD: "#b0443a", leaf: "#7fa363", pin: "#d4cdbc", pinHead: "#c9b3cc", shadow: "#5a3e2a" },
    night: { line: O, wood: "#6e4a36", woodD: "#5a3c2c", woodL: "#86593f", woodTop: "#8f6447", cushion: "#8a6c8e", cushionD: "#6e5472",
      wicker: "#8a6040", wickerD: "#6e4a36", wickerRim: "#a57650", yarn1: "#a58aa8", yarn1D: "#7e6482", yarn2: "#d8c49c", yarn2D: "#b8a37a",
      strand: "#d8c49c", brass: "#c9a050", brassL: "#e0bd72", thread: "#b0674a", threadD: "#8e5038", spool: "#86593f",
      tomato: "#a8564a", tomatoD: "#86423a", leaf: "#a9b48e", pin: "#d4cdbc", pinHead: "#c9b3cc", shadow: "#2a1c26" },
  };

  // ---------- rocking-chair: stuffy-sort/js/attic.js chair() (the wooden rocker beside the trunk) ----------
  H.add("rocking-chair", {
    variants: 1, line: 1.6, pal: ATTIC,
    about: "a wooden rocking chair seen from the side, front to the left: a tall spindle back under a crest rail, a seat board with a tufted plum cushion, armrests, and two legs a side on curved rockers (the far side a shade darker)",
    source: "stuffy-sort/js/attic.js chair() (the midnight attic, 2026-12-31), redrawn at box scale from its own frame",
    draw(v, kk) {
      const c = kk.c, k = 0.39, ow = 1.5;   // k: the chair's 58 x 98 frame into the box; ow: the outline either side, doubled
      const X = (x) => f((x - 28) * k), Y = (y) => f(-y * k);
      const pts = (a) => a.map(([x, y], i) => `${i ? "L" : "M"}${X(x)},${Y(y)}`).join(" ");
      const wood = (a, wd, col) => { const d = pts(a); const w = wd * k * 1.25; return `<path d="${d}" fill="none" stroke="${c.line}" stroke-width="${f(w + ow)}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="${f(w)}" stroke-linecap="round" stroke-linejoin="round"/>`; };
      const ry = (x) => 2.4 + 0.0135 * (x - 27) * (x - 27);
      const rocker = (dx, dy) => { const a = []; for (let x = 1; x <= 54.01; x += 3.4) a.push([x + dx, ry(x) + dy]); return a; };
      const fx = 12, bx = 40;
      const side = (dx, dy, col) =>
        wood([[fx - 1 + dx, ry(fx - 1) + dy], [fx + 2 + dx, 38 + dy]], 3.8, col) + wood([[bx + dx, ry(bx) + dy], [bx - 0.6 + dx, 38 + dy]], 3.8, col) +
        wood([[fx + 0.6 + dx, 16 + dy], [bx - 0.3 + dx, 16 + dy]], 2.4, col) + wood(rocker(dx, dy), 4.2, col) +
        wood([[fx + 2 + dx, 40 + dy], [fx + 2.6 + dx, 58 + dy]], 3, col) + wood([[7 + dx, 58.5 + dy], [24 + dx, 60.6 + dy], [37 + dx, 61.4 + dy]], 3.8, col);
      let s = `<ellipse cx="0" cy=".2" rx="12" ry="1.3" fill="${c.shadow}" opacity=".3"/>`;
      s += side(4, 3, c.wood);
      s += wood([[41.4, 37], [49.6, 95]], 4.4, c.woodL) + wood([[33.6, 41], [41, 93]], 3, c.woodL);
      for (const t of [0.27, 0.52, 0.77]) s += wood([[33.6 + 8 * t, 41], [41 + 8.6 * t, 94]], 1.8, c.woodL);
      s += wood([[37.5, 95.4], [45, 97.4], [52.5, 98]], 5.6, c.woodL);
      s += `<path d="M${X(39.5)},${Y(97)} L${X(50.5)},${Y(98.8)}" stroke="${c.woodTop}" stroke-width="${f(1.6 * k)}" stroke-linecap="round"/>`;
      s += wood([[fx - 1, ry(fx - 1)], [fx + 2, 38]], 4.2, c.woodL) + wood([[bx, ry(bx)], [bx - 0.6, 38]], 4.2, c.woodL);
      s += wood([[fx + 0.6, 16], [bx - 0.3, 16]], 2.6, c.woodL);
      s += `<path d="${pts([[7, 35.4], [43, 35.4], [43, 40.6], [7, 40.6]])} Z" fill="${c.woodL}" stroke="${c.line}" stroke-width="${f(ow * .8)}" stroke-linejoin="round"/>`;
      s += `<path d="M${X(9)},${Y(37.6)} H${X(41)}" stroke="${c.woodTop}" stroke-width="${f(1.2 * k)}" stroke-linecap="round"/>`;
      s += `<path d="M${X(9)},${Y(40.6)} C${X(8)},${Y(47.4)} ${X(12)},${Y(48)} ${X(22)},${Y(47.8)} C${X(32)},${Y(48)} ${X(36)},${Y(47.8)} ${X(36.8)},${Y(40.6)} Z" fill="${c.cushion}" stroke="${c.line}" stroke-width="${f(ow * .8)}" stroke-linejoin="round"/>` +
        `<path d="M${X(21)},${Y(44.4)} l${f(2.2 * k)},0" stroke="${c.cushionD}" stroke-width="${f(1.6 * k)}" stroke-linecap="round"/>`;
      s += wood(rocker(0, 0), 4.6, c.woodL);
      s += `<path d="${pts(rocker(0, 0.9).slice(2, -3))}" fill="none" stroke="${c.woodTop}" stroke-width="${f(1.2 * k)}" stroke-linecap="round"/>`;
      s += wood([[fx + 2, 40], [fx + 2.6, 58]], 3.2, c.woodL);
      s += wood([[6.5, 58.5], [24, 60.6], [36.6, 61.4]], 4.2, c.woodL);
      s += `<circle cx="${X(6.5)}" cy="${Y(58.5)}" r="${f(2.6 * k * 1.2)}" fill="${c.woodL}" stroke="${c.line}" stroke-width="${f(ow * .7)}"/>`;
      return s;
    },
  });

  // the attic's floor bits are drawn at board size round a base point; sew() scales one up into the box and keeps
  // its outline near the house weight
  const sew = (c, q, dx, art) => `<g transform="translate(${dx} 0) scale(${q})" stroke-linejoin="round" stroke-linecap="round">${art}</g>`;
  const sh = (c, rx, ry = 2.6) => `<ellipse cx="0" cy="0" rx="${rx}" ry="${ry}" fill="${c.shadow}" opacity=".3"/>`;

  // ---------- sewing-basket: stuffy-sort/js/attic.js rugArt() (the wicker sewing basket on the rug) ----------
  H.add("sewing-basket", {
    variants: 1, line: 1.6, pal: ATTIC,
    about: "a wicker sewing basket holding two balls of yarn and a brass-capped knitting needle, a strand of yarn trailing out",
    source: "stuffy-sort/js/attic.js rugArt(), the sewing basket (2026-12-31), scaled into the box",
    draw(v, k) {
      const c = k.c, q = 1.12, w = (n) => f(n / q * 1.05);
      return sew(c, q, -5, sh(c, 18) + `<path d="M15,-9 C24,-6 21,1 30,0" fill="none" stroke="${c.line}" stroke-width="${w(3)}"/><path d="M15,-9 C24,-6 21,1 30,0" fill="none" stroke="${c.strand}" stroke-width="${w(1.4)}"/>` +
        `<path d="M2,-17 L13,-31" stroke="${c.line}" stroke-width="${w(3)}"/><path d="M2,-17 L13,-31" stroke="${c.brassL}" stroke-width="${w(1.4)}"/><circle cx="13.4" cy="-31.6" r="2.2" fill="${c.brass}" stroke="${c.line}" stroke-width="${w(1)}"/>` +
        `<circle cx="-6" cy="-17" r="7.4" fill="${c.yarn1}" stroke="${c.line}" stroke-width="${w(1.5)}"/><path d="M-11,-19 Q-6,-14 -1,-21 M-10,-13 Q-5,-17 -2,-12" fill="none" stroke="${c.yarn1D}" stroke-width="${w(1)}"/>` +
        `<circle cx="6" cy="-16" r="6.2" fill="${c.yarn2}" stroke="${c.line}" stroke-width="${w(1.5)}"/><path d="M2,-18 Q6,-13 10,-18" fill="none" stroke="${c.yarn2D}" stroke-width="${w(1)}"/>` +
        `<path d="M-16,-12 L-13,-1 Q0,2 13,-1 L16,-12 Z" fill="${c.wicker}" stroke="${c.line}" stroke-width="${w(1.6)}"/>` +
        `<path d="M-10,-10 V-2 M-4,-10 V-1 M2,-10 V-1 M8,-10 V-2 M-14,-6 H14" stroke="${c.wickerD}" stroke-width="${w(1)}"/>` +
        `<ellipse cx="0" cy="-12" rx="17" ry="3.6" fill="${c.wickerRim}" stroke="${c.line}" stroke-width="${w(1.5)}"/>`);
    },
  });

  // ---------- spool: stuffy-sort/js/attic.js rugArt() (the wooden spool of thread lying on its side) ----------
  H.add("spool", {
    variants: 1, line: 1.6, pal: ATTIC,
    about: "a wooden spool of rust thread lying on its side, with a loose thread end",
    source: "stuffy-sort/js/attic.js rugArt(), the spool (2026-12-31), scaled into the box",
    draw(v, k) {
      const c = k.c, q = 1.9, w = (n) => f(n / q * 1.15);
      return sew(c, q, -3, sh(c, 9, 1.4) + `<path d="M7,-6 q6,1 9,4" fill="none" stroke="${c.thread}" stroke-width="${w(1.3)}"/>` +
        `<rect x="-6" y="-12" width="12" height="9" fill="${c.thread}" stroke="${c.line}" stroke-width="${w(1.4)}"/><path d="M-6,-9.6 H6 M-6,-6.6 H6" stroke="${c.threadD}" stroke-width="${w(.9)}"/>` +
        `<rect x="-8.5" y="-14" width="3.2" height="13.4" rx="1.4" fill="${c.spool}" stroke="${c.line}" stroke-width="${w(1.4)}"/><rect x="5.3" y="-14" width="3.2" height="13.4" rx="1.4" fill="${c.spool}" stroke="${c.line}" stroke-width="${w(1.4)}"/>`);
    },
  });

  // ---------- pincushion: stuffy-sort/js/attic.js rugArt() (the tomato pincushion with two pins) ----------
  H.add("pincushion", {
    variants: 1, line: 1.6, pal: ATTIC,
    about: "a tomato pincushion with a leafy top, its seams and two pins stuck in it (a brass head and a lilac one)",
    source: "stuffy-sort/js/attic.js rugArt(), the pincushion (2026-12-31), scaled into the box",
    draw(v, k) {
      const c = k.c, q = 1.7, w = (n) => f(n / q * 1.1);
      return sew(c, q, 0, sh(c, 10, 1.8) + `<path d="M-3,-11 L-7,-20 M4,-11 L8,-19" stroke="${c.line}" stroke-width="${w(2.2)}"/><path d="M-3,-11 L-7,-20 M4,-11 L8,-19" stroke="${c.pin}" stroke-width="${w(.9)}"/>` +
        `<circle cx="-7.2" cy="-20.4" r="2" fill="${c.brass}" stroke="${c.line}" stroke-width="${w(1)}"/><circle cx="8.2" cy="-19.4" r="2" fill="${c.pinHead}" stroke="${c.line}" stroke-width="${w(1)}"/>` +
        `<ellipse cx="0" cy="-7" rx="10" ry="7" fill="${c.tomato}" stroke="${c.line}" stroke-width="${w(1.6)}"/><path d="M-4,-13 Q-6,-7 -4,-1 M4,-13 Q6,-7 4,-1 M0,-14 V0" fill="none" stroke="${c.tomatoD}" stroke-width="${w(1.1)}"/>` +
        `<path d="M-3,-13.6 L0,-12 L3,-13.6 L1.4,-15.6 L-1.4,-15.6 Z" fill="${c.leaf}" stroke="${c.line}" stroke-width="${w(1)}"/>`);
    },
  });
})();

/* ---------- group A: the aquarium shop (air-pump, flake-tin, fish-net) ----------
 * From Fish Tanks' glow-up 3 low shelf (fish-tanks/js/sea.js, 2026-12-31): drawn there in a 400 x 92 strip with the
 * shelf at y = 90, scaled into the prop box here. The game keeps its own copy (it draws them in place). */
(function () {
  "use strict";
  const H = window.HOUSE_PROPS, O = H.P.O;
  const SH = "#5a3e2a";
  const n = (v) => Math.round(v * 10) / 10;
  const shadow = (cx, rx) => `<ellipse cx="${cx}" cy="90.3" rx="${rx}" ry="2.4" fill="${SH}" opacity=".28"/>`;
  const fishPath = "M34 51 C26 38 16 32 6 34 C8 41 12 45 17 48 C11 50 9 54 10 58 C14 57 18 57 21 58 C15 63 11 69 8 76 C18 78 28 70 34 58 Z " +
    "M64 34 C62 23 53 16 42 15 C44 22 43 30 40 37 Z M30 54 C30 39 44 31 58 31 C72 31 82 41 82 54 C82 67 72 76 58 76 C44 76 30 69 30 54 Z";
  // a round tin of fish flakes: a knurled brass shaker lid, a cobalt body with a light and a shade side, a paper label
  // with a goldfish on it, and a few flakes spilled on the shelf
  const tin = (cx) => {
    const L = cx - 21, R = cx + 21, T = 42, B = 87;
    const body = `M${L} ${T} V${B} Q${cx} ${B + 4.5} ${R} ${B} V${T} Z`;
    let s = shadow(cx + 2, 26);
    s += `<path d="${body}" fill="#4f86c6"/>`;
    s += `<path d="M${L + 3} ${T + 2} V${B - 1} Q${L + 6} ${B + 1.4} ${L + 10} ${B + 2.2} V${T + 3} Z" fill="#7aa6dc"/>`;   // light side
    s += `<path d="M${R - 9} ${T + 3} V${B + 2.2} Q${R - 5} ${B + 1.4} ${R - 2.4} ${B} V${T + 2} Z" fill="#3a6aa6"/>`;    // shade side
    // the paper label, curving round the tin
    s += `<path d="M${L} 54 Q${cx} 58.5 ${R} 54 V78 Q${cx} 82.5 ${L} 78 Z" fill="#fdf0d8" stroke="${O}" stroke-width="1.4" stroke-linejoin="round"/>`;
    s += `<path d="M${R - 8} 56.6 V80.4" stroke="#ecd6b2" stroke-width="5" />`;   // the label's own shade side
    s += `<g transform="translate(${cx - 10} 57.4) scale(.22)"><path d="${fishPath}" fill="#ff8a70" stroke="${O}" stroke-width="5" stroke-linejoin="round"/><circle cx="66" cy="48" r="4.5" fill="${O}"/></g>`;
    s += `<path d="M${cx - 9} 74.6 H${cx + 7}" stroke="#d9805e" stroke-width="1.6" stroke-linecap="round"/>`;
    s += `<path d="M${cx - 6} 77.8 H${cx + 4}" stroke="#e8b48a" stroke-width="1.3" stroke-linecap="round"/>`;
    s += `<path d="${body}" fill="none" stroke="${O}" stroke-width="2.3" stroke-linejoin="round"/>`;
    s += `<path d="M${L} 46 Q${cx} 50 ${R} 46" stroke="#3a6aa6" stroke-width="1.4" fill="none"/>`;                    // a rolled seam under the lid
    // the brass lid: a knurled band and a top with shaker holes and a flip flap
    s += `<path d="M${L - 1.5} ${T} Q${cx} ${T + 5} ${R + 1.5} ${T} V${T - 8} Q${cx} ${T - 3} ${L - 1.5} ${T - 8} Z" fill="#c9a050" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>`;
    for (let x = L + 2; x < R; x += 4.2) s += `<path d="M${n(x)} ${n(T - 5.6 + Math.abs(x - cx) * -0.09 + 2.4)} v4" stroke="${x > cx + 8 ? "#a8823a" : "#e0bd72"}" stroke-width="1.3" stroke-linecap="round"/>`;
    s += `<ellipse cx="${cx}" cy="${T - 8}" rx="${22.5}" ry="4.6" fill="#e0bd72" stroke="${O}" stroke-width="2"/>`;
    s += `<path d="M${cx - 15} ${T - 8.4} Q${cx - 6} ${T - 11.8} ${cx + 4} ${T - 11.6}" stroke="#f3d99a" stroke-width="1.5" fill="none" stroke-linecap="round"/>`;
    s += [[-9, -7.4], [-5, -6.2], [-1, -7.8], [-5.4, -9.4]].map(([dx, dy]) => `<circle cx="${cx + dx}" cy="${T + dy}" r="1.15" fill="${O}"/>`).join("");
    s += `<path d="M${cx + 4} ${T - 8.6} Q${cx + 10} ${T - 17} ${cx + 17} ${T - 9.6} Q${cx + 11} ${T - 6.6} ${cx + 4} ${T - 8.6} Z" fill="#c9a050" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>`;  // the flap, flipped open
    // spilled flakes
    s += [[R + 6, 88.6, "#ff8a70", 20], [R + 12, 89.2, "#f2c14e", -30], [R + 3, 89.6, "#8fbf5a", 60], [R + 17, 88.8, "#ff8a70", -10]].map(([x, y, c, r]) =>
      `<path d="M${x - 2} ${y} l1.6 -1.6 l2.6 .4 l-.6 2 Z" fill="${c}" stroke="${O}" stroke-width=".9" stroke-linejoin="round" transform="rotate(${r} ${x} ${y})"/>`).join("");
    return s;
  };
  // the aquarium air pump: a moulded case with a lighter top face, a vent grille, a name plate, an airflow dial, a light,
  // rubber feet, a brass nozzle on top (the air line runs from it) and the power cord trailing off the back
  const pump = (x, cordRight) => {
    const W = 62, T = 63, B = 86;
    let s = shadow(x + W / 2, W / 2 + 4);
    // the cord first, so it tucks behind the case
    s += cordRight
      ? `<path d="M${x + W - 4} ${B - 6} C${x + W + 10} ${B - 6} ${x + W + 8} 89 ${x + W + 22} 89" stroke="${O}" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M${x + W - 4} ${B - 6} C${x + W + 10} ${B - 6} ${x + W + 8} 89 ${x + W + 22} 89" stroke="#4a4a48" stroke-width="1.6" fill="none" stroke-linecap="round"/>`
      : `<path d="M${x + 4} ${B - 6} C${x - 10} ${B - 6} ${x - 8} 89 ${x - 22} 89" stroke="${O}" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M${x + 4} ${B - 6} C${x - 10} ${B - 6} ${x - 8} 89 ${x - 22} 89" stroke="#4a4a48" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
    s += `<rect x="${x + 6}" y="${B - 1}" width="9" height="4.6" rx="2" fill="#4a4a48" stroke="${O}" stroke-width="1.4"/><rect x="${x + W - 15}" y="${B - 1}" width="9" height="4.6" rx="2" fill="#4a4a48" stroke="${O}" stroke-width="1.4"/>`;
    // the nozzle
    s += `<rect x="${x + W - 17}" y="${T - 8}" width="7" height="9" rx="1.6" fill="#c9a050" stroke="${O}" stroke-width="1.5"/><path d="M${x + W - 15.4} ${T - 6} v5" stroke="#e0bd72" stroke-width="1.2" stroke-linecap="round"/>`;
    s += `<rect x="${x}" y="${T}" width="${W}" height="${B - T}" rx="8" fill="#5fb3a8"/>`;
    s += `<path d="M${x + 3} ${T + 7.5} H${x + W - 3}" stroke="#4a968c" stroke-width="1.4"/>`;
    s += `<path d="M${x + 1.4} ${T + 7} V${T + 6} Q${x + 1.4} ${T + 1.2} ${x + 8} ${T + 1.2} H${x + W - 8} Q${x + W - 1.4} ${T + 1.2} ${x + W - 1.4} ${T + 6} V${T + 7} Z" fill="#8fd0c4"/>`;   // the top face, catching the light
    s += `<path d="M${x + W - 6} ${T + 9} V${B - 4}" stroke="#4a968c" stroke-width="3.4" stroke-linecap="round"/>`;                                  // shade side
    s += `<path d="M${x + 4} ${T + 10} V${B - 5}" stroke="#86ccc0" stroke-width="2.2" stroke-linecap="round"/>`;                                       // light edge
    // name plate and vent grille
    s += `<rect x="${x + 9}" y="${T + 10}" width="20" height="5.6" rx="2" fill="#e0bd72" stroke="${O}" stroke-width="1.2"/><path d="M${x + 12} ${T + 12.8} h7 M${x + 21} ${T + 12.8} h4" stroke="#a8823a" stroke-width="1" stroke-linecap="round"/>`;
    for (let i = 0; i < 3; i++) s += `<rect x="${x + 9}" y="${T + 18.4 + i * 3.6}" width="20" height="2" rx="1" fill="#3c7f77"/>`;
    // the airflow dial: ticks round a cream knob with a pointer
    const dx = x + W - 17, dy = T + 15.5;
    for (let a = -120; a <= 120; a += 40) { const r = a * Math.PI / 180; s += `<path d="M${n(dx + Math.sin(r) * 8.2)} ${n(dy - Math.cos(r) * 8.2)} L${n(dx + Math.sin(r) * 9.8)} ${n(dy - Math.cos(r) * 9.8)}" stroke="${O}" stroke-width="1" stroke-linecap="round"/>`; }
    s += `<circle cx="${dx}" cy="${dy}" r="6.2" fill="#fdf0d8" stroke="${O}" stroke-width="1.6"/><path d="M${dx + 2.6} ${dy + 3.6} A4.6 4.6 0 0 0 ${dx + 4.4} ${dy - .6}" stroke="#e2cfae" stroke-width="1.4" fill="none" stroke-linecap="round"/>`;
    s += `<path d="M${dx} ${dy} L${dx + 3.4} ${dy - 3.4}" stroke="${O}" stroke-width="1.6" stroke-linecap="round"/>`;
    s += `<circle class="ps-led" cx="${x + 35}" cy="${T + 12.8}" r="2.3" fill="#7ee08f" stroke="${O}" stroke-width="1.1"/>`;
    s += `<rect x="${x}" y="${T}" width="${W}" height="${B - T}" rx="8" fill="none" stroke="${O}" stroke-width="2.3"/>`;
    return { s, nozzle: [x + W - 13.5, T - 8] };
  };
  // the fishing net, leaning
  const net = (x, y) => `<g transform="rotate(14 ${x} ${y})"><rect x="${x - 2}" y="${y - 58}" width="4.4" height="58" rx="2" fill="#c48d58" stroke="${O}" stroke-width="1.6"/>` +
    `<path d="M${x - .2} ${y - 52} V${y - 4}" stroke="#d8a874" stroke-width="1.1" stroke-linecap="round"/><rect x="${x - 2.6}" y="${y - 22}" width="5.6" height="5" rx="1" fill="#4a968c" stroke="${O}" stroke-width="1.2"/>` +
    `<path d="M${x - 12} ${y - 76} Q${x} ${y - 46} ${x + 12} ${y - 76} Z" fill="#e4eff0" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/>` +
    `<path d="M${x - 8} ${y - 70} L${x + 6} ${y - 62} M${x + 8} ${y - 70} L${x - 6} ${y - 62} M${x - 10} ${y - 74} L${x + 10} ${y - 74}" stroke="#8fb4ba" stroke-width="1.1" stroke-linecap="round"/>` +
    `<path d="M${x - 13} ${y - 76} H${x + 13}" stroke="${O}" stroke-width="3.6" stroke-linecap="round"/><path d="M${x - 12} ${y - 76} H${x + 12}" stroke="#c9a050" stroke-width="1.6" stroke-linecap="round"/></g>`;
  // a drawing in the strip's coordinates, its foot at (cx, 90), scaled into the box (base point 0,0)
  const box = (sc, cx, inner) => `<g transform="scale(${sc}) translate(${-cx} -90)">${inner}</g>`;

  H.add("air-pump", {
    about: "an aquarium air pump: a teal moulded case with a vent grille, a brass name plate, an airflow dial, a little green light, rubber feet, a brass nozzle on top and its power cord",
    source: "fish-tanks/js/sea.js pump() (glow-up 3, 2026-12-31); the game runs its air line from the nozzle into a tank",
    draw() { return box(0.44, 338, pump(296, true).s); },
  });
  H.add("flake-tin", {
    about: "a round tin of fish flakes: a knurled brass shaker lid with its flap open, a cobalt body, a paper label with a goldfish, flakes spilled beside it",
    source: "fish-tanks/js/sea.js tin() (glow-up 3, 2026-12-31)",
    draw() { return box(0.55, 106, tin(98)); },
  });
  H.add("fish-net", {
    about: "a little aquarium fish net leaning over: a wooden handle with a teal grip and a fine mesh net on a brass rim",
    source: "fish-tanks/js/sea.js net() (glow-up 3, 2026-12-31)",
    draw() { return box(0.44, 78, net(68, 88)); },
  });
})();

/* ---------- group G: garden tools (watering-can, wheelbarrow, seed-crate) ----------
 * Drawn for the Carrot Patch daytime polish (option B "Cottage veg patch", Jaime's pick 2026-12-31, the day garden
 * mirroring the Pumpkin Patch scene). Each has its own detail and a little story: the can's chipped paint and drip
 * from the rose, the barrow heaped with fresh-pulled carrots, the crate of seed packets with a dog-eared corner.
 * carrot-patch/js/garden.js keeps its own copies (it doesn't load this file); these are the library's. Day and
 * night colourings ({ night: true } = the Pumpkin Patch's moonlit woods), palette keys to recolour. */
(function () {
  "use strict";
  const H = window.HOUSE_PROPS, O = H.P.O;
  const f = (n) => Math.round(n * 100) / 100;
  const shp = (d, c, w = 2) => `<path d="${d}" fill="${c}" stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const ln = (d, c, w = 1.4) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const fl = (d, c) => `<path d="${d}" fill="${c}"/>`;
  const g = (x, y, k, inner) => `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k)})">${inner}</g>`;
  // the scene art is drawn at about twice the box; this scales it in and keeps the outline near house weight
  const fit = (dx, k, m, s) => `<g transform="scale(${f(k)}) translate(${f(dx)} 0)">${s.replace(/stroke-width="([\d.]+)"/g, (_, n) => `stroke-width="${f(n * m)}"`)}</g>`;

  // ---------- watering-can: a painted tin can side-on ----------
  // a barrel body with a rolled rim and two raised seams, a loop handle over the top, a back grip, a long spout to a
  // brass rose with a pierced face; a light side and a shade side; a chip of bare tin and a drip falling from the rose
  const PAINT = [["#5fa39a", "#7fbdb2", "#4a8a82"], ["#d9734e", "#e8956f", "#b85c3c"], ["#8fb8d8", "#acd0e6", "#6f9cc0"]];
  const PAINT_N = [["#3f6e6a", "#527f7a", "#33585a"], ["#9a5a40", "#a86c50", "#7e4834"], ["#5a7a92", "#6a8aa2", "#4a6478"]];
  function can(c, p) {
    let t = `<ellipse cx="2" cy="0.6" rx="30" ry="3.6" fill="${c.shadow}" opacity=".2"/>`;
    t += shp("M10 -10L34 -34L38 -30L14 -5Z", p[2], 1.8) + ln("M15 -12L33 -30", p[1], 1.2);
    t += shp("M33 -36L38 -41L44 -31L38 -29Z", c.brassD, 1.6);
    t += `<ellipse cx="42" cy="-36" rx="3.6" ry="6.4" transform="rotate(-36 42 -36)" fill="${c.brass}" stroke="${O}" stroke-width="1.6"/>`;
    [[41.2, -38.4], [43.4, -36.6], [40.6, -35.6], [42.8, -34], [44, -38.8]].forEach(([a, b]) => { t += `<circle cx="${a}" cy="${b}" r="0.7" fill="${c.holes}"/>`; });
    t += `<path d="M46 -30q-1.6 3 0 4.2q1.6 -1.2 0 -4.2Z" fill="${c.drip}" stroke="${O}" stroke-width="0.8"/>`;
    t += ln("M-17 -30Q-4 -48 12 -30", O, 5.6) + ln("M-17 -30Q-4 -48 12 -30", p[2], 3.2) + ln("M-14 -32.5Q-4 -44.5 8 -33", p[1], 1);
    t += ln("M-22 -26Q-34 -22 -24 -8", O, 5.2) + ln("M-22 -26Q-34 -22 -24 -8", p[2], 2.8);
    t += shp("M-22 0L-23 -29Q-1 -33 21 -29L20 0Q-1 2 -22 0Z", p[0], 2.2);
    t += fl("M8 -31L20.6 -29L19.8 -0.4Q14 0.6 8 0.9Z", p[2]) + fl("M-20 -27L-14 -28L-14.6 -2L-20.4 -2.2Z", p[1]);
    t += shp("M-24 -29Q-1 -34 22 -29L22 -26.6Q-1 -31 -24 -26.6Z", p[1], 1.5);
    t += ln("M-22.6 -12Q-1 -15 20.4 -12", O, 1.2) + ln("M-22.4 -10.6Q-1 -13.6 20.2 -10.6", p[1], 0.9) + ln("M-22.2 -3Q-1 -5.4 20 -3", O, 1.1);
    [[-15, -29.4], [10, -29.4], [-21.6, -24]].forEach(([a, b]) => { t += `<circle cx="${a}" cy="${b}" r="0.9" fill="${O}"/>`; });
    return t + shp("M-6 -21q3 -2 5 0q1 3 -2 4q-4 0 -3 -4Z", c.tin, 0.9);
  }
  H.add("watering-can", {
    variants: 3, line: 1.4,
    pal: {
      day: { brass: "#e0bd72", brassD: "#c9a050", holes: "#8a6a34", drip: "#9fd3ea", tin: "#c9cfc8", shadow: "#5a3e2a" },
      night: { brass: "#a8904e", brassD: "#8a7440", holes: "#4e4030", drip: "#6f95a3", tin: "#7f8f8c", shadow: "#0f1c22" },
    },
    about: "a painted tin watering can side-on: rolled rim, two seams, loop handle and back grip, a long spout to a pierced brass rose with a drip falling, a chip of bare tin (0 teal, 1 terracotta, 2 sky blue)",
    source: "the Carrot Patch daytime polish (option B, 2026-12-31); carrot-patch/js/garden.js wateringCan()",
    draw(v, k) { return fit(-8.5, 0.48, 1.15, can(k.c, (k.night ? PAINT_N : PAINT)[v])); },
  });

  // ---------- wheelbarrow: a wooden barrow heaped with fresh-pulled carrots ----------
  function barrow(c, load) {
    let t = `<ellipse cx="2" cy="0.8" rx="44" ry="3.8" fill="${c.shadow}" opacity=".2"/>`;
    t += ln("M-14 -14L-20 0", O, 4.6) + ln("M-14 -14L-20 0", c.leg, 2.6);
    t += ln("M-46 -26L-30 -22L28 -16", O, 5) + ln("M-46 -26L-30 -22L28 -16", c.shaft, 3);
    t += shp("M-52 -28.4L-44 -26.6L-44.8 -23.4L-52.6 -25.2Z", c.grip, 1.2);
    if (load) {
      t += shp("M-28 -36Q-4 -48 24 -36Z", c.soil, 1.4);
      const carrot = (a, b, r, len) => g(a, b, 1, `<g transform="rotate(${r})">` + shp(`M-3.4 0Q0 ${len} 0.6 ${len}Q3.4 2 3.4 0Q0 -1.6 -3.4 0Z`, c.carrot, 1.3) + ln(`M-1.8 ${f(len * 0.3)}h2.4M-1 ${f(len * 0.55)}h1.8`, c.carrotD, 0.9) + `</g>`);
      const top = (a, b, r) => g(a, b, 1, `<g transform="rotate(${r})">` + shp("M0 0Q-6 -6 -4 -13Q-1 -8 0 0Q0 -9 3 -14Q4 -7 0 0Q5 -5 9 -8Q7 -2 0 0Z", c.leaf, 1.1) + ln("M0 0L-2.4 -8M0 0L2 -9", c.leafD, 0.8) + `</g>`);
      [[-22, -37, 120, 15], [-12, -41, 100, 15], [-2, -43, 80, 14], [8, -42, 60, 15], [17, -39, 40, 14]].forEach(([a, b, r, l]) => { t += carrot(a, b, r, l); });
      [[-21, -40, -36], [-12, -44, -18], [-3, -46, -4], [7, -45, 14], [16, -42, 30], [-8, -45, -10], [11, -44, 22]].forEach(([a, b, r]) => { t += top(a, b, r); });
      [[-24, -39, 160, 13], [-6, -43, 150, 12], [12, -42, 20, 13], [22, -39, 10, 12]].forEach(([a, b, r, l]) => { t += carrot(a, b, r, l); });
    }
    t += shp("M-30 -38L26 -38L20 -14L-24 -14Z", c.wood, 2.2);
    t += fl("M14 -38L26 -38L20 -14L10 -14Z", c.woodD) + fl("M-29 -37L-22 -37L-17.8 -15L-23.4 -15Z", c.woodL);
    t += ln("M-28.4 -30H24M-26.4 -22H22", c.seam, 1.3);
    [[-22, -34], [16, -34], [-20, -26], [14, -26], [-18, -18], [13, -18]].forEach(([a, b]) => { t += `<circle cx="${a}" cy="${b}" r="0.9" fill="${c.nail}"/>`; });
    t += ln("M-6 -37l1.6 2.6M3 -29l-2 2", c.shaft, 0.9);
    t += shp("M18 -38.6H27V-35.8L22.4 -35.6Z", c.strap, 1) + `<circle cx="24.4" cy="-37" r="0.7" fill="#3e3a44"/>`;
    t += `<circle cx="24" cy="-9" r="9" fill="${c.tyre}" stroke="${O}" stroke-width="2"/><circle cx="24" cy="-9" r="6" fill="${c.rim}" stroke="${O}" stroke-width="1.2"/>`;
    t += ln("M24 -15V-3M18 -9H30M19.8 -13.2L28.2 -4.8M28.2 -13.2L19.8 -4.8", c.spoke, 1);
    t += `<circle cx="24" cy="-9" r="1.8" fill="${c.hub}" stroke="${O}" stroke-width="0.8"/>`;
    return t + ln("M19.6 -15.6A9 9 0 0 1 27 -17.4", c.strap, 1.2) + ln("M20 -16L24 -9", c.fork, 2.4);
  }
  H.add("wheelbarrow", {
    variants: 2, line: 1.4,
    pal: {
      day: { wood: "#c48e58", woodD: "#a8743f", woodL: "#d8a874", seam: "#8a5a3a", nail: "#5c3a2a", shaft: "#9a6a44", leg: "#6a4a34", grip: "#5c3a2a",
        strap: "#7a7a74", tyre: "#4a4a48", rim: "#d9a441", spoke: "#a8823a", hub: "#6a5434", fork: "#8a6a44",
        soil: "#8a5a3a", carrot: "#f08a3a", carrotD: "#c9652a", leaf: "#5fa04e", leafD: "#3f7a3a", shadow: "#5a3e2a" },
      night: { wood: "#7a5a44", woodD: "#644836", woodL: "#8a6a52", seam: "#4e3a2c", nail: "#2c211c", shaft: "#6a5a50", leg: "#4e4038", grip: "#3a302a",
        strap: "#5a6266", tyre: "#2e3236", rim: "#a8843a", spoke: "#7e6430", hub: "#4e4030", fork: "#5e4c3a",
        soil: "#5e4838", carrot: "#c96a26", carrotD: "#9a4e1e", leaf: "#356552", leafD: "#1f4438", shadow: "#0f1c22" },
    },
    about: "a wooden wheelbarrow side-on: a three-board tray with nail heads and a metal corner strap, shafts to the handles, a back leg, a spoked wheel; 0 heaped with fresh-pulled carrots and their leafy tops, 1 empty",
    source: "the Carrot Patch daytime polish (option B, 2026-12-31); carrot-patch/js/garden.js wheelbarrow()",
    draw(v, k) { return fit(9.5, 0.44, 1.1, barrow(k.c, v === 0)); },
  });

  // ---------- seed-crate: a wooden crate of seed packets ----------
  // paper packets with a crimped top, a picture window of the crop, a name band and a dog-eared corner, standing in
  // a plank crate with a paper label
  const SEEDS = [
    { paper: "#f3e2bf", band: "#d9734e", sky: "#cfe6ee", crop: "carrot" }, { paper: "#e9eecf", band: "#6e9a52", sky: "#f6e3b8", crop: "pea" },
    { paper: "#f6e0d4", band: "#c8453c", sky: "#e6efd2", crop: "radish" }, { paper: "#e6eef3", band: "#e8a33a", sky: "#cfe0ea", crop: "sunflower" },
  ];
  const SEEDS_N = [
    { paper: "#a89c84", band: "#9a5a40", sky: "#6f8a94", crop: "carrot" }, { paper: "#9aa08a", band: "#4e6a42", sky: "#8a8064", crop: "pea" },
    { paper: "#a8968c", band: "#8a3a34", sky: "#7f8a74", crop: "radish" }, { paper: "#96a0a6", band: "#a07a3a", sky: "#6f8494", crop: "sunflower" },
  ];
  function cropPic(crop, n) {
    const or = n ? "#c96a26" : "#f08a3a", gr = n ? "#4a7c62" : "#5fa04e";
    if (crop === "carrot") return shp("M-2.6 -6Q0 4 0.6 5Q2.8 -5 2.6 -6Z", or, 0.8) + shp("M0 -6Q-3 -9 -2 -12Q0 -9 0 -6Q1 -10 3 -11Q2 -8 0 -6Z", gr, 0.7);
    if (crop === "pea") return shp("M-6 2Q0 -8 6 -2Q0 6 -6 2Z", n ? "#4a7c62" : "#7fb35a", 0.8) + `<circle cx="-2" cy="-0.6" r="1.6" fill="${n ? "#6a9a6a" : "#a6d07a"}"/><circle cx="1.6" cy="-1.6" r="1.6" fill="${n ? "#6a9a6a" : "#a6d07a"}"/>`;
    if (crop === "radish") return shp("M0 -4Q5 -4 4.6 1Q3.6 5 0 6Q-3.6 5 -4.6 1Q-5 -4 0 -4Z", n ? "#9a4a4a" : "#d9574a", 0.8) + shp("M0 -4Q-3 -8 -1.6 -11Q0 -8 0 -4Q1.6 -9 3.4 -10Q2.4 -6 0 -4Z", gr, 0.7);
    return `<circle cx="0" cy="-1" r="5.4" fill="${n ? "#b88f35" : "#f2b134"}" stroke="${O}" stroke-width="0.8"/><circle cx="0" cy="-1" r="2.6" fill="${n ? "#5e4838" : "#8a5a3a"}" stroke="${O}" stroke-width="0.6"/>`;
  }
  function packet(x, y, k, S, rot, n) {
    let t = shp("M-11 -34L11 -34L11 -1Q0 0.4 -11 -1Z", S.paper, 1.6) + fl("M6 -33L10.2 -33L10.2 -1.4Q8 -1 6 -0.8Z", "#00000014");
    let cr = "M-11 -34"; for (let i = 0; i < 11; i++) cr += `L${f(-11 + i * 2 + 1)} -36L${f(-11 + i * 2 + 2)} -34`;
    t += `<path d="${cr}" fill="${S.paper}" stroke="${O}" stroke-width="1" stroke-linejoin="round"/>` + ln("M-11 -31.4H11", n ? "#7a7060" : "#c9b48a", 0.9);
    t += `<rect x="-8" y="-28.6" width="16" height="15" rx="1.6" fill="${S.sky}" stroke="${O}" stroke-width="1"/>`;
    t += fl("M-8 -16.2Q0 -19 8 -16.2V-15.2Q8 -13.6 6.4 -13.6H-6.4Q-8 -13.6 -8 -15.2Z", n ? "#5a7a5a" : "#b7d68f") + g(0, -20, 0.95, cropPic(S.crop, n));
    t += `<rect x="-11" y="-10.6" width="22" height="5.6" fill="${S.band}" stroke="${O}" stroke-width="0.9"/>` + ln("M-7 -7.8H5", n ? "#c8bea8" : "#fdf3dc", 1) + ln("M-6 -3H3", n ? "#6a6050" : "#a8936a", 0.8);
    t += shp("M11 -6L6.4 -1.2L11 -1Z", n ? "#8a806a" : "#e2cfa6", 0.9);
    return g(x, y, k, `<g transform="rotate(${rot})">${t}</g>`);
  }
  H.add("seed-crate", {
    variants: 1, line: 1.4,
    pal: {
      day: { wood: "#c48e58", woodD: "#a8743f", seam: "#8a5a3a", nail: "#5c3a2a", label: "#efe3c8", print: "#a8936a", shadow: "#5a3e2a" },
      night: { wood: "#7a5a44", woodD: "#644836", seam: "#4e3a2c", nail: "#2c211c", label: "#a89c84", print: "#6a6050", shadow: "#0f1c22" },
    },
    about: "a plank crate of seed packets standing up (carrot, sunflower, radish, pea): crimped tops, little picture windows of each crop, name bands, a dog-eared corner, a paper label on the crate",
    source: "the Carrot Patch daytime polish mock-ups (2026-12-31); the seed packets are carrot-patch/js/garden.js seedPacket()",
    draw(v, k) {
      const c = k.c, S = k.night ? SEEDS_N : SEEDS, n = k.night;
      let t = `<ellipse cx="0" cy="1" rx="34" ry="3.4" fill="${c.shadow}" opacity=".2"/>`;
      t += packet(-18, -12, 0.62, S[0], -8, n) + packet(-4, -14, 0.62, S[3], 2, n) + packet(10, -12, 0.62, S[2], 8, n) + packet(22, -10, 0.6, S[1], 14, n);
      t += shp("M-30 -18H30V0H-30Z", c.wood, 1.8) + fl("M16 -17H29V-1H16Z", c.woodD);
      t += ln("M-29 -9H29", c.seam, 1.2) + ln("M-22 -17V-1M22 -17V-1", c.seam, 1);
      [[-26, -14], [26, -14], [-26, -4], [26, -4]].forEach(([a, b]) => { t += `<circle cx="${a}" cy="${b}" r="0.8" fill="${c.nail}"/>`; });
      t += shp("M-10 -15h20v4h-20Z", c.label, 0.9) + ln("M-7 -13h12", c.print, 0.8);
      return fit(-1, 0.56, 1.05, t);
    },
  });
})();
