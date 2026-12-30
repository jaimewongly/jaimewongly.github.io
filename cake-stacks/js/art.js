// Cake Stacks art: every picture in the game is drawn here, so a new theme drops in by replacing
// this one file (and the colour variables at the top of css/style.css).
// Glow-up (2026-12-25, Mr. Picky): a bakery counter, lovingly drawn cakes.
window.ART = (() => {
  "use strict";
  const NAME = "Cake Stacks";                     // the game's display name, used everywhere
  const TAG = "a cake-stacking logic puzzle";
  const O = "#7a4e32";
  // one frosting colour per cake height, so heights read by colour as well as size
  const FROST = ["", "#ffd6e0", "#ffe7a8", "#c9ecd2", "#cfe3ff", "#e5d4ff", "#ffd2b0", "#f6c9e8"];
  const SPONGE = "#f9e3c4";

  // A cake `h` tiers tall out of `n`, standing on a plate, in a 40 x 40 box (glow-up: the same tier sizes as ever, now
  // with a crumbly sponge, a line of cream filling between the tiers, frosting that drips over each tier's edge,
  // sprinkles on top and a glossy cherry with its stem, on a little cake plate with a lace edge).
  const f2 = v => (+v).toFixed(2);
  const SPR = ["#f58aa6", "#7fcfb7", "#8fb6ee", "#f6c75a", "#c3a6ee"];
  function cake(h, n) {
    const plateY = 35, top = 6, room = plateY - top, th = room / n;   // every tier is the same height
    // the plate: a paper doily with a scalloped lace edge peeking out under a cream plate
    let d = `M2.6 ${plateY + 1}`;
    for (let k = 1; k <= 9; k++) { const a = Math.PI * k / 9, x = 20 - Math.cos(a) * 17.4, y = plateY + 1 + Math.sin(a) * 3.2; d += ` A2.1 1.5 0 0 0 ${f2(x)} ${f2(y)}`; }
    let s = `<path d="${d} Z" fill="#fff6ea" stroke="#d9b9a0" stroke-width=".8"/>`;
    s += `<ellipse cx="20" cy="${plateY + 0.6}" rx="15.2" ry="2.3" fill="#fffaf3" stroke="${O}" stroke-width="1.4"/>`;
    for (let t = 0; t < h; t++) {
      const w = 28 - t * (16 / Math.max(1, n - 1)) * 0.9;            // each tier a little narrower
      const y = plateY - (t + 1) * th, x = 20 - w / 2, r = Math.min(2.4, th / 3);
      s += `<rect x="${f2(x)}" y="${f2(y)}" width="${f2(w)}" height="${f2(th)}" rx="${f2(r)}" fill="${SPONGE}"/>`;
      // the sponge's crumb: a few soft darker crumbs and a baked shade along its bottom
      s += `<rect x="${f2(x + 0.6)}" y="${f2(y + th * 0.74)}" width="${f2(w - 1.2)}" height="${f2(th * 0.24)}" rx="${f2(Math.min(1.6, th * 0.12))}" fill="#efcc9f"/>`;
      if (th > 3.2) for (let k = 0; k < Math.max(2, Math.round(w / 6)); k++) { const cx = x + w * (0.14 + 0.72 * ((k * 0.618 + t * 0.37) % 1)), cy = y + th * (0.55 + 0.18 * ((k * 0.41 + t * 0.29) % 1));
        s += `<ellipse cx="${f2(cx)}" cy="${f2(cy)}" rx="${f2(Math.max(0.35, th * 0.06))}" ry="${f2(Math.max(0.25, th * 0.04))}" fill="#e3b47e"/>`; }
      // the cream filling under this tier (between it and the one below)
      if (t > 0) s += `<rect x="${f2(x - 0.3)}" y="${f2(y + th - Math.max(0.9, th * 0.14))}" width="${f2(w + 0.6)}" height="${f2(Math.max(1.1, th * 0.17))}" rx="${f2(Math.max(0.5, th * 0.08))}" fill="#fffaf3" stroke="${O}" stroke-width=".7"/>`;
      // the frosting: a band along the top with drips running down over the edge
      const fh = Math.max(1.3, th * 0.3), m = Math.max(3, Math.round(w / 4.6)), d = (w - 1.2) / m;
      let p = `M${f2(x + 0.6)} ${f2(y + r * 0.6)} Q${f2(x + 0.6)} ${f2(y + 0.6)} ${f2(x + r)} ${f2(y + 0.6)} H${f2(x + w - r)} Q${f2(x + w - 0.6)} ${f2(y + 0.6)} ${f2(x + w - 0.6)} ${f2(y + r * 0.6)} V${f2(y + fh)}`;
      for (let k = m - 1; k >= 0; k--) { const L = [0.55, 0.1, 0.85, 0.25, 0.65][(k + t * 2) % 5] * th * 0.26 + Math.min(d * 0.5, th * 0.1), xa = x + 0.6 + (k + 1) * d, xb = x + 0.6 + k * d;
        p += ` L${f2(xa)} ${f2(y + fh)} Q${f2(xa)} ${f2(y + fh + L)} ${f2((xa + xb) / 2)} ${f2(y + fh + L)} Q${f2(xb)} ${f2(y + fh + L)} ${f2(xb)} ${f2(y + fh)}`; }
      p += " Z";
      s += `<path d="${p}" fill="${FROST[h]}"/>`;
      s += `<rect x="${f2(x + w * 0.16)}" y="${f2(y + 1.2)}" width="${f2(w * 0.3)}" height="${f2(Math.max(0.5, fh * 0.22))}" rx=".4" fill="#fffaf3" opacity=".7"/>`;   // a shine on the frosting
      s += `<rect x="${f2(x)}" y="${f2(y)}" width="${f2(w)}" height="${f2(th)}" rx="${f2(r)}" fill="none" stroke="${O}" stroke-width="1.4" stroke-linejoin="round"/>`;
      if (t === h - 1) for (let k = 0; k < Math.max(3, Math.round(w / 3.2)); k++) {   // sprinkles on the top tier
        const sx = x + w * (0.12 + 0.76 * ((k * 0.618 + 0.2) % 1)), sy = y + Math.min(fh * 0.55, 1.2 + (k % 2) * 0.8), a = (k * 47) % 180 - 90;
        s += `<rect x="${f2(sx - 0.9)}" y="${f2(sy - 0.3)}" width="1.8" height=".62" rx=".31" fill="${SPR[k % SPR.length]}" transform="rotate(${a} ${f2(sx)} ${f2(sy)})"/>`; }
    }
    // a glossy cherry on the very top, with its stem
    const ty = plateY - h * th;
    s += `<path d="M20 ${f2(ty - 3.6)} q.8 -2.6 3 -3.4" fill="none" stroke="#6a9a4e" stroke-width="1" stroke-linecap="round"/>`;
    s += `<circle cx="20" cy="${f2(ty - 2.2)}" r="2.5" fill="#ff7088" stroke="${O}" stroke-width="1.2"/><ellipse cx="19.1" cy="${f2(ty - 3)}" rx=".8" ry=".55" fill="#fffaf3" opacity=".85"/>`;
    return `<svg class="pc" viewBox="0 0 40 40" aria-hidden="true">${s}</svg>`;
  }

  // The house mascot for the header: a small smiling cake.
  function mascot() {
    return `<svg viewBox="0 0 40 40" aria-hidden="true"><g class="m-cake">
      <ellipse cx="20" cy="35.4" rx="15" ry="2.6" fill="#fffaf3" stroke="${O}" stroke-width="1.8"/>
      <rect x="7" y="20" width="26" height="15" rx="3" fill="${SPONGE}" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M7.8 21.6c0-.9.6-1.6 1.6-1.6h21.2c1 0 1.6.7 1.6 1.6v3.2c-1.4 1.6-2.8 1.6-4.2 0-1.4 1.6-2.8 1.6-4.2 0-1.4 1.6-2.8 1.6-4.2 0-1.4 1.6-2.8 1.6-4.2 0-1.4 1.6-2.8 1.6-4.2 0Z" fill="${FROST[1]}"/>
      <rect x="11" y="10" width="18" height="10" rx="2.6" fill="${SPONGE}" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>
      <rect x="11.8" y="10.8" width="16.4" height="3.6" rx="1.6" fill="${FROST[3]}"/>
      <circle cx="20" cy="7.4" r="2.8" fill="#ff8a9a" stroke="${O}" stroke-width="1.6"/>
      <circle cx="15.4" cy="28" r="1.3" fill="${O}"/><circle cx="24.6" cy="28" r="1.3" fill="${O}"/>
      <path d="M18.4 30.2q1.6 1.4 3.2 0" fill="none" stroke="${O}" stroke-width="1.3" stroke-linecap="round"/>
      <ellipse cx="12.6" cy="30.6" rx="1.8" ry="1.1" fill="#ffb0c0"/><ellipse cx="27.4" cy="30.6" rx="1.8" ry="1.1" fill="#ffb0c0"/>
    </g></svg>`;
  }

  // A customer's order tag on the tablecloth's border: the number of cakes they can see.
  // side (0 top, 1 right, 2 bottom, 3 left) is kept for callers; every tag looks the same.
  // mood: "" waiting, "happy" their line is right, "worried" their line is full but wrong.
  function clue(num, side, mood) {
    const fill = mood === "happy" ? "#c9ecd2" : mood === "worried" ? "#ffd6da" : "#fffaf3";
    return `<svg viewBox="0 0 40 40" aria-hidden="true">
      <rect x="6" y="6" width="28" height="28" rx="8" fill="${fill}" stroke="${O}" stroke-width="2.2"/>
      <text x="20" y="21" text-anchor="middle" dominant-baseline="central" font-family="Fredoka, Trebuchet MS, sans-serif" font-weight="600" font-size="19" fill="${O}">${num}</text>
    </svg>`;
  }

  // the little drawings in How to play: a row seen from the left
  function ruleRow(heights, n) { return heights.map(h => `<span class="mini">${cake(h, n)}</span>`).join(""); }

  // ---------- glow-up 6 (2026-12-29): the bakery round the counter ----------
  // The page is a bakery wall: a flat apricot wall with a sparse print of treats, wall shelves of cakes and china
  // (house props, js props.js) in open wall, a sage wainscot with arched panels under a cream chair rail, and, where
  // there's room, honey floorboards with plants standing on them. game.js drawRoom lays it out per screen.
  const ROOM = { wall: "#fcecd8", wain: "#cfe0c6", panel: "#c2d7b9", panelLine: "#a6c19c", rail: "#fff1dc", railDark: "#e8d0ad",
    floor: "#e7b57d", floorDark: "#c98f55", shelf: "#dda36a", shelfLip: "#c58a52" };
  const f1 = v => (+v).toFixed(1);
  let uid = 0;
  // the sprinkles jar: a glass jar of rainbow sprinkles with a strawberry lid, standing on (0,0) in a 40 box
  function jar() {
    const sp = [[-8, -21, 30, 0], [-2, -24, -40, 1], [5, -20, 60, 3], [-6, -14, -20, 2], [2, -16, 25, 4], [7, -12, -70, 3], [-9, -7, 80, 1], [-3, -8, 15, 0], [4, -6, -55, 4], [9, -18, 40, 2], [-1, -12, 70, 3], [8, -4, -25, 0], [-5, -27, 50, 4]];
    return `<g stroke="${O}" stroke-width="1.7" stroke-linejoin="round">
      <path d="M-9.5 -30 h19 v2.6 c3.2 2 4.6 4.2 4.6 7.6 v15.6 a4.2 4.2 0 0 1 -4.2 4.2 h-20.8 a4.2 4.2 0 0 1 -4.2 -4.2 v-15.6 c0 -3.4 1.4 -5.6 4.6 -7.6z" fill="#e6f1f2"/>
      <g stroke="none">${sp.map(([x, y, a, c]) => `<rect x="${x - 2.4}" y="${y - 0.9}" width="4.8" height="1.8" rx=".9" fill="${SPR[c]}" transform="rotate(${a} ${x} ${y})"/>`).join("")}</g>
      <path d="M-11.6 -22 c-.6 3.6 -.6 8.6 0 12.6" fill="none" stroke="#fffaf3" stroke-width="1.6" stroke-linecap="round"/>
      <rect x="-10.5" y="-37" width="21" height="7" rx="2.4" fill="#d9a066"/><path d="M-6 -33.5 h12" stroke="#b97f48" stroke-width="1.3" stroke-linecap="round"/>
    </g>`;
  }
  // one prop standing on (x, y): a house prop by name, or the jar
  function propAt(name, variant, x, y, size) {
    if (name === "jar") return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(size / 40)})">${jar()}</g>`;
    return window.HOUSE_PROPS ? HOUSE_PROPS.svg(name, { x, y, size, variant }) : "";
  }
  // a little picture for one of the counter's four corners (0 top left, 1 top right, 2 bottom left, 3 bottom right)
  const CORNERS = [["jar", 0], ["cupcake", 0], ["teacup", 2], ["cake-roll", 1]];
  function corner(c) {
    const [name, v] = CORNERS[c];
    if (name !== "jar" && !window.HOUSE_PROPS) return "";
    return `<svg viewBox="-21 -41 42 42" aria-hidden="true" overflow="visible">${propAt(name, v, 0, 0, 40)}</svg>`;
  }
  // a wall shelf, its top at (x, y), k = its scale (150k wide, its props 40k tall), holding `set`
  const SHELVES = [[["cake-stand", 0], ["teapot", 0], ["cupcake", 2]], [["cake-roll", 2], ["posy", 0], ["teacup", 1]], [["jar", 0], ["cake-slice", 6], ["cupcake", 1]]];
  function shelf(x, y, k, set) {
    const w = 150 * k, l = x - w / 2, sw = f1(Math.max(1.6, 2.2 * k));
    let g = "";
    for (const bx of [l + w * 0.2, l + w * 0.8]) g += `<path d="M${f1(bx - 5 * k)} ${f1(y + 8 * k)} h${f1(10 * k)} v${f1(2 * k)} q${f1(-1 * k)} ${f1(6 * k)} ${f1(-7 * k)} ${f1(7.5 * k)} h${f1(-3 * k)} z" fill="${ROOM.shelfLip}" stroke="${O}" stroke-width="${sw}" stroke-linejoin="round"/>`;
    const props = SHELVES[set % SHELVES.length];
    props.forEach(([n, v], i) => { g += propAt(n, v, x + (i - 1) * 46 * k, y + 0.6 * k, 40 * k); });
    g += `<rect x="${f1(l)}" y="${f1(y)}" width="${f1(w)}" height="${f1(8 * k)}" rx="${f1(2.4 * k)}" fill="${ROOM.shelf}" stroke="${O}" stroke-width="${sw}"/>`;
    g += `<path d="M${f1(l + 3 * k)} ${f1(y + 2.8 * k)} H${f1(l + w - 3 * k)}" stroke="#eabd88" stroke-width="${f1(1.6 * k)}" stroke-linecap="round"/>`;
    return g;
  }
  // the print on the wall: a cupcake, a slice, a cookie and a sprinkle or two, far apart in soft lines
  const PRINT = `<g fill="none" stroke="#e3be98" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">
    <g transform="translate(20 22) rotate(-10)"><path d="M4 15 h18 l-2.5 10 h-13z" fill="#f3dcc0"/><path d="M8.5 15 l1 10 M13 15 v10 M17.5 15 l-1 10"/><path d="M2.5 15.5 c-1.5 -3 1 -5 3.5 -4.5 c0 -3.5 3 -5 5 -4 c1.5 -2.5 5.5 -2 6.5 .5 c3 -.5 5 2 4.5 4.5 c2.5 .5 2.5 3.5 .5 3.5 z" fill="#fdf0e0"/><circle cx="13.5" cy="3.6" r="2.6" fill="#eeb8a0"/></g>
    <g transform="translate(104 86) rotate(8)"><path d="M2 19 L27 23 L25 4 Z" fill="#f9e0bb"/><path d="M7 16.5 L26 19.6" stroke="#ecc79a" stroke-width="2.4"/><path d="M25 4 Q30.5 13.5 27 23" stroke="#dcab7a" stroke-width="3"/></g>
    <g transform="translate(112 18) rotate(14)"><circle cx="11" cy="11" r="10" fill="#f1d3a8"/><path d="M6 8 l1 1 M13 5 l1 1 M14 13 l1 1 M7 14 l1 1"/></g>
    <g transform="translate(30 104) rotate(-8)"><path d="M0 10 C0 2 22 2 22 10 C22 14 0 14 0 10Z" fill="#fbe2c6"/><path d="M2 10 h18 M4 6 q3 -3 6 0 q3 -3 6 0"/></g>
  </g>`;
  // The room behind the page, w x h. o: wainTop, floorTop (the floor is left off when it's past h), holes (boxes to keep
  // clear: [x, y, w, h]), top (where the wall starts, under the awning), shelves (how many, at most).
  function room(w, h, o = {}) {
    const R = ROOM, holes = o.holes || [], top = o.top || 44;
    const wt = Math.round(o.wainTop != null ? o.wainTop : h * 0.7), ft = Math.round(o.floorTop != null ? o.floorTop : h + 20);
    const pid = "csWall" + (++uid), period = 176, py = (((wt - 150) % period) + period) % period;   // the print's rows end above the rail
    let g = `<defs><pattern id="${pid}" width="${period}" height="${period}" y="${f1(py)}" patternUnits="userSpaceOnUse">${PRINT}</pattern></defs>`;
    g += `<rect width="${w}" height="${h}" fill="${R.wall}"/><rect y="${top}" width="${w}" height="${Math.max(0, wt - top - 8)}" fill="url(#${pid})"/>`;
    // the wainscot: arched panels under a cream chair rail
    g += `<rect x="-4" y="${wt}" width="${w + 8}" height="${Math.max(0, Math.min(h, ft) - wt + 4)}" fill="${R.wain}"/>`;
    const ph = Math.min(ft, h) - wt - 26, pw = 76, np = Math.max(1, Math.round(w / pw)), step = w / np;
    if (ph >= 22) for (let i = 0; i < np; i++) {
      const x = i * step + 9, ww = step - 18, y = wt + 15, r = Math.min(ww / 2, ph * 0.5, 24);
      g += `<path d="M${f1(x)} ${f1(y + ph)} V${f1(y + r)} a${f1(r)} ${f1(r)} 0 0 1 ${f1(r)} ${f1(-r)} H${f1(x + ww - r)} a${f1(r)} ${f1(r)} 0 0 1 ${f1(r)} ${f1(r)} V${f1(y + ph)} Z" fill="${R.panel}" stroke="${R.panelLine}" stroke-width="2"/>`;
    }
    g += `<rect x="-4" y="${wt - 3}" width="${w + 8}" height="9" rx="3" fill="${R.rail}" stroke="${O}" stroke-width="2.4"/><path d="M0 ${wt + 3.4} H${w}" stroke="${R.railDark}" stroke-width="1.6"/>`;
    // the floor: a skirting board, then long honey boards with staggered joints
    if (ft < h) {
      g += `<rect x="-4" y="${ft - 10}" width="${w + 8}" height="12" fill="${R.rail}" stroke="${O}" stroke-width="2.4"/>`;
      g += `<rect x="-4" y="${ft + 2}" width="${w + 8}" height="${h - ft + 4}" fill="${R.floor}" stroke="${O}" stroke-width="2.4"/>`;
      const fh = h - ft - 2, rows = Math.max(1, Math.min(7, Math.round(fh / 15))), rh = fh / rows;
      for (let r = 0; r < rows; r++) {
        const y = ft + 2 + r * rh;
        if (r) g += `<path d="M0 ${f1(y)} H${w}" stroke="${R.floorDark}" stroke-width="1.6"/>`;
        for (let x = [60, 170, 115, 225][r % 4]; x < w; x += 220) g += `<path d="M${x} ${f1(y)} V${f1(y + rh)}" stroke="${R.floorDark}" stroke-width="1.6"/>`;
      }
    }
    const gap = (x, y, bw, bh) => Math.min(x, w - x - bw, y - top, ...holes.map(([hx, hy, hw, hh]) => Math.max(hx - (x + bw), x - (hx + hw), hy - (y + bh), y - (hy + hh))));
    g += `<g class="decor">`;
    // plants on the floor, in the side column (sideways iPads) or at the ends of the room
    if (ft < h && h - ft >= 40) {
      const k = Math.min(1.5, Math.max(0.9, (h - ft) / 50)), by = Math.min(h - 8, ft + (h - ft) * 0.62);
      const plants = [["fern-pot", 0, Math.max(40 * k, w * 0.1)], ["sword-fern", 1, w - Math.max(40 * k, w * 0.1)]];
      for (const [n, v, x] of plants) { const s = 64 * k; if (gap(x - s / 2, by - s, s, s) >= 4) g += propAt(n, v, x, by, s); }
    }
    // wall shelves, in the roomiest open wall above the rail: at least 6px clear of every control and of each other
    const placed = [];
    for (let n = 0; n < (o.shelves == null ? 2 : o.shelves); n++) {
      let best = null;
      for (const k of [1.3, 1.15, 1, 0.9, 0.85, 0.8, 0.75]) {
        const bw = 150 * k, up = 42 * k, down = 18 * k;
        for (let y = top + up + 4; y + down < wt - 8; y += 2) for (let x = bw / 2 + 6; x + bw / 2 + 6 <= w; x += 8) {
          let c = gap(x - bw / 2, y - up, bw, up + down);
          for (const [px, py2, pw2, ph2] of placed) c = Math.min(c, Math.max(px - (x + bw / 2), x - bw / 2 - (px + pw2), py2 - (y + down), y - up - (py2 + ph2)) - 30);
          if (c < 6) continue;
          const score = k * 40 + Math.min(c, 30) - Math.abs(x - w / 2) * 0.02;
          if (!best || score > best.score) best = { x, y, k, score, box: [x - bw / 2, y - up, bw, up + down] };
        }
        if (best) break;
      }
      if (!best) break;
      placed.push(best.box);
      g += shelf(best.x, best.y, best.k, n + (o.set || 0));
    }
    return g + `</g>`;
  }

  return { NAME, TAG, FROST, cake, mascot, clue, ruleRow, corner, jar, room, ROOM };
})();
