// Comfy Clues: all the art in one place.
// The look is a reading nook: the tea shop's ivory wall, a puzzle book with a ribbon, a real-looking shelf
// of books with a steaming coffee, a plate of Cookie Box cookies and a few books from the other games.
// house style: flat fills, one outline colour #7a4e32, dot eyes, flat pink cheeks, no gradients.
// ART.host(pose): Leelee the panda (js/leelee.js), at her Dim Sums size. idle and think: holds her pencil; tada: waves,
//   pencil in her other paw. Never dim sum.
// ART.pageHost(): Leelee as she stands on the corner of the book page in play (idle, pencil in her paw)
// ART.ribbon(): the book's red ribbon bookmark (stretches to its box; the outline keeps its width)
// ART.wall(w, h): the tea shop wall's small scattered diamonds (the ivory itself is the page colour)
// ART.badge(): Leelee's head and shoulders, for the small round spot in the floating hint bubble
// ART.tile(letter, size): a small letter tile, used in the win burst
// ART.ornament(): the title plate's one small ornament, an open book
// ART.shelf(width, opt): the bookshelf along the bottom of the page, drawn to fit the width;
//   opt.leelee: she sits on the shelf at the left (wide screens only, so she never crowds the board)
(function () {
  "use strict";
  const OL = "#7a4e32";
  const NAME = "Comfy Clues";                 // the display name lives here: one constant
  const TAG = "cozy everyday crosswords";

  // ---------- Leelee ----------
  // the view box Dim Sums uses for her (how-to and win art), so she keeps her true cast size
  const VB = "0 20 210 230";
  const HOLD = { idle: "pencil", think: "pencil", tada: "pencil" };  // the pencil in every pose, no book (Jaime)
  function host(pose) {
    pose = HOLD[pose] ? pose : "idle";
    return window.LEELEE.svg("a", pose === "tada" ? "tada" : "idle",
      { vb: VB, hold: HOLD[pose], mood: pose === "tada" ? "happy" : "idle", attrs: `class="host host-${pose}"` });
  }
  const pageHost = () => window.LEELEE.svg("a", "idle", { vb: VB, hold: "pencil", attrs: 'class="host host-page"' });
  const ribbon = () => `<svg viewBox="0 0 10 30" preserveAspectRatio="none" aria-hidden="true"><path d="M1 1 H9 V29 L5 24 L1 29 Z" fill="#ef7f6b" stroke="${OL}" stroke-width="2" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>`;
  // the hint bubble's round portrait: her whole head, ears and bow, nothing cut off
  const badge = () => window.LEELEE.svg("a", "idle", { vb: "0 6 200 200", hold: "none", attrs: 'class="host host-badge"' });

  const tile = (ch, size) => `<svg viewBox="0 0 40 40" width="${size || 30}" height="${size || 30}" xmlns="http://www.w3.org/2000/svg">
    <rect x="3" y="3" width="34" height="34" rx="7" fill="#fffaf0" stroke="${OL}" stroke-width="2.5"/>
    <text x="20" y="28" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="600" font-size="21" fill="${OL}">${ch}</text></svg>`;

  // the title plate's ornament: a small open book with a coral ribbon
  const ornament = () => `<svg viewBox="0 0 40 40" aria-hidden="true"><g transform="rotate(-12 20 20)">
    <path d="M6 12 Q13 9 20 13 Q27 9 34 12 V30 Q27 27 20 31 Q13 27 6 30 Z" fill="#fffaf0" stroke="${OL}" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M20 13 V31" stroke="${OL}" stroke-width="2.2"/>
    <path d="M9 17 Q13 15.5 17 17 M9 21 Q13 19.5 17 21 M23 17 Q27 15.5 31 17 M23 21 Q27 19.5 31 21" stroke="#c9a98a" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    <path d="M28 9 V18 L30.5 16 L33 18 V10" fill="#e0715c" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/></g></svg>`;

  // ---------- the wall ----------
  // The tea shop's wall (SHOP_WALL in Spot of Tea): flat ivory with small diamonds #ecd9ac, each 7 x 7, no outline,
  // about one per 60 x 60 area, each nudged its own way so they never sit in a row or a grid.
  function wall(w, h) {
    const R = rng(20261225); let d = "";
    for (let y = 0; y < h; y += 60) for (let x = 0; x < w; x += 60) {
      const dx = 9 + R() * 42, dy = 9 + R() * 42;
      if (R() < 0.14) continue;
      d += `M${(x + dx).toFixed(1)},${(y + dy - 3.5).toFixed(1)} l3.5,3.5 l-3.5,3.5 l-3.5,-3.5 Z`;
    }
    return `<svg class="wall" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="${d}" fill="#ecd9ac"/></svg>`;
  }

  // ---------- the bookshelf ----------
  // A real shelf, not a fence: books of mixed heights and widths, colours picked at random (never one of
  // the last three again), the odd book leaning, small flat stacks, gaps, bookends and one little plant.
  const BOOKS = ["#3f7f7b", "#f2c66d", "#e0715c", "#8fb9a8", "#c9a98a", "#fbf3e2", "#4f6d8f", "#c9774f",
    "#b8dccf", "#a7b06a", "#f6dc8e", "#2f5f5c", "#d9b48c", "#e9a46a"];
  const LIGHT = ["#fbf3e2", "#f6dc8e", "#f2c66d", "#b8dccf", "#d9b48c", "#c9a98a", "#8fb9a8"];
  const SHELF_H = 86, BASE = 72;      // the plank's top edge sits at y = 72
  function rng(seed) {
    return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  // a steaming mug of coffee (the steam drifts up, css .steam) and a little plate of cookies
  function treats(x) {
    // each cookie sits on the plate: its lowest edge (in Cookie Box's 120 box) rests on the plate's top
    const LOW = { vanilla: 44.7, sprinkle: 45.7, dipped: 41.7 }, PLATE = BASE - 4;
    const ck = (k, cx, size, rot) => { const cy = PLATE + 0.5 - LOW[k] * size / 120;
      return `<svg x="${(cx - size / 2).toFixed(1)}" y="${(cy - size / 2).toFixed(1)}" width="${size}" height="${size}" viewBox="-60 -60 120 120" overflow="visible"><g transform="rotate(${rot})">${window.COOKIES[k]}</g></svg>`; };
    const m = x, p = x + 40;
    const MUG = `M${m} ${BASE - 26} H${m + 28} V${BASE - 6} a6 6 0 0 1 -6 6 H${m + 6} a6 6 0 0 1 -6 -6 Z`;
    return `<g class="treats">` +
      `<g class="steam" fill="none" stroke="#fffaf0" stroke-width="3" stroke-linecap="round"><path d="M${m + 10} ${BASE - 30} q-4 -6 0 -11 q4 -5 0 -10"/><path d="M${m + 18} ${BASE - 32} q-4 -6 0 -11 q4 -5 0 -10"/></g>` +
      `<path d="M${m + 26} ${BASE - 21} q10 0 10 7 q0 7 -10 7" fill="none" stroke="${OL}" stroke-width="7" stroke-linecap="round"/><path d="M${m + 26} ${BASE - 21} q10 0 10 7 q0 7 -10 7" fill="none" stroke="#3f7f7b" stroke-width="3" stroke-linecap="round"/>` +
      // the mug: fill, then its mustard band (inside the walls), then the outline on top, so the band never crosses it
      `<path d="${MUG}" fill="#3f7f7b"/><rect x="${m + 1}" y="${BASE - 18}" width="26" height="5" fill="#f2c66d"/>` +
      `<path d="${MUG}" fill="none" stroke="${OL}" stroke-width="2.4" stroke-linejoin="round"/>` +
      `<ellipse cx="${m + 14}" cy="${BASE - 26}" rx="14" ry="3.2" fill="#8a5a3c" stroke="${OL}" stroke-width="2.2"/>` +
      ck("vanilla", p + 15, 29, -8) + ck("sprinkle", p + 40, 30, 7) + ck("dipped", p + 27, 26, -3) +
      `<path d="M${p - 2} ${PLATE} H${p + 56} Q${p + 54} ${BASE} ${p + 49} ${BASE} H${p + 5} Q${p} ${BASE} ${p - 2} ${PLATE} Z" fill="#fffaf0" stroke="${OL}" stroke-width="2.2" stroke-linejoin="round"/></g>`;
  }
  const TREATS_W = 106, LEE_W = 100, NAMES_W = 96;
  // three books from the other games, lying flat so their names can be read
  function names(x) {
    const B = [["Teatime Sums", 84, "#e0715c", "#fffaf0"], ["Pixel Pals", 74, "#f2c66d", OL], ["Lofty", 62, "#4f6d8f", "#fffaf0"]];
    let y = BASE, s = "";
    B.forEach(([name, w, c, ink], i) => {
      const bx = x + (84 - w) / 2 + [0, 3, -2][i];
      s += `<rect x="${bx}" y="${y - 14}" width="${w}" height="14" rx="2.5" fill="${c}" stroke="${OL}" stroke-width="2"/>` +
        `<text x="${bx + w / 2}" y="${y - 3.6}" text-anchor="middle" font-family="Fredoka, Nunito, sans-serif" font-weight="600" font-size="9.5" fill="${ink}">${name}</text>`;
      y -= 14;
    });
    return `<g class="names">${s}</g>`;
  }

  function shelf(width, opt) {
    opt = opt || {};
    // reserved spots: the treats a little right of centre (on phones, right where the picker list ends), Leelee at the left
    const spots = [[Math.round(width * 0.56 - TREATS_W / 2), TREATS_W, "treats"]];
    if (width >= 300) spots.unshift([Math.round(Math.max(width * 0.06, opt.leelee ? 18 + LEE_W + 10 : 0)), NAMES_W, "names"]);
    if (opt.leelee) spots.unshift([18, LEE_W, "leelee"]);
    const extra = [];
    const R = rng(20261221), pick = (a) => a[Math.floor(R() * a.length)], rand = (a, b) => a + R() * (b - a);
    const recent = [];
    const colour = () => { let c; do c = pick(BOOKS); while (recent.includes(c)); recent.push(c); if (recent.length > 3) recent.shift(); return c; };
    const out = [];
    const deco = (x, y, w, h, c) => {           // spine details: bands, or a little label, or nothing
      const m = LIGHT.includes(c) ? "#a8643f" : "#fbf3e2", r = R();
      if (r < 0.3) return `<rect x="${x}" y="${y + 5}" width="${w}" height="3" fill="${m}"/><rect x="${x}" y="${y + h - 9}" width="${w}" height="3" fill="${m}"/>`;
      if (r < 0.52 && w > 13) return `<rect x="${x + 3}" y="${(y + h * 0.28).toFixed(1)}" width="${w - 6}" height="${Math.min(12, h * 0.22).toFixed(1)}" rx="1.5" fill="${m}"/>`;
      if (r < 0.68) return `<rect x="${x}" y="${y + 7}" width="${w}" height="5" fill="${m}"/>`;
      return "";
    };
    // spine bands and labels sit inside the book: fill, details, then the outline drawn again on top
    const book = (x, w, h, c) => { const r = `x="${x.toFixed(1)}" y="${BASE - h}" width="${w}" height="${h}" rx="2"`;
      return `<rect ${r} fill="${c}"/>` + deco(+x.toFixed(1), BASE - h, w, h, c) + `<rect ${r} fill="none" stroke="${OL}" stroke-width="2"/>`; };
    let x = rand(-6, 6), last = "start", planted = false;
    // the next reserved spot: books stop short of it, the spot is drawn, and the books carry on after it
    const nextSpot = () => spots.length ? spots[0] : null;
    const takeSpot = () => {
      const [sx, sw, kind] = spots.shift();
      if (kind === "treats") extra.push(treats(sx + 6));
      else if (kind === "names") extra.push(names(sx + 6));
      else extra.push(`<svg x="${sx + 6}" y="${BASE - 92}" width="88" height="96" viewBox="0 20 210 230" overflow="visible">${window.LEELEE.svg("a", "idle", { vb: "0 20 210 230", hold: "pencil" }).replace(/^<svg[^>]*>|<\/svg>$/g, "")}</svg>`);
      x = sx + sw; last = "gap";
    };
    while (x < width + 10) {
      // a run of upright books
      const n = 3 + Math.floor(R() * 7);
      for (let i = 0; i < n && x < width + 10; i++) {
        const tall = R() < 0.22, w = Math.round(tall ? rand(14, 22) : rand(8, 19)), h = Math.round(tall ? rand(54, 64) : rand(32, 54));
        const sp = nextSpot();
        if (sp && x + w > sp[0]) { takeSpot(); break; }
        out.push(book(x, w, h, colour()));
        x += w;
      }
      const sp = nextSpot();
      if (sp && x + 50 > sp[0]) { takeSpot(); continue; }
      // then something that breaks the rhythm (never the same thing twice running; one plant at most)
      let k; do k = pick(["lean", "lean", "stack", "stack", "gap", "bookend", "plant"]); while (k === last || (k === "plant" && planted));
      last = k;
      if (k === "lean") {
        // leaning left against the last book: it rests on its bottom-left corner
        const w = Math.round(rand(10, 16)), h = Math.round(rand(40, 54)), a = rand(10, 18), rad = a * Math.PI / 180;
        const px = x + h * Math.sin(rad);
        out.push(`<g transform="rotate(${(-a).toFixed(1)} ${px.toFixed(1)} ${BASE})">${book(px, w, h, colour())}</g>`);
        x = px + w * Math.cos(rad) + rand(10, 26);
      } else if (k === "stack") {
        x += rand(4, 10);
        let y = BASE; const cnt = 2 + Math.floor(R() * 3), base = Math.round(rand(34, 46));
        for (let j = 0; j < cnt; j++) {
          const bw = base - Math.round(rand(0, 8)), th = Math.round(rand(6, 10)), off = Math.round(rand(-3, 3));
          out.push(`<rect x="${(x + off + (base - bw) / 2).toFixed(1)}" y="${y - th}" width="${bw}" height="${th}" rx="2" fill="${colour()}" stroke="${OL}" stroke-width="2"/>`);
          y -= th;
        }
        x += base + rand(4, 10);
      } else if (k === "gap") {
        x += rand(14, 30);
      } else if (k === "bookend") {
        const c = pick(["#3f7f7b", "#f2c66d", "#c9774f"]);
        out.push(`<path d="M${(x + 1).toFixed(1)} ${BASE} V${BASE - 30} a7 7 0 0 1 14 0 V${BASE} Z" fill="${c}" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>`);
        x += 16;
      } else {
        planted = true; x = Math.round(x + rand(8, 14));
        const p = (dx) => x + dx, b = (dy) => BASE - dy;
        out.push(`<path d="M${p(14)} ${b(18)} Q${p(4)} ${b(26)} ${p(2)} ${b(36)} Q${p(12)} ${b(32)} ${p(14)} ${b(18)} Z M${p(14)} ${b(18)} Q${p(22)} ${b(30)} ${p(28)} ${b(38)} Q${p(30)} ${b(26)} ${p(14)} ${b(18)} Z M${p(14)} ${b(18)} Q${p(13)} ${b(32)} ${p(16)} ${b(44)} Q${p(21)} ${b(32)} ${p(14)} ${b(18)} Z" fill="#8fcf6e" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/>
          <path d="M${p(4)} ${b(18)} H${p(24)} L${p(21)} ${BASE} H${p(7)} Z" fill="#e39a6a" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>`);
        x += 30;
      }
    }
    const plank = `<rect x="-4" y="${BASE}" width="${width + 8}" height="11" fill="#c99560" stroke="${OL}" stroke-width="2.5"/><rect x="-4" y="${BASE + 12}" width="${width + 8}" height="${SHELF_H - BASE - 12}" fill="#a97a4c"/>`;
    return `<svg class="shelf" viewBox="0 0 ${width} ${SHELF_H}" width="${width}" height="${SHELF_H}" overflow="visible" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${out.join("")}${extra.join("")}${plank}</svg>`;
  }

  // the win card: a little filled-in crossword, COZY across and YES down (friends stay off the win cards: Jaime, 2026-12-27)
  const winArt = () => {
    const sq = (c, r, ch) => `<g transform="translate(${c * 34} ${r * 34})"><rect x="2" y="2" width="32" height="32" rx="6" fill="#fffaf0" stroke="${OL}" stroke-width="2.5"/>` +
      `<text x="18" y="26.5" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="600" font-size="20" fill="${OL}">${ch}</text></g>`;
    return `<svg viewBox="-2 -2 142 108" aria-hidden="true"><g transform="rotate(-4 70 52)">` +
      [..."COZY"].map((ch, i) => sq(i, 0, ch)).join("") + sq(3, 1, "E") + sq(3, 2, "S") + `</g></svg>`;
  };

  // ---------- the reading nook (G2 glow-up, 2026-12-31) ----------
  // The menu's top card opens onto Leelee's reading corner: a bookshelf wall over a panelled dado, the reading chair
  // with a lamp beside it, a braided rug on clear floor, and a side table with a cup of tea and a book. Drawn in a 340 x 150 box
  // (the floor line at y = 132); Leelee herself is the page's #helloHost, placed over it by the CSS.
  // nookWall(): the wall and floor alone, drawn far wider than the box so a wide card shows more room, not a stretch.
  // Props come from the house library (house/js/props.js + props-more.js).
  const FLOOR = 132;
  function nookWall() {
    let s = `<rect x="-700" y="-50" width="1740" height="${FLOOR + 50}" fill="#f3e2c2"/>`;
    // the wallpaper: small scattered sprigs (never in rows), then the dado panels and its rail
    const R = rng(31); let d = "";
    for (let y = 8; y < 92; y += 26) for (let x = -690; x < 1030; x += 30) { const dx = R() * 18, dy = R() * 12; d += `M${(x + dx).toFixed(1)} ${(y + dy).toFixed(1)}l2.6 -4l2.6 4l-2.6 4Z`; }
    s += `<path d="${d}" fill="#e8d2a8"/>`;
    s += `<rect x="-700" y="96" width="1740" height="${FLOOR - 96}" fill="#e6c79a"/>`;
    for (let x = -690; x < 1030; x += 46) s += `<rect x="${x + 5}" y="103" width="36" height="${FLOOR - 110}" rx="3" fill="#dcb987" stroke="#c9a06e" stroke-width="1.5"/>`;
    s += `<rect x="-700" y="92" width="1740" height="6" fill="#d6a874" stroke="${OL}" stroke-width="1.8"/><path d="M-700 94H1040" stroke="#ecc79a" stroke-width="1.4"/>`;
    // the floor boards
    s += `<rect x="-700" y="${FLOOR}" width="1740" height="40" fill="#c89462" stroke="${OL}" stroke-width="2"/>`;
    s += `<path d="M-700 ${FLOOR + 9}H1040" stroke="#b07f50" stroke-width="1.4"/>`;
    for (let x = -680; x < 1040; x += 58) s += `<path d="M${x} ${FLOOR + 1}V${FLOOR + 9}M${x + 29} ${FLOOR + 9}V${FLOOR + 20}" stroke="#b07f50" stroke-width="1.4"/>`;
    return `<svg class="nook-bg" viewBox="0 0 340 150" preserveAspectRatio="xMidYMax meet" overflow="visible" aria-hidden="true">${s}</svg>`;
  }
  function nook() {
    const P = window.HOUSE_PROPS; if (!P) return "";
    let s = "";
    const shadow = (x, rx) => `<ellipse cx="${x}" cy="${FLOOR + 2}" rx="${rx}" ry="3.2" fill="#a97a4c" opacity="0.55"/>`;
    // the bookcase against the wall, the lamp, the rug, then the chair
    s += shadow(48, 40) + P.svg("bookcase", { x: 48, y: FLOOR, size: 112 });
    s += P.svg("wall-clock", { x: 150, y: 46, size: 30 });
    s += P.svg("braid-rug", { x: 238, y: FLOOR + 12, size: 72 });   // on clear floor in front of Leelee, off the chair's legs
    s += shadow(110, 12) + P.svg("floor-lamp", { x: 110, y: FLOOR, size: 92, variant: 1 });
    s += shadow(160, 30) + P.svg("armchair", { x: 160, y: FLOOR, size: 84 });
    // the side table, a cup of tea and a book lying on it
    s += shadow(296, 22) + P.svg("side-table", { x: 296, y: FLOOR, size: 56 });
    s += P.svg("book-lying", { x: 290, y: FLOOR - 33, size: 30 });
    s += P.svg("teacup", { x: 304, y: FLOOR - 37, size: 22 });
    return `<svg class="nook-scene" viewBox="0 0 340 150" overflow="visible" aria-hidden="true">${s}</svg>`;
  }
  window.ART = { nook, nookWall, NAME, TAG, host, pageHost, ribbon, wall, badge, tile, ornament, shelf, winArt };
})();
