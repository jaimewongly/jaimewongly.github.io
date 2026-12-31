/* Snug Lunch: the setting round the box while you pack (2026-12-29). Each kind of lunch gets its own wall, its own
 * table and two or three small things standing on the table at the edges (a teapot by the bento, a bread basket by
 * the Italian lunch). The box and the foods stay the stars: the wall and table are soft and flat, and the table things
 * only go where nothing else is. They are never behind or under a button, the tray, the box, the words or the win
 * card; where there's no room they are left out.
 *   SETTING.show(pack)   while packing: that lunch's wall and table (call SETTING.place() once the box is sized)
 *   SETTING.hide()       back on the menu: the kitchen wall, no table
 *   SETTING.place()      lay the table out again for the screen as it is now (after the box is sized, on resize)
 *   SETTING.check()      after a move: if the tray grew into a table thing, lay out again
 * The table things are house props (house/js/props.js). Flat fills, the house outline, no gradients, no stripes or
 * gingham, never pure white. */
window.SETTING = (() => {
  "use strict";
  const O = "#7a4e32";
  let uidN = 0;
  const uid = (p) => "st" + p + (++uidN);
  const f1 = (n) => Math.round(n * 10) / 10;

  // ---------------- each lunch's setting ----------------
  // wall: the wall colour, motif: its sparse pattern (in mc, a soft tone of the wall), table: [top, deep, light],
  // tex: the table's texture, props: [prop, variant, size (1 = usual)] in the order they're laid out (the first gets the best spot)
  const SET = {
    bento:     { wall: "#f8ecda", mc: "#f1d5cc", motif: "sakura",   table: ["#e8c594", "#c99a64", "#f3dbb2"], tex: "planks",   props: [["teapot", 2], ["tea-bowl", 0]] },
    comfort:   { wall: "#e2f2ea", mc: "#cbe6d9", motif: "sparkle",  table: ["#f8e4ae", "#e4c584", "#fbedc4"], tex: "diner",   props: [["drink-glass", 3], ["squeeze-bottle", 0]], edge: "chrome" },
    fair:      { wall: "#fde7d2", mc: "#f6d2b2", motif: "pennant",  table: ["#e8c596", "#cba06a", "#f2d9b4"], tex: "grain",   props: [["balloon", 1], ["drink-glass", 1], ["balloon", 0]] },
    breakfast: { wall: "#e6f0f8", mc: "#d3e3f0", motif: "sun",      table: ["#f1ddb8", "#d9bb88", "#f8ebd2"], tex: "grain",   props: [["mug", 0], ["drink-glass", 0], ["posy", 1]] },
    picnic:    { wall: "#e2f1f6", mc: "#f1f8f8", motif: "cloud",    table: ["#bcdc98", "#9cc47a", "#cfe6b2"], tex: "grass",   props: [["tulips", 0, .85], ["drink-glass", 2]], edge: "hill" },
    kbbq:      { wall: "#f6ebd8", mc: "#ead9bc", motif: "diamond",  table: ["#e2c09a", "#c79c72", "#eed4b4"], tex: "grain",   props: [["onggi", 0], ["tea-bowl", 1]] },
    dimsum:    { wall: "#e7f0e2", mc: "#d6e4cf", motif: "plum",     table: ["#e6c69c", "#c9a072", "#f0d8b6"], tex: "grain",   props: [["steamer", 0], ["teapot", 1], ["tea-bowl", 2]] },
    taco:      { wall: "#fce6cc", mc: "#f4d2aa", motif: "star",     table: ["#efd2b0", "#d4ae86", "#f6e2c8"], tex: "painted",   props: [["cactus", 0], ["drink-glass", 2], ["salsa-bowl", 0]] },
    viet:      { wall: "#ddefe8", mc: "#c9e4d9", motif: "leaf",     table: ["#e8dcb6", "#cdb98a", "#f2e8cc"], tex: "bamboo",  props: [["herb-bowl", 0], ["drink-glass", 4]] },
    italian:   { wall: "#f6e6c6", mc: "#ecd29e", motif: "lemon",    table: ["#f4ead6", "#d6c29e", "#faf3e6"], tex: "linen",   props: [["bread-basket", 0], ["oil-bottle", 0]] },
    dessert:   { wall: "#fbf0d8", mc: "#f4d6dc", motif: "sprinkle", table: ["#f0dfc4", "#d6be98", "#f8ecda"], tex: "plain",   props: [["cake-stand", 0], ["teacup", 0], ["cupcake", 0]], under: "doily" },
  };

  // ---------------- the wall: a flat colour and a sparse soft motif ----------------
  function motif(kind, c) {
    const flower = (x, y, r) => [0, 72, 144, 216, 288].map((a) => { const t = (a - 90) * Math.PI / 180; return `<ellipse cx="${f1(x + Math.cos(t) * r)}" cy="${f1(y + Math.sin(t) * r)}" rx="${f1(r * .78)}" ry="${f1(r * .62)}" transform="rotate(${a} ${f1(x + Math.cos(t) * r)} ${f1(y + Math.sin(t) * r)})"/>`; }).join("");
    const spark = (x, y, r) => `<path d="M${x} ${y - r} Q${x + r * .2} ${y - r * .2} ${x + r} ${y} Q${x + r * .2} ${y + r * .2} ${x} ${y + r} Q${x - r * .2} ${y + r * .2} ${x - r} ${y} Q${x - r * .2} ${y - r * .2} ${x} ${y - r}Z"/>`;
    const at = [[22, 26], [92, 16], [60, 72], [128, 96], [18, 118], [96, 136]];
    switch (kind) {
      case "sakura": return { w: 150, h: 150, g: at.slice(0, 4).map(([x, y], i) => flower(x, y, i % 2 ? 3.4 : 4.4)).join("") + `<ellipse cx="18" cy="118" rx="3.6" ry="2.2" transform="rotate(30 18 118)"/><ellipse cx="96" cy="138" rx="3.6" ry="2.2" transform="rotate(-40 96 138)"/>` };
      case "sparkle": return { w: 140, h: 140, g: at.slice(0, 5).map(([x, y], i) => spark(x, y, i % 2 ? 4.5 : 6.5)).join("") };
      case "pennant": return { w: 140, h: 140, g: at.slice(0, 5).map(([x, y], i) => `<path d="M${x - 5} ${y - 4} H${x + 5} L${x} ${y + 6}Z" transform="rotate(${[-14, 10, -6, 16, -20][i]} ${x} ${y})" stroke="${c}" stroke-width="2" stroke-linejoin="round"/>`).join("") };
      case "sun": return { w: 150, h: 150, g: at.slice(0, 4).map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 2 ? 3 : 4}"/>` + [0, 60, 120, 180, 240, 300].map((a) => { const t = a * Math.PI / 180, r0 = (i % 2 ? 3 : 4) + 2.4, r2 = r0 + 2.6; return `<path d="M${f1(x + Math.cos(t) * r0)} ${f1(y + Math.sin(t) * r0)} L${f1(x + Math.cos(t) * r2)} ${f1(y + Math.sin(t) * r2)}" stroke="${c}" stroke-width="1.8" stroke-linecap="round"/>`; }).join("")).join("") };
      case "cloud": return { w: 260, h: 220, g: `<path transform="translate(70 70) scale(.9)" d="M-30 0Q-30 -14 -14 -13Q-6 -28 10 -20Q30 -20 30 0Z"/><path transform="translate(196 166) scale(.62)" d="M-30 0Q-30 -14 -14 -13Q-6 -28 10 -20Q30 -20 30 0Z"/>` };
      case "diamond": return { w: 130, h: 130, g: at.slice(0, 5).map(([x, y], i) => `<rect x="${x - 3.4}" y="${y - 3.4}" width="6.8" height="6.8" rx="1.2" transform="rotate(45 ${x} ${y})"/>` + (i % 2 ? "" : `<circle cx="${x + 9}" cy="${y}" r="1.6"/><circle cx="${x - 9}" cy="${y}" r="1.6"/>`)).join("") };
      case "plum": return { w: 150, h: 150, g: at.slice(0, 4).map(([x, y], i) => flower(x, y, i % 2 ? 3 : 4)).join("") + `<circle cx="18" cy="118" r="2"/><circle cx="96" cy="136" r="2"/>` };
      case "star": return { w: 140, h: 140, g: at.slice(0, 5).map(([x, y], i) => { const r = i % 2 ? 4.6 : 6.4; let d = ""; for (let k = 0; k < 16; k++) { const t = (k * 22.5 - 90) * Math.PI / 180, rr = k % 2 ? r * .5 : r; d += (k ? "L" : "M") + f1(x + Math.cos(t) * rr) + " " + f1(y + Math.sin(t) * rr); } return `<path d="${d}Z"/>`; }).join("") };
      case "leaf": return { w: 140, h: 140, g: at.slice(0, 5).map(([x, y], i) => `<path d="M${x} ${y + 6} C${x - 5} ${y + 2} ${x - 4} ${y - 4} ${x} ${y - 7} C${x + 4} ${y - 4} ${x + 5} ${y + 2} ${x} ${y + 6}Z" transform="rotate(${[-30, 24, -10, 40, -46][i]} ${x} ${y})"/>`).join("") };
      case "lemon": return { w: 150, h: 150, g: at.slice(0, 4).map(([x, y], i) => `<g transform="rotate(${[-20, 16, -8, 24][i]} ${x} ${y})"><ellipse cx="${x}" cy="${y}" rx="6.4" ry="4.6"/><path d="M${x - 7.6} ${y} l2 -1.2 v2.4Z M${x + 7.6} ${y} l-2 -1.2 v2.4Z"/><path d="M${x + 1} ${y - 4.4} C${x + 3} ${y - 9} ${x + 8} ${y - 9} ${x + 9} ${y - 7} C${x + 6} ${y - 4.6} ${x + 3} ${y - 4} ${x + 1} ${y - 4.4}Z"/></g>`).join("") };
      case "sprinkle": return { w: 120, h: 120, g: [[18, 22, -30], [80, 14, 40], [50, 66, 15], [104, 92, -50], [16, 98, 70], [70, 112, -10]].map(([x, y, r], i) => `<rect x="${x - 5}" y="${y - 1.6}" width="10" height="3.2" rx="1.6" transform="rotate(${r} ${x} ${y})" fill="${["#f4d6dc", "#d4ece2", "#f6e6be"][i % 3]}"/>`).join("") };
    }
    return { w: 100, h: 100, g: "" };
  }
  function wallSvg(pack) {
    const T = SET[pack], m = motif(T.motif, T.mc), p = uid("w");
    return `<svg class="wall-art" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs>` +
      `<pattern id="${p}" width="${m.w}" height="${m.h}" patternUnits="userSpaceOnUse"><g fill="${T.mc}">${m.g}</g></pattern></defs>` +
      `<rect width="100%" height="100%" fill="${T.wall}"/><rect width="100%" height="100%" fill="url(#${p})"/></svg>`;
  }

  // ---------------- the table: a flat top from its back edge down, with a sparse texture ----------------
  function texture(T) {
    const [top, deep, light] = T.table;
    switch (T.tex) {
      // wood: a few short wavy grain lines and the odd knot, never long lines across
      case "grain": return { w: 220, h: 120, g: `<g fill="none" stroke="${deep}" stroke-width="2" stroke-linecap="round" opacity=".55">` +
        `<path d="M14 24 C44 20 70 28 104 23"/><path d="M128 58 C150 54 176 61 206 56"/><path d="M40 92 C62 88 84 95 110 90"/>` +
        `<path d="M150 104 C164 101 176 104 188 102"/></g><ellipse cx="170" cy="22" rx="6" ry="3" fill="none" stroke="${deep}" stroke-width="2" opacity=".5"/>` };
      case "bamboo": return { w: 200, h: 110, g: `<g fill="none" stroke="${deep}" stroke-width="2" stroke-linecap="round" opacity=".55">` +
        `<path d="M12 24 C40 22 64 25 92 23"/><path d="M118 62 C140 60 160 63 186 61"/><path d="M30 92 C50 90 70 93 96 91"/></g>` +
        `<g fill="${deep}" opacity=".45"><path d="M98 20 h3 v7 h-3z M104 20 h3 v7 h-3z"/><path d="M188 58 h3 v7 h-3z"/></g>` };
      // a retro diner top: little boomerangs and specks
      case "diner": return { w: 220, h: 170, g: [[40, 40, -20], [160, 70, 30], [90, 140, 10]].map(([x, y, r]) =>
        `<path d="M${x - 8} ${y + 3} Q${x} ${y - 6} ${x + 8} ${y + 3}" fill="none" stroke="${deep}" stroke-width="2.6" stroke-linecap="round" transform="rotate(${r} ${x} ${y})" opacity=".55"/>`).join("") +
        `<g fill="${deep}" opacity=".5"><circle cx="110" cy="40" r="1.6"/><circle cx="30" cy="120" r="1.6"/><circle cx="190" cy="140" r="1.4"/></g>` };
      // grass: little clover tufts and a few daisies
      case "grass": return { w: 180, h: 140, g: [[24, 30], [120, 18], [76, 78], [150, 110], [30, 112]].map(([x, y], i) => i % 2
        ? `<path d="M${x - 5} ${y} q2 -7 5 -1 q3 -6 5 1" fill="none" stroke="${deep}" stroke-width="2" stroke-linecap="round"/>`
        : `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-3" rx="1.8" ry="2.6" transform="rotate(${a})" fill="#f5ecd6"/>`).join("")}<circle r="1.6" fill="#e8b33a"/></g>`).join("") };
      // a warm plain top with a few small, muted painted flowers far apart (no tile grid)
      case "painted": {
        const fl = (cx, cy, c, c2) => `<g transform="translate(${cx} ${cy})" opacity=".75">${[0, 72, 144, 216, 288].map((a) => `<circle cx="0" cy="-4.4" r="3.4" transform="rotate(${a})" fill="${c}"/>`).join("")}<circle r="2.4" fill="${c2}"/></g>`;
        return { w: 300, h: 240, g: fl(50, 60, "#b4c6da", "#e2b866") + fl(220, 150, "#e2ac98", "#b4c6da") + fl(130, 210, "#b8cfa6", "#e2ac98") };
      }
      // linen: a few soft flecks
      case "linen": return { w: 120, h: 90, g: `<g stroke="${deep}" stroke-width="1.6" stroke-linecap="round" opacity=".5"><path d="M14 18 h6 M70 12 h5 M44 50 h6 M100 44 h5 M24 76 h6 M84 80 h5"/></g>` };
    }
    return { w: 100, h: 100, g: `<g fill="${deep}" opacity=".35"><circle cx="20" cy="30" r="1.4"/><circle cx="74" cy="70" r="1.4"/></g>` };
  }
  // oak planks, laid by hand (not a pattern) so a seam never runs through the hint line: a seam every 46 px with a light
  // lip, staggered butt joints (on the hint's row only out at the ends), a few grain strokes and one knot
  function planks(T, w, h, hc) {
    const [, deep, light] = T.table, ph = 46, y0 = hc == null ? 12 : (((hc - ph / 2) % ph) + ph) % ph;
    let t = "";
    for (let r = 0, y = y0 < 12 ? y0 + ph : y0; y < h; r++, y += ph) {
      t += `<rect x="0" y="${f1(y + 2)}" width="${w}" height="3" fill="${light}"/><path d="M0 ${f1(y)} H${w}" stroke="${deep}" stroke-width="2"/>`;
      const hintRow = hc != null && hc > y && hc < y + ph;
      for (let x = hintRow ? 22 : [70, 230, 150, 310][r % 4]; x < w; x += hintRow ? Math.max(44, w - 44) : 260) t += `<path d="M${x} ${f1(y)} V${f1(y + ph)}" stroke="${deep}" stroke-width="2"/>`;
      if (!hintRow) for (let gx = [30, 200, 120, 260][r % 4]; gx < w; gx += 300) t += `<path d="M${gx} ${f1(y + 20)} q23 -4 46 0 M${gx + 220} ${f1(y + 26)} q15 -4 30 0" fill="none" stroke="${deep}" stroke-width="1.5" stroke-linecap="round" opacity=".7"/>`;
    }
    return t + `<ellipse cx="${w - 60}" cy="${f1(y0 + ph * 3 + 24)}" rx="7" ry="3.4" fill="none" stroke="${deep}" stroke-width="1.6"/>`;
  }
  function tableSvg(T, w, h, holes, extra, hc) {
    const [top, deep, light] = T.table, tx = texture(T), p = uid("t"), mk = uid("m");
    // the texture stays out from under the words, the buttons and the tray, so they sit on a plain top
    const mask = `<mask id="${mk}"><rect x="0" y="-40" width="${w}" height="${h + 80}" fill="#fff"/>${(holes || []).map((r) => `<rect x="${f1(r[0])}" y="${f1(r[1])}" width="${f1(r[2] - r[0])}" height="${f1(r[3] - r[1])}" rx="14" fill="#000"/>`).join("")}</mask>`;
    let edge;
    if (T.edge === "hill") {
      // the grass meets the sky in a long low hill, not a hard line
      let d = `M0 22 `;
      for (let x = 0; x < w; x += 420) d += `Q${x + 105} 0 ${x + 210} 10 T${x + 420} 22 `;
      edge = `<path d="${d}V${h} H0Z" fill="${top}"/><path d="${d}" fill="none" stroke="${deep}" stroke-width="3" stroke-linejoin="round"/>`;
      return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" style="position:absolute;left:0;top:-14px">` +
        `<defs><pattern id="${p}" width="${tx.w}" height="${tx.h}" patternUnits="userSpaceOnUse" x="0" y="30">${tx.g}</pattern>${mask.replace(/y="(-?[\d.]+)" width="([\d.]+)" height="([\d.]+)" rx="14"/g, (m, y, ww, hh) => `y="${f1(+y + 14)}" width="${ww}" height="${hh}" rx="14"`)}</defs>${edge}` +
        `<rect y="30" width="${w}" height="${Math.max(0, h - 30)}" fill="url(#${p})" mask="url(#${mk})"/><g transform="translate(0 14)">${extra || ""}</g></svg>`;
    }
    // the back edge: a deep line, a light lip, then the top (a diner table gets a chrome rim instead of the lip)
    edge = T.edge === "chrome"
      ? `<rect y="0" width="${w}" height="12" fill="#d6d4dc"/><rect y="2" width="${w}" height="3.5" fill="#eceaf0"/><rect y="8" width="${w}" height="4" fill="#b4b0be"/><path d="M0 1 H${w} M0 12.5 H${w}" stroke="${O}" stroke-width="2"/>`
      : `<rect y="0" width="${w}" height="3" fill="${deep}"/><rect y="3" width="${w}" height="6" fill="${light}"/>`;
    const hem = T.tex === "linen" ? `<path d="M0 22 H${w}" stroke="${deep}" stroke-width="2" stroke-dasharray="9 7" stroke-linecap="round" opacity=".8"/>` : "";
    return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" style="position:absolute;left:0;top:0">` +
      `<defs><pattern id="${p}" width="${tx.w}" height="${tx.h}" patternUnits="userSpaceOnUse" x="0" y="12">${tx.g}</pattern>${mask}</defs>` +
      `<rect width="${w}" height="${h}" fill="${top}"/>${T.tex === "planks" ? planks(T, w, h, hc) : `<rect y="18" width="${w}" height="${Math.max(0, h - 18)}" fill="url(#${p})" mask="url(#${mk})"/>`}${hem}${edge}${extra || ""}</svg>`;
  }

  // ---------------- the backdrop (glow-up 2026-12-31): one feature on the wall behind the box ----------------
  // Drawn in its own units: a band 162 tall and w wide (the caller scales it to the room there is). Most lunches get a
  // pass or window with something hanging at its top and a ledge along its foot with two small things on the ends;
  // the picnic gets far hills and round trees. The middle sits behind the box, so the life is at the two sides.
  const HB = 162;
  const sak = (x, y, r, fill, line) => [0, 72, 144, 216, 288].map((a) => { const t = (a - 90) * Math.PI / 180, px = f1(x + Math.cos(t) * r), py = f1(y + Math.sin(t) * r);
    return `<ellipse cx="${px}" cy="${py}" rx="${f1(r * .72)}" ry="${f1(r * .56)}" transform="rotate(${a} ${px} ${py})" fill="${fill}"${line ? ` stroke="${line}" stroke-width="1.2"` : ""}/>`; }).join("") + `<circle cx="${x}" cy="${y}" r="${f1(r * .38)}" fill="#e8c069"${line ? ` stroke="${line}" stroke-width="1"` : ""}/>`;
  const shadowE = (x, y, rx) => `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx)}" ry="2.4" fill="${O}" opacity=".14"/>`;
  // the two small things at the ends of a ledge, each standing on y (their base), drawn about x
  const LEDGE = {
    dishes: (x, y) => shadowE(x, y, 14) + `<path d="M${x - 14} ${y - 3} h28 l-3 4 h-22z" transform="translate(0 -1)" fill="#e9eff0" stroke="${O}" stroke-width="1.6"/>` +
      `<path d="M${x - 12} ${y - 9} h24 l-3 5 h-18z" fill="#f6dcd2" stroke="${O}" stroke-width="1.6"/><path d="M${x - 8} ${y - 6.5} h16" stroke="#e98b80" stroke-width="1.2"/>`,
    soy: (x, y) => shadowE(x, y, 10) + `<path d="M${x - 7} ${y} q-2 -10 2 -15 v-5 h6 v5 q4 5 2 15z" fill="#f3e9d8" stroke="${O}" stroke-width="1.6"/>` +
      `<path d="M${x - 8} ${y - 9} h16" stroke="#2f5d8a" stroke-width="2.4"/><path d="M${x + 5} ${y - 10} q5 1 4 6" fill="none" stroke="${O}" stroke-width="1.4"/><path d="M${x - 4} ${y - 14} v8" stroke="#fffaf3" stroke-width="1.4"/>`,
    bell: (x, y) => shadowE(x, y, 12) + `<rect x="${x - 12}" y="${y - 4}" width="24" height="4" rx="2" fill="#b4b0be" stroke="${O}" stroke-width="1.6"/><path d="M${x - 9} ${y - 4} q0 -12 9 -12 q9 0 9 12z" fill="#e8c069" stroke="${O}" stroke-width="1.6"/>` +
      `<path d="M${x} ${y - 16} v-3" stroke="${O}" stroke-width="2.4"/><path d="M${x - 5} ${y - 9} q1 -3 4 -4" fill="none" stroke="#f6dc98" stroke-width="1.6"/>`,
    sauces: (x, y) => shadowE(x, y, 14) + `<path d="M${x - 12} ${y} v-14 q0 -4 4 -4 v-4 h4 v4 q4 0 4 4 v14z" fill="#e8574c" stroke="${O}" stroke-width="1.6"/><path d="M${x - 9} ${y - 22} l1 -4 h2 l1 4" fill="#e8574c" stroke="${O}" stroke-width="1.2"/>` +
      `<path d="M${x + 2} ${y} v-14 q0 -4 4 -4 v-4 h4 v4 q4 0 4 4 v14z" fill="#ffd45e" stroke="${O}" stroke-width="1.6"/><path d="M${x + 5} ${y - 22} l1 -4 h2 l1 4" fill="#ffd45e" stroke="${O}" stroke-width="1.2"/>`,
    popcorn: (x, y) => shadowE(x, y, 11) + [[-6, -22], [0, -25], [6, -22], [-3, -27], [4, -28]].map(([dx, dy]) => `<circle cx="${x + dx}" cy="${y + dy}" r="4.4" fill="#fbf0d0" stroke="${O}" stroke-width="1.3"/>`).join("") +
      `<path d="M${x - 10} ${y - 20} h20 l-3 20 h-14z" fill="#ee6c5e" stroke="${O}" stroke-width="1.6"/><path d="M${x} ${y - 14} l1.6 3.2 3.4 .4 -2.5 2.4 .6 3.4 -3.1 -1.6 -3.1 1.6 .6 -3.4 -2.5 -2.4 3.4 -.4z" fill="#ffd466"/>`,
    lemonade: (x, y) => shadowE(x, y, 11) + `<rect x="${x - 9}" y="${y - 24}" width="18" height="24" rx="5" fill="#fff0a8" stroke="${O}" stroke-width="1.6"/><rect x="${x - 10}" y="${y - 28}" width="20" height="5" rx="2" fill="#8fd3bd" stroke="${O}" stroke-width="1.4"/>` +
      `<circle cx="${x - 2}" cy="${y - 12}" r="4" fill="#ffd23a" stroke="${O}" stroke-width="1.2"/><path d="M${x + 5} ${y - 20} v14" stroke="#fffaf3" stroke-width="1.6"/>`,
    herbpot: (x, y) => shadowE(x, y, 11) + `<path d="M${x - 2} ${y - 13} q-8 -6 -6 -16 q7 3 6 16z M${x + 2} ${y - 13} q8 -6 6 -16 q-7 3 -6 16z M${x} ${y - 13} q-2 -10 2 -18 q3 9 -2 18z" fill="#8cc46e" stroke="${O}" stroke-width="1.3"/>` +
      `<path d="M${x - 9} ${y - 14} h18 l-2 14 h-14z" fill="#e0825a" stroke="${O}" stroke-width="1.6"/><rect x="${x - 10}" y="${y - 16}" width="20" height="5" rx="1.5" fill="#ec9a74" stroke="${O}" stroke-width="1.4"/>`,
    milk: (x, y) => shadowE(x, y, 9) + `<path d="M${x - 7} ${y} v-15 q0 -5 3 -8 v-4 h8 v4 q3 3 3 8 v15z" fill="#f6f1e6" stroke="${O}" stroke-width="1.6"/><rect x="${x - 4.5}" y="${y - 30}" width="9" height="4" rx="1.5" fill="#9cc9ea" stroke="${O}" stroke-width="1.2"/>` +
      `<rect x="${x - 7}" y="${y - 12}" width="14" height="6" fill="#9cc9ea"/>`,
    jars: (x, y) => shadowE(x, y, 15) + `<path d="M${x - 15} ${y} q-3 -8 0 -15 q2 -3 4 -3 h8 q2 0 4 3 q3 7 0 15z" fill="#8a5a3a" stroke="${O}" stroke-width="1.6"/><path d="M${x - 13} ${y - 11} h14" stroke="#a8754a" stroke-width="2"/>` +
      `<path d="M${x + 3} ${y} q-2 -6 0 -11 q1 -2 3 -2 h6 q2 0 3 2 q2 5 0 11z" fill="#6e4630" stroke="${O}" stroke-width="1.5"/><rect x="${x + 5}" y="${y - 16}" width="8" height="3" rx="1" fill="#8a5a3a" stroke="${O}" stroke-width="1.2"/>`,
    kettle: (x, y) => shadowE(x, y, 12) + `<path d="M${x - 10} ${y} q-2 -10 2 -16 h16 q4 6 2 16z" fill="#e8c069" stroke="${O}" stroke-width="1.6"/><path d="M${x + 9} ${y - 12} q7 -1 9 -7" fill="none" stroke="${O}" stroke-width="2.6"/><path d="M${x + 9} ${y - 12} q7 -1 9 -7" fill="none" stroke="#e8c069" stroke-width="1.2"/>` +
      `<path d="M${x - 7} ${y - 16} q7 -12 14 0" fill="none" stroke="${O}" stroke-width="1.8"/><rect x="${x - 4}" y="${y - 19}" width="8" height="3" rx="1.5" fill="#d2a74c" stroke="${O}" stroke-width="1.2"/><path d="M${x - 6} ${y - 11} v6" stroke="#f6dc98" stroke-width="1.6"/>`,
    steamers: (x, y) => shadowE(x, y, 15) + [0, 1].map((k) => `<rect x="${x - 14}" y="${y - 10 - k * 10}" width="28" height="10" rx="3" fill="#e3c08a" stroke="${O}" stroke-width="1.6"/><path d="M${x - 11} ${y - 5 - k * 10} h22" stroke="#c99560" stroke-width="1.4"/>`).join("") +
      `<path d="M${x - 14} ${y - 20} q14 -10 28 0z" fill="#ecd09e" stroke="${O}" stroke-width="1.6"/><circle cx="${x}" cy="${y - 26}" r="2" fill="#c99560" stroke="${O}" stroke-width="1"/>`,
    chopjar: (x, y) => shadowE(x, y, 9) + [-4, -1, 2, 5].map((d, i) => `<path d="M${x + d} ${y - 14} l${(i - 1.5) * 1.6} -16" stroke="${O}" stroke-width="3.6"/><path d="M${x + d} ${y - 14} l${(i - 1.5) * 1.6} -16" stroke="${["#d9574c", "#e6b47c", "#c0563b", "#e6b47c"][i]}" stroke-width="1.6"/>`).join("") +
      `<rect x="${x - 8}" y="${y - 16}" width="16" height="16" rx="3" fill="#f3ecdc" stroke="${O}" stroke-width="1.6"/><path d="M${x - 8} ${y - 9} h16" stroke="#5b84b8" stroke-width="2"/>`,
    marigolds: (x, y) => shadowE(x, y, 11) + [[-5, -20], [4, -23], [0, -15]].map(([dx, dy]) => `<circle cx="${x + dx}" cy="${y + dy}" r="5.2" fill="#ffa53a" stroke="${O}" stroke-width="1.3"/><circle cx="${x + dx}" cy="${y + dy}" r="2" fill="#e8782a"/>`).join("") +
      `<path d="M${x - 9} ${y - 12} h18 l-2 12 h-14z" fill="#d9734a" stroke="${O}" stroke-width="1.6"/><path d="M${x - 6} ${y - 7} q3 2 6 0 q3 -2 6 0" fill="none" stroke="#fbeee0" stroke-width="1.4"/>`,
    ristra: (x, y) => `<path d="M${x} ${y - 46} v38" stroke="#b89064" stroke-width="1.6"/>` + [0, 1, 2, 3, 4].map((k) => { const yy = y - 40 + k * 7, s = k % 2 ? 1 : -1; return `<path d="M${x} ${yy} q${s * 7} 1 ${s * 9} 7 q${-s * 5} -1 ${-s * 9} -7z" fill="#d9473c" stroke="${O}" stroke-width="1.2"/>`; }).join("") + `<path d="M${x - 2} ${y - 46} h4" stroke="#7cb862" stroke-width="3"/>`,
    phin: (x, y) => shadowE(x, y, 10) + `<path d="M${x - 8} ${y} l-1 -12 h18 l-1 12z" fill="#f3ecdc" stroke="${O}" stroke-width="1.6"/><path d="M${x - 7} ${y - 4} h14" stroke="#8a5a3a" stroke-width="3"/>` +
      `<rect x="${x - 10}" y="${y - 15}" width="20" height="3" rx="1.5" fill="#bdb9c6" stroke="${O}" stroke-width="1.2"/><path d="M${x - 6} ${y - 15} v-7 h12 v7z" fill="#d9d6df" stroke="${O}" stroke-width="1.4"/><rect x="${x - 7}" y="${y - 25}" width="14" height="3" rx="1.5" fill="#bdb9c6" stroke="${O}" stroke-width="1.2"/>`,
    orchid: (x, y) => shadowE(x, y, 10) + `<path d="M${x} ${y - 12} q-2 -14 6 -22" fill="none" stroke="#6f9a5a" stroke-width="1.6"/>` + [[3, -28], [7, -22], [-2, -21]].map(([dx, dy]) => `<circle cx="${x + dx}" cy="${y + dy}" r="3.8" fill="#f2b5d0" stroke="${O}" stroke-width="1.2"/><circle cx="${x + dx}" cy="${y + dy}" r="1.2" fill="#ffd45e"/>`).join("") +
      `<path d="M${x - 8} ${y - 12} h16 l-2 12 h-12z" fill="#8fd3bd" stroke="${O}" stroke-width="1.6"/><path d="M${x - 2} ${y - 12} q-8 -2 -10 -6 q7 -1 10 6z" fill="#7cb862" stroke="${O}" stroke-width="1.2"/>`,
    basil: (x, y) => shadowE(x, y, 11) + [[-6, -18, -30], [5, -19, 30], [0, -25, 0], [-3, -13, -60], [4, -13, 60]].map(([dx, dy, r]) => `<ellipse cx="${x + dx}" cy="${y + dy}" rx="3.4" ry="5.6" transform="rotate(${r} ${x + dx} ${y + dy})" fill="#6fb35a" stroke="${O}" stroke-width="1.2"/>`).join("") +
      `<path d="M${x - 9} ${y - 12} h18 l-2 12 h-14z" fill="#d9734a" stroke="${O}" stroke-width="1.6"/><rect x="${x - 10}" y="${y - 14}" width="20" height="4" rx="1.5" fill="#e88a62" stroke="${O}" stroke-width="1.3"/>`,
    breadsticks: (x, y) => shadowE(x, y, 9) + [-4, 0, 4].map((d, i) => `<path d="M${x + d} ${y - 12} l${(i - 1) * 2} -20" stroke="${O}" stroke-width="5" stroke-linecap="round"/><path d="M${x + d} ${y - 12} l${(i - 1) * 2} -20" stroke="#e8b77e" stroke-width="2.6" stroke-linecap="round"/>`).join("") +
      `<path d="M${x - 8} ${y - 14} h16 l-1 14 h-14z" fill="#5b84b8" stroke="${O}" stroke-width="1.6"/><circle cx="${x}" cy="${y - 7}" r="2.4" fill="#ffd23a"/>`,
    cakedome: (x, y) => shadowE(x, y, 16) + `<ellipse cx="${x}" cy="${y - 2}" rx="16" ry="3" fill="#f3ecdc" stroke="${O}" stroke-width="1.6"/>` +
      `<rect x="${x - 9}" y="${y - 13}" width="18" height="10" rx="2" fill="#f6b8c4" stroke="${O}" stroke-width="1.4"/><path d="M${x - 9} ${y - 9} h18" stroke="#fbf3e6" stroke-width="2"/><circle cx="${x}" cy="${y - 15}" r="2.6" fill="#d9465a" stroke="${O}" stroke-width="1"/>` +
      `<path d="M${x - 13} ${y - 3} v-11 q0 -13 13 -13 q13 0 13 13 v11" fill="none" stroke="${O}" stroke-width="1.6"/><path d="M${x - 8} ${y - 19} q2 -5 6 -6" fill="none" stroke="#fffaf3" stroke-width="2"/><circle cx="${x}" cy="${y - 28}" r="2.4" fill="#c4e8da" stroke="${O}" stroke-width="1.2"/>`,
    macarons: (x, y) => shadowE(x, y, 10) + ["#f6b8c4", "#a8dcc8", "#f6d878", "#c9b6e4"].map((c, k) => `<rect x="${x - 9}" y="${y - 6 - k * 6.4}" width="18" height="6" rx="3" fill="${c}" stroke="${O}" stroke-width="1.3"/><path d="M${x - 8} ${y - 3 - k * 6.4} h16" stroke="#fbf3e6" stroke-width="1.2"/>`).join(""),
  };
  // what hangs at the top of the pass: each gets the width w (inside the posts) and the pass height
  function hanger(kind, w, len, k) {
    k = k || 1;
    let g = "";
    if (kind === "noren") {   // four red panels from a rod, slits between, a hem stitch, a sakura crest on the two end panels
      const nT = 6, nB = len || 84, nw = (w - 16) / 4;
      for (let i = 0; i < 4; i++) {
        const x0 = 8 + i * nw + 1.5, x1 = x0 + nw - 3, sway = [-1, .6, -.6, 1][i] * 2;
        g += `<path d="M${f1(x0)} ${nT} H${f1(x1)} L${f1(x1 + sway)} ${nB} H${f1(x0 + sway)} Z" fill="#d9574c" stroke="${O}" stroke-width="2"/>`;
        g += `<path d="M${f1(x1 - 6)} ${nT + 2} L${f1(x1 - 6 + sway)} ${nB - 1}" stroke="#bd463d" stroke-width="7"/><path d="M${f1(x0 + 5)} ${nT + 2} L${f1(x0 + 5 + sway)} ${nB - 1}" stroke="#e8776c" stroke-width="3"/>`;
        g += `<path d="M${f1(x0 + 3 + sway)} ${nB - 7} H${f1(x1 - 3 + sway)}" stroke="#f3c9bf" stroke-width="1.4" stroke-dasharray="3 3"/>`;
        for (const lx of [x0 + 8, x1 - 8]) g += `<rect x="${f1(lx - 3)}" y="-12" width="6" height="12" rx="2" fill="#c24a40" stroke="${O}" stroke-width="1.6"/>`;
        if (i === 0 || i === 3) { const cx = i ? x1 - 19 : x0 + 19; g += `<circle cx="${f1(cx)}" cy="${f1(nT + (nB - nT) * .44)}" r="13" fill="#fbeee0" stroke="${O}" stroke-width="1.6"/>` + sak(f1(cx), f1(nT + (nB - nT) * .44), 5.2, "#e98b80", O); }
      }
    } else if (kind === "tickets") {   // a chrome order rail with tickets clipped on, a round clock above one end
      g += `<rect x="4" y="10" width="${w - 8}" height="7" rx="3.5" fill="#d6d4dc" stroke="${O}" stroke-width="1.8"/><path d="M8 12.5 H${w - 8}" stroke="#f4f3f8" stroke-width="1.6"/>`;
      const at = [.08, .2, .8, .92].map((t) => t * w);
      at.forEach((x, i) => { const tl = [3, -4, 4, -2][i];
        g += `<g transform="rotate(${tl} ${f1(x)} 14)"><path d="M${f1(x - 13)} 14 h26 v34 l-4.3 3 -4.3 -3 -4.3 3 -4.3 -3 -4.4 3 -4.4 -3z" fill="#fbf6ea" stroke="${O}" stroke-width="1.6"/>` +
          `<path d="M${f1(x - 8)} 24 h14 M${f1(x - 8)} 31 h10 M${f1(x - 8)} 38 h12" stroke="#c9c4b4" stroke-width="2"/><rect x="${f1(x - 5)}" y="9" width="10" height="8" rx="2" fill="#b4b0be" stroke="${O}" stroke-width="1.4"/></g>`; });
    } else if (kind === "awning" || kind === "awning-mint") {   // a solid scalloped shop awning with a light hem, and bunting below for the fair
      const [fill, deep, hem] = kind === "awning" ? ["#ee6c5e", "#d4544a", "#fbd3c8"] : ["#9fd6c2", "#7fbfa9", "#fbf3e6"];
      const n = Math.max(6, Math.round(w / 34)), sw = (w + 12) / n;
      let d = `M-6 -10 H${w + 6} V30`;
      for (let i = n - 1; i >= 0; i--) d += ` Q${f1(-6 + (i + .5) * sw)} 48 ${f1(-6 + i * sw)} 30`;
      g += `<path d="${d} Z" fill="${fill}" stroke="${O}" stroke-width="2"/><path d="M-4 22 H${w + 4}" stroke="${deep}" stroke-width="5"/><path d="M-4 -4 H${w + 4}" stroke="${hem}" stroke-width="2.6"/>`;
      for (let i = 0; i < n; i++) g += `<circle cx="${f1(-6 + (i + .5) * sw)}" cy="38" r="2.6" fill="${hem}"/>`;
      if (kind === "awning") {
        let b = `<path d="M4 54 Q${w / 2} 78 ${w - 4} 54" fill="none" stroke="${O}" stroke-width="1.6"/>`;
        const m = Math.max(5, Math.round(w / 40));
        for (let i = 0; i <= m; i++) { const t = i / m; if (t > .3 && t < .7) continue; const x = 10 + (w - 20) * t, yy = 54 + 24 * 2 * t * (1 - t);
          b += `<path d="M${f1(x - 7)} ${f1(yy)} h14 l-7 13z" fill="${["#ffd466", "#8fd3bd", "#f6b8c4", "#9cc9ea"][i % 4]}" stroke="${O}" stroke-width="1.4"/>`; }
        g += b;
      }
    } else if (kind === "cafe") {   // a curtain rod with two café curtains, drawn back to the sides and tied
      g += `<rect x="-6" y="-6" width="${w + 12}" height="6" rx="3" fill="#e8b77e" stroke="${O}" stroke-width="1.8"/><circle cx="-6" cy="-3" r="5" fill="#e8b77e" stroke="${O}" stroke-width="1.6"/><circle cx="${w + 6}" cy="-3" r="5" fill="#e8b77e" stroke="${O}" stroke-width="1.6"/>`;
      for (const s of [1, -1]) { const x0 = s > 0 ? 0 : w, cw = Math.min(60, w * .18);
        g += `<path d="M${x0} 0 H${x0 + s * cw} Q${x0 + s * cw * .45} 50 ${x0 + s * cw * .5} 118 H${x0} Z" fill="#ffe7a8" stroke="${O}" stroke-width="2"/>` +
          `<path d="M${x0 + s * cw * .5} 4 Q${x0 + s * cw * .3} 50 ${x0 + s * cw * .3} 112" fill="none" stroke="#f3cf78" stroke-width="5"/>` +
          `<path d="M${x0 + s * 2} 110 H${x0 + s * (cw * .5 - 2)}" stroke="#9cc9ea" stroke-width="2" stroke-dasharray="3 3"/>` +
          `<path d="M${x0} 64 q${s * cw * .3} 4 ${s * cw * .48} -2" fill="none" stroke="#e98b80" stroke-width="4"/><circle cx="${x0 + s * cw * .46}" cy="62" r="3.6" fill="#e98b80" stroke="${O}" stroke-width="1.3"/>`; }
    } else if (kind === "lattice") {   // a paper-screen transom with a wooden lattice, and a knotted tassel at each end
      g += `<rect x="0" y="0" width="${w}" height="36" fill="#f8eedb" stroke="${O}" stroke-width="2"/>`;
      const n = Math.max(4, Math.round(w / 40));
      for (let i = 1; i < n; i++) g += `<path d="M${f1(w * i / n)} 0 V36" stroke="#a8754a" stroke-width="3"/>`;
      g += `<path d="M0 18 H${w}" stroke="#a8754a" stroke-width="3"/><rect x="0" y="36" width="${w}" height="6" fill="#a8754a" stroke="${O}" stroke-width="2"/>`;
      for (const x of [26, w - 26]) g += `<path d="M${x} 42 v12" stroke="#d9574c" stroke-width="2"/><path d="M${x - 5} 54 q5 -6 10 0 q-5 6 -10 0z" fill="#d9574c" stroke="${O}" stroke-width="1.4"/><path d="M${x - 4} 58 h8 l1 20 h-10z" fill="#3f6f8f" stroke="${O}" stroke-width="1.4"/><path d="M${x - 3} 64 h6" stroke="#e8c069" stroke-width="2"/>`;
    } else if (kind === "lanterns-red" || kind === "lanterns-silk") {   // round lanterns on cords (red with gold for dim sum; three silk colours for the Vietnamese lunch)
      g += `<rect x="-6" y="-6" width="${w + 12}" height="7" rx="3" fill="${kind === "lanterns-red" ? "#c0563b" : "#b98a5a"}" stroke="${O}" stroke-width="1.8"/>`;
      const list = kind === "lanterns-red" ? [[.1, 30, "#d9473c"], [.9, 30, "#d9473c"]] : [[.08, 22, "#e9846f"], [.2, 40, "#ffd45e"], [.82, 34, "#8fd3bd"], [.93, 18, "#e9846f"]];
      // the two red lanterns at the far ends grow with the shelf; the four silk ones hang on shorter cords instead, clear of the bigger shelf things
      for (const [t, drop, col] of list) { const red = kind === "lanterns-red", x = f1(w * t), y = f1((red ? drop * Math.sqrt(k) : drop / (k * k)) + 18), r = f1((red ? 17 : 13) * (red ? k : 1));
        g += `<path d="M${x} 0 V${y - r}" stroke="${O}" stroke-width="1.4"/><rect x="${x - r * .45}" y="${y - r - 4}" width="${r * .9}" height="5" rx="1.5" fill="#e8c069" stroke="${O}" stroke-width="1.3"/>` +
          `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .88}" fill="${col}" stroke="${O}" stroke-width="1.8"/><ellipse cx="${x}" cy="${y}" rx="${r * .45}" ry="${r * .86}" fill="none" stroke="${O}" stroke-width="1" opacity=".45"/>` +
          `<path d="M${x - r * .55} ${y - r * .45} q-2 ${r * .4} 0 ${r * .8}" fill="none" stroke="#fbeee0" stroke-width="2" opacity=".7"/>` +
          `<rect x="${x - r * .45}" y="${y + r * .82}" width="${r * .9}" height="5" rx="1.5" fill="#e8c069" stroke="${O}" stroke-width="1.3"/><path d="M${x} ${y + r * .82 + 5} v9" stroke="#e8c069" stroke-width="3"/>`; }
    } else if (kind === "papel") {   // papel picado: a string of cut paper flags, a flower cut from each, scalloped feet
      g += `<path d="M-4 4 Q${w / 2} 20 ${w + 4} 4" fill="none" stroke="${O}" stroke-width="1.6"/>`;
      const n = Math.max(6, Math.round(w / 30));
      for (let i = 0; i < n; i++) { const t = (i + .5) / n; if (t > .32 && t < .68) continue; const x = -4 + (w + 8) * t, y = 4 + 32 * t * (1 - t);
        const col = ["#f6b8c4", "#8fd3bd", "#ffd466", "#c9b6e4", "#ee8a6a"][i % 5];
        g += `<path d="M${f1(x - 11)} ${f1(y)} h22 v22 q-2.75 4 -5.5 0 q-2.75 4 -5.5 0 q-2.75 4 -5.5 0 q-2.75 4 -5.5 0z" fill="${col}" stroke="${O}" stroke-width="1.4"/>` +
          `<g fill="#fce6cc">${[0, 90, 180, 270].map((a) => `<circle cx="${f1(x + 3.4 * Math.cos(a * Math.PI / 180))}" cy="${f1(y + 11 + 3.4 * Math.sin(a * Math.PI / 180))}" r="2.2"/>`).join("")}<circle cx="${f1(x)}" cy="${f1(y + 11)}" r="1.4"/></g>`; }
    } else if (kind === "lemons") {   // a swag of lemon leaves along the top, with lemons hanging at the ends
      g += `<path d="M-4 2 Q${w * .25} 22 ${w * .5} 8 Q${w * .75} 22 ${w + 4} 2" fill="none" stroke="#8a5a3a" stroke-width="2.4"/>`;
      const n = Math.max(8, Math.round(w / 22));
      for (let i = 0; i <= n; i++) { const t = i / n, x = -4 + (w + 8) * t, u = t < .5 ? t * 2 : (t - .5) * 2, y = t < .5 ? (1 - u) * (1 - u) * 2 + 44 * u * (1 - u) + u * u * 8 : (1 - u) * (1 - u) * 8 + 44 * u * (1 - u) + u * u * 2, r = (i % 2 ? 1 : -1) * 35;
        g += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="7" ry="3.2" transform="rotate(${r} ${f1(x)} ${f1(y)})" fill="${i % 3 ? "#7cb862" : "#5fa04e"}" stroke="${O}" stroke-width="1.2"/>`; }
      for (const t of [.12, .22, .8, .9]) { const x = f1(w * t), y = t < .5 ? 26 : 24;
        g += `<path d="M${x} ${y - 14} v6" stroke="#8a5a3a" stroke-width="1.6"/><ellipse cx="${x}" cy="${y}" rx="7.4" ry="9" fill="#ffd23a" stroke="${O}" stroke-width="1.6"/><ellipse cx="${x - 2}" cy="${y - 3}" rx="2" ry="3" fill="#fff0a8"/>`; }
    }
    return g;
  }
  // each lunch's backdrop: beyond (the room or sky through the pass), posts, what hangs, the ledge and its two things
  const SCENE = {
    bento:     { beyond: "#ecd0ae", shelf: "#dcb98f", post: ["#c08a5e", "#d8a878", "#9f6c44"], ledge: ["#d8a878", "#b9825a"], hang: "noren", rod: "#b9825a", ends: ["dishes", "soy"] },
    comfort:   { beyond: "#f3e7cc", shelf: "#e2d2ae", post: ["#d6d4dc", "#f4f3f8", "#b4b0be"], ledge: ["#d6d4dc", "#b4b0be"], hang: "tickets", ends: ["bell", "sauces"] },
    fair:      { beyond: "#f8dcc0", shelf: "#ecc49a", post: ["#f2d6ac", "#fbe7c8", "#d9b27c"], ledge: ["#e3bd8a", "#c99560"], hang: "awning", ends: ["popcorn", "lemonade"] },
    breakfast: { beyond: "#cfe6f6", sky: true, post: ["#f6eedf", "#fffaf3", "#e3d6bf"], ledge: ["#f6eedf", "#e3d6bf"], hang: "cafe", ends: ["herbpot", "milk"] },
    kbbq:      { beyond: "#efd9b8", shelf: "#dcc09a", post: ["#a8754a", "#c08a5e", "#8a5a3a"], ledge: ["#c08a5e", "#8a5a3a"], hang: "lattice", ends: ["jars", "kettle"] },
    dimsum:    { beyond: "#f0dcc0", shelf: "#e0c49e", post: ["#c0563b", "#d9735a", "#a0452e"], ledge: ["#c08a5e", "#9f6c44"], hang: "lanterns-red", ends: ["steamers", "chopjar"] },
    taco:      { beyond: "#f6dcc0", shelf: "#e8c49c", post: ["#e0a074", "#ecb890", "#c4825a"], ledge: ["#e0a074", "#c4825a"], hang: "papel", ends: ["marigolds", "ristra"] },
    viet:      { beyond: "#d8eadf", shelf: "#c4dccd", post: ["#b98a5a", "#d0a676", "#956a40"], ledge: ["#c09460", "#956a40"], hang: "lanterns-silk", ends: ["orchid", "phin"] },
    italian:   { beyond: "#d6ebf6", sky: true, post: ["#5b84b8", "#7ea2d0", "#46699a"], ledge: ["#f2e6cc", "#d8c6a2"], hang: "lemons", shutters: true, ends: ["basil", "breadsticks"] },
    dessert:   { beyond: "#fbe4e6", shelf: "#f2cdd2", post: ["#f6b8c4", "#fbd6de", "#e494a6"], ledge: ["#fbf3e6", "#e6d3bd"], hang: "awning-mint", ends: ["cakedome", "macarons"] },
  };
  // ---------------- the taller scene (2026-12-31): the game sits at the bottom now, so the wall shows above it ----------------
  // How far down the middle of each hanger reaches (lanterns and tassels at the sides may hang in front of a shelf), so the shelves and menus beyond start below it.
  // (The red dim sum lanterns hang only at the two ends, so the middle is clear below the rail.)
  const HANG_B = { noren: 92, tickets: 60, awning: 52, "awning-mint": 56, cafe: 14, lattice: 46, "lanterns-red": 16, "lanterns-silk": 46, papel: 42, lemons: 40 };
  // What stands on the back shelves (p:name:variant is a house prop, anything else a LEDGE thing) and what hangs on
  // the wall beyond: art is the middle piece, side the small round frames either side of it (in the lunch's motif).
  const BACK = {
    bento:   { items: ["p:teapot:2", "dishes", "p:tea-bowl:0", "soy", "bowls"], art: "tags", cols: ["#f6e8cc", "#5a4636", "#d9574c"], side: "#e98b80" },
    comfort: { items: ["sauces", "p:drink-glass:3", "cakedome", "bell", "p:squeeze-bottle:0"], art: "board", cols: ["#5a4636", "#f3e7cc", "#d6d4dc", "#ffb0a0"], side: "#ff8f73" },
    fair:    { items: ["popcorn", "lemonade", "candy", "p:drink-glass:1", "popcorn"], art: "board", cols: ["#fff4d8", "#c9654f", "#ee6c5e", "#ffd466"], side: "#8fd3bd" },
    kbbq:    { items: ["jars", "p:onggi:0", "kettle", "p:tea-bowl:1", "bowls"], art: "scroll", cols: ["#f8eedb", "#5a4636", "#3f6f8f"], side: "#3f6f8f" },
    dimsum:  { items: ["steamers", "p:teapot:1", "chopjar", "p:tea-bowl:2", "steamers"], art: "tags", cols: ["#d9574c", "#f6dc98", "#a0452e"], side: "#d9473c" },
    taco:    { items: ["marigolds", "p:cactus:0", "p:salsa-bowl:0", "p:drink-glass:2", "marigolds"], art: "plates", cols: ["#fbf3e6", "#3f6f9f", "#ee8a6a"], side: "#5b84b8" },
    viet:    { items: ["orchid", "phin", "p:herb-bowl:0", "p:drink-glass:4", "bowls"], art: "frame", cols: ["#c09460", "#bfe0c8", "#7cb862"], side: "#5f9a8a" },
    dessert: { items: ["cakedome", "macarons", "p:cupcake:0", "p:teacup:0", "macarons"], art: "board", cols: ["#56705f", "#fbf3e6", "#e8c9a0", "#f6b8c4"], side: "#f6b8c4" },
  };
  // a few more shelf things: a stack of small bowls and a candy jar
  LEDGE.bowls = (x, y) => shadowE(x, y, 13) + [0, 1, 2].map((k) => `<path d="M${x - 12 + k * 1.5} ${y - k * 6} h${24 - k * 3} q-1 -6 -${(24 - k * 3) / 2} -7 q-${(24 - k * 3) / 2 - 1} 1 -${(24 - k * 3) / 2} 7z" fill="${["#f3e2c8", "#cfe0d6", "#e9a89c"][k]}" stroke="${O}" stroke-width="1.5"/>`).join("");
  LEDGE.candy = (x, y) => shadowE(x, y, 11) + `<path d="M${x - 10} ${y} v-18 q0 -4 4 -4 h12 q4 0 4 4 v18z" fill="#eef5f4" stroke="${O}" stroke-width="1.6"/>` +
    [[-5, -5, "#f6b8c4"], [2, -6, "#ffd466"], [6, -11, "#8fd3bd"], [-4, -12, "#ee8a6a"], [1, -16, "#c9b6e4"]].map(([dx, dy, c]) => `<circle cx="${x + dx}" cy="${y + dy}" r="3" fill="${c}"/>`).join("") +
    `<rect x="${x - 8}" y="${y - 27}" width="16" height="5" rx="2" fill="#ee6c5e" stroke="${O}" stroke-width="1.4"/><path d="M${x + 6} ${y - 19} v12" stroke="#fffaf3" stroke-width="1.6"/>`;

  // a thing drawn about its base point (x, y), k times its usual size (2026-12-31: the shelf things grow with the room)
  const grow = (x, y, k, inner) => k === 1 ? inner : `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f1(k * 100) / 100}) translate(${f1(-x)} ${f1(-y)})">${inner}</g>`;
  // one back shelf across the room beyond: a board on two brackets, and things standing on it, spread out evenly.
  // k: how big the things are (1 = usual); bigger things stand further apart, so a phone's shelf holds fewer, larger ones
  function backShelf(pack, x0, x1, y, k0, k) {
    k = k || 1;
    const S = SCENE[pack], B = BACK[pack], [lc, ld] = S.ledge, P = window.HOUSE_PROPS, w = x1 - x0, bt = f1(6 + (k - 1) * 4), br = f1(12 * k);
    let g = `<path d="M${f1(x0 + 16)} ${f1(y + bt - 2)} v${br} l${f1(br * .85)} -${br}z M${f1(x1 - 16)} ${f1(y + bt - 2)} v${br} l-${f1(br * .85)} -${br}z" fill="${ld}" stroke="${O}" stroke-width="1.6"/>` +
      `<rect x="${f1(x0)}" y="${y}" width="${f1(w)}" height="${bt}" rx="1.5" fill="${lc}" stroke="${O}" stroke-width="1.8"/><rect x="${f1(x0 + 2)}" y="${f1(+y + +bt)}" width="${f1(w - 4)}" height="3" fill="${O}" opacity=".12"/>`;
    const n = Math.max(1, Math.floor((w - 32) / ((w > 480 ? 88 : 62) * k))), step = (w - 32) / n;   // roomier on a long shelf
    for (let i = 0; i < n; i++) {
      const it = B.items[(i + k0) % B.items.length], x = f1(x0 + 16 + step * (i + .5));
      if (it.startsWith("p:")) { const [, nm, v] = it.split(":"); if (P && P.info(nm)) g += grow(x, y, k, shadowE(x, y, 12) + P.svg(nm, { x, y, size: 36, variant: +v })); }
      else if (LEDGE[it]) g += grow(x, y, k, LEDGE[it](x, y));
    }
    return g;
  }
  // the lunch's motif flower or fruit, small, for the round frames
  function badge(pack, x, y, r) {
    const B = BACK[pack], c = B.side;
    let g = `<circle cx="${x}" cy="${y}" r="${r}" fill="#fbf3e6" stroke="${O}" stroke-width="1.8"/><circle cx="${x}" cy="${y}" r="${f1(r - 4)}" fill="none" stroke="${c}" stroke-width="2"/>`;
    const m = SET[pack].motif;
    if (m === "sakura" || m === "plum") g += sak(x, y, r * .36, c, O);
    else if (m === "star") { let d = ""; for (let k = 0; k < 10; k++) { const t = (k * 36 - 90) * Math.PI / 180, rr = k % 2 ? r * .22 : r * .5; d += (k ? "L" : "M") + f1(x + Math.cos(t) * rr) + " " + f1(y + Math.sin(t) * rr); } g += `<path d="${d}Z" fill="#ffd466" stroke="${O}" stroke-width="1.3"/>`; }
    else if (m === "leaf") g += `<path d="M${x} ${f1(y + r * .5)} C${f1(x - r * .45)} ${y} ${f1(x - r * .3)} ${f1(y - r * .4)} ${x} ${f1(y - r * .55)} C${f1(x + r * .3)} ${f1(y - r * .4)} ${f1(x + r * .45)} ${y} ${x} ${f1(y + r * .5)}Z" fill="#7cb862" stroke="${O}" stroke-width="1.3"/>`;
    else g += `<circle cx="${x}" cy="${y}" r="${f1(r * .38)}" fill="${c}" stroke="${O}" stroke-width="1.3"/><path d="M${f1(x - r * .14)} ${f1(y - r * .16)} q2 -2 4 -1" fill="none" stroke="#fffaf3" stroke-width="1.4"/>`;
    // the hook it hangs from
    return `<path d="M${x} ${f1(y - r - 6)} v6" stroke="${O}" stroke-width="1.4"/><circle cx="${x}" cy="${f1(y - r - 7)}" r="1.8" fill="#b9855a" stroke="${O}" stroke-width="1"/>` + g;
  }
  // the middle piece on the wall beyond, in the box [x0, y0, x1, y1]
  function wallArt(pack, x0, y0, x1, y1, k) {
    k = k || 1;
    const B = BACK[pack], [c0, c1, c2, c3] = B.cols, cx = (x0 + x1) / 2, W = x1 - x0, H = y1 - y0;
    let g = "";
    const lines = (lx, ly, lw, rows, col, gap) => { let t = ""; for (let r = 0; r < rows; r++) t += `<path d="M${f1(lx)} ${f1(ly + r * gap)} h${f1(lw * [1, .72, .86, .6][r % 4])}" stroke="${col}" stroke-width="2.6" stroke-linecap="round"/>`; return t; };
    if (B.art === "tags") {   // wooden menu tags on a rail, each with a few brush strokes and a little seal
      const tw = f1(22 * k), n = Math.max(3, Math.min(7, Math.floor(W / (tw + 8)))), gap = (W - n * tw) / (n + 1), th = Math.min(H - 10, 74 * k);
      g += `<rect x="${f1(x0)}" y="${f1(y0)}" width="${f1(W)}" height="5" rx="2" fill="#a8754a" stroke="${O}" stroke-width="1.6"/>`;
      for (let i = 0; i < n; i++) {
        const tx = x0 + gap + i * (tw + gap), ty = y0 + 8 + (i % 2) * 3;
        g += `<path d="M${f1(tx + tw / 2)} ${f1(y0 + 4)} v4" stroke="${O}" stroke-width="1.2"/><rect x="${f1(tx)}" y="${f1(ty)}" width="${tw}" height="${f1(th - 8)}" rx="2" fill="${c0}" stroke="${O}" stroke-width="1.6"/>`;
        const ns = Math.max(2, Math.floor((th - 26) / 11));
        for (let s = 0; s < ns; s++) g += `<path d="M${f1(tx + 6 * k + (s % 2) * 2)} ${f1(ty + 8 + s * 11)} q${f1((4 + (s % 3)) * k)} 1 ${f1((9 - (s % 2) * 2) * k)} ${f1(3 + (s % 2))}" fill="none" stroke="${c1}" stroke-width="2.4" stroke-linecap="round"/>`;
        g += `<rect x="${f1(tx + tw / 2 - 3.5 * k)}" y="${f1(ty + th - 12 - 7 * k)}" width="${f1(7 * k)}" height="${f1(7 * k)}" rx="1.5" fill="${c2}"/>`;
      }
    } else if (B.art === "board") {   // a framed menu board: a picture of the lunch's treat, then lines of writing
      const bw = Math.min(W, 190 * k), bh = Math.min(H, 96 * k), bx = cx - bw / 2, by = y0;
      g += `<path d="M${f1(cx)} ${f1(by - 10)} l-${f1(bw * .3)} 10 M${f1(cx)} ${f1(by - 10)} l${f1(bw * .3)} 10" stroke="${O}" stroke-width="1.4"/><circle cx="${f1(cx)}" cy="${f1(by - 10)}" r="2" fill="#b9855a" stroke="${O}" stroke-width="1"/>`;
      g += `<rect x="${f1(bx)}" y="${f1(by)}" width="${f1(bw)}" height="${f1(bh)}" rx="5" fill="${c2}" stroke="${O}" stroke-width="2"/><rect x="${f1(bx + 6)}" y="${f1(by + 6)}" width="${f1(bw - 12)}" height="${f1(bh - 12)}" rx="2" fill="${c0}" stroke="${O}" stroke-width="1.4"/>`;
      const ir = Math.min(15 * k, bh * .2), ix = bx + 12 + ir * 1.2, iy = by + bh / 2;
      g += `<circle cx="${f1(ix)}" cy="${f1(iy)}" r="${f1(ir)}" fill="${c3}" stroke="${c1}" stroke-width="2"/><circle cx="${f1(ix)}" cy="${f1(iy)}" r="${f1(ir * .53)}" fill="${c1}" opacity=".8"/>`;
      const rows = Math.max(2, Math.min(5, Math.floor((bh - 20) / 13)));
      g += lines(ix + ir + 12, by + (bh - (rows - 1) * 13) / 2, bx + bw - 20 - (ix + ir + 12), rows, c1, 13);
    } else if (B.art === "scroll") {   // a hanging scroll with a plum branch painted on it
      const sw = Math.min(70 * k, W * .4), sh = Math.min(H - 6, 110 * k), sx = cx - sw / 2, sy = y0 + 4;
      g += `<path d="M${f1(cx)} ${f1(y0 - 6)} l-${f1(sw * .35)} 10 M${f1(cx)} ${f1(y0 - 6)} l${f1(sw * .35)} 10" stroke="${O}" stroke-width="1.4"/>`;
      g += `<rect x="${f1(sx - 4)}" y="${f1(sy)}" width="${f1(sw + 8)}" height="6" rx="3" fill="#8a5a3a" stroke="${O}" stroke-width="1.5"/><rect x="${f1(sx)}" y="${f1(sy + 6)}" width="${f1(sw)}" height="${f1(sh - 12)}" fill="${c2}" stroke="${O}" stroke-width="1.6"/>` +
        `<rect x="${f1(sx + 5)}" y="${f1(sy + 12)}" width="${f1(sw - 10)}" height="${f1(sh - 24)}" fill="${c0}"/><rect x="${f1(sx - 4)}" y="${f1(sy + sh - 6)}" width="${f1(sw + 8)}" height="6" rx="3" fill="#8a5a3a" stroke="${O}" stroke-width="1.5"/>`;
      const bx0 = sx + 10, by0 = sy + sh - 22, bx1 = sx + sw - 10, by1 = sy + 18;
      g += `<path d="M${f1(bx0)} ${f1(by0)} Q${f1(cx)} ${f1((by0 + by1) / 2 + 6)} ${f1(bx1)} ${f1(by1)}" fill="none" stroke="${c1}" stroke-width="2.4" stroke-linecap="round"/>`;
      for (const t of [.3, .55, .8]) { const px = bx0 + (bx1 - bx0) * t, py = by0 + (by1 - by0) * t - 4; g += sak(f1(px), f1(py), f1(4.2 * k), "#f2b5c4", null); }
    } else if (B.art === "plates") {   // painted plates hung on the wall, three in a row
      const r = Math.min(H / 2 - 6, 26 * k, W / 7);
      [-1, 0, 1].forEach((k) => { const x = f1(cx + k * r * 2.6), y = f1(y0 + r + 6 + (k ? 6 : 0)), rr = k ? r * .82 : r;
        g += `<circle cx="${x}" cy="${y}" r="${f1(rr)}" fill="${c0}" stroke="${O}" stroke-width="1.8"/><circle cx="${x}" cy="${y}" r="${f1(rr * .78)}" fill="none" stroke="${c1}" stroke-width="2.4"/>` +
          [0, 60, 120, 180, 240, 300].map((a) => { const t = a * Math.PI / 180; return `<circle cx="${f1(+x + Math.cos(t) * rr * .48)}" cy="${f1(+y + Math.sin(t) * rr * .48)}" r="${f1(rr * .13)}" fill="${k ? c2 : c1}"/>`; }).join("") +
          `<circle cx="${x}" cy="${y}" r="${f1(rr * .2)}" fill="#ffd466" stroke="${O}" stroke-width="1"/>`; });
    } else if (B.art === "frame") {   // a framed picture of green rice terraces under a soft sky
      const fw = Math.min(W, 150 * k), fh = Math.min(H, 92 * k), fx = cx - fw / 2, fy = y0;
      g += `<rect x="${f1(fx)}" y="${f1(fy)}" width="${f1(fw)}" height="${f1(fh)}" rx="3" fill="${c0}" stroke="${O}" stroke-width="2"/><rect x="${f1(fx + 7)}" y="${f1(fy + 7)}" width="${f1(fw - 14)}" height="${f1(fh - 14)}" fill="#e6f2ee" stroke="${O}" stroke-width="1.4"/>`;
      const ix0 = fx + 8, ix1 = fx + fw - 8, iy1 = fy + fh - 8;
      for (let k = 0; k < 3; k++) { const yy = fy + fh * (.42 + k * .17); g += `<path d="M${f1(ix0)} ${f1(yy + 6)} Q${f1(cx - fw * .1)} ${f1(yy - 6)} ${f1(ix1)} ${f1(yy + 2)} V${f1(iy1)} H${f1(ix0)}Z" fill="${["#bfe0c8", "#9cd08a", c2][k]}"/>`; }
      g += `<circle cx="${f1(fx + fw * .74)}" cy="${f1(fy + fh * .3)}" r="${f1(fh * .1)}" fill="#ffd45e"/>`;
    }
    return g;
  }
  // the view through a window (breakfast, Italian) or across the park (picnic): hills from the horizon hz down,
  // with trees (or cypresses and a little village), and the sky above with a sun, clouds or a kite
  // k: how big the trees, houses, sun, kite and balloon are drawn (1 = usual)
  function skyView(pack, w, h, hz, top, k) {
    k = k || 1;
    let g = "";
    const tree = (x, y, r, c) => `<path d="M${x - 3} ${y} v-${r} h6 v${r}z" fill="#a8754a" stroke="${O}" stroke-width="1.6"/><circle cx="${x}" cy="${f1(y - r - r * .55)}" r="${r}" fill="${c}" stroke="${O}" stroke-width="1.8"/>` +
      `<circle cx="${f1(x - r * .35)}" cy="${f1(y - r * 1.85)}" r="${f1(r * .32)}" fill="#c6e4a4"/>`;
    const cypress = (x, y, r) => `<path d="M${x} ${f1(y - r * 3.4)} C${f1(x + r)} ${f1(y - r * 2.2)} ${f1(x + r)} ${f1(y - r * .6)} ${x} ${y} C${f1(x - r)} ${f1(y - r * .6)} ${f1(x - r)} ${f1(y - r * 2.2)} ${x} ${f1(y - r * 3.4)}Z" fill="#5f9a5a" stroke="${O}" stroke-width="1.6"/><path d="M${f1(x - r * .3)} ${f1(y - r * 2.4)} q-2 ${f1(r)} 0 ${f1(r * 1.6)}" fill="none" stroke="#8cc46e" stroke-width="1.6"/>`;
    const cloud = (x, y, s) => `<path transform="translate(${f1(x)} ${f1(y)}) scale(${s})" d="M-30 0Q-30 -14 -14 -13Q-6 -28 10 -20Q30 -20 30 0Z" fill="#fbf8f0" stroke="${O}" stroke-width="${f1(1.4 / s)}"/>`;
    const far = pack === "italian" ? "#c8e0b4" : pack === "picnic" ? "#cfe6b2" : "#d6ecc4", near = pack === "italian" ? "#b4d49a" : pack === "picnic" ? "#c2df9f" : "#c6e2ae";
    g += `<path d="M-20 ${h + 20} V${hz + 6} Q${f1(w * .22)} ${hz - 22} ${f1(w * .46)} ${hz + 2} Q${f1(w * .72)} ${hz - 16} ${w + 20} ${hz + 4} V${h + 20} Z" fill="${far}"/>` +
      `<path d="M-20 ${h + 20} V${hz + 30} Q${f1(w * .3)} ${hz + 8} ${f1(w * .62)} ${hz + 28} Q${f1(w * .86)} ${hz + 16} ${w + 20} ${hz + 26} V${h + 20} Z" fill="${near}"/>`;
    const sky = hz - top;   // the sky's height above the horizon, below what hangs at the top
    if (pack === "italian") {
      // a little hill town: cream houses with terracotta roofs, and cypresses
      const town = (x, y, k) => { const hw = 14 + (k % 2) * 4, hh = 12 + (k % 3) * 4;
        return `<rect x="${f1(x - hw / 2)}" y="${f1(y - hh)}" width="${hw}" height="${hh}" fill="${["#f6e6c6", "#f2d8b0", "#fbefd8"][k % 3]}" stroke="${O}" stroke-width="1.4"/>` +
          `<path d="M${f1(x - hw / 2 - 2)} ${f1(y - hh)} L${f1(x)} ${f1(y - hh - 7)} L${f1(x + hw / 2 + 2)} ${f1(y - hh)}Z" fill="#d9774f" stroke="${O}" stroke-width="1.4"/><rect x="${f1(x - 2)}" y="${f1(y - hh + 4)}" width="4" height="5" fill="#5b84b8"/>`; };
      g += cypress(f1(w * .1), hz + 10, f1(7 * k)) + cypress(f1(w * .1 + 28 * k), hz + 14, f1(6 * k));
      [.66, .74, .82].forEach((t, i) => { const x = f1(w * .74 + (t - .74) * w * k), y = hz - 8 + (i === 1 ? -6 : 0) * k; g += grow(x, y, k, town(x, y, i)); });
      g += cypress(f1(w * .9), hz + 12, f1(7 * k));
      if (sky > 40) g += cloud(w * .3, top + Math.min(sky * .45, 60), f1(.7 * k * 100) / 100);
    } else if (pack === "breakfast") {
      g += tree(f1(w * .12), hz + 12, f1(13 * k), "#9cc47a") + tree(f1(w * .86), hz + 10, f1(11 * k), "#8cbc6a");
      // a little blue-roofed cottage on the far hill
      const cx = f1(w * .62), cy = hz - 2;
      g += grow(cx, cy, k, `<rect x="${cx - 12}" y="${cy - 14}" width="24" height="14" fill="#fbefd8" stroke="${O}" stroke-width="1.4"/><path d="M${cx - 15} ${cy - 14} L${cx} ${cy - 25} L${cx + 15} ${cy - 14}Z" fill="#7ea2d0" stroke="${O}" stroke-width="1.4"/><rect x="${cx - 3}" y="${cy - 9}" width="6" height="9" fill="#c08a5e"/>`);
      const sy = top + Math.max(24 * k, Math.min(sky * .45, 80)), sx = f1(w - 40 - 24 * k);
      g += grow(sx, sy, k, `<circle cx="${sx}" cy="${f1(sy)}" r="14" fill="#ffd45e" stroke="${O}" stroke-width="1.6"/>` + [0, 45, 90, 135, 180, 225, 270, 315].map((a) => { const t = a * Math.PI / 180; return `<path d="M${f1(sx + Math.cos(t) * 19)} ${f1(sy + Math.sin(t) * 19)} L${f1(sx + Math.cos(t) * 24)} ${f1(sy + Math.sin(t) * 24)}" stroke="#f3b83a" stroke-width="2.4"/>`; }).join(""));
      if (sky > 70) g += cloud(w * .34, top + sky * .35, f1(.6 * k * 100) / 100);
    } else {   // picnic
      g += tree(f1(10 + 18 * k), hz + 14, f1(18 * k), "#9cc47a") + tree(f1(10 + 56 * k), hz + 4, f1(12 * k), "#8cbc6a") + tree(f1(w - 12 - 22 * k), hz + 16, f1(20 * k), "#8cbc6a") + tree(f1(w - 12 - 62 * k), hz + 6, f1(11 * k), "#9cc47a");
      const ky = top + Math.max(6, Math.min(sky - 70 * k, 40));
      const kx = k > 1.2 ? f1(w * .66) : w - 60;   // a big kite flies clear of the big trees
      g += grow(kx, ky, k, `<path d="M${kx} ${f1(ky)} l10 12 -10 16 -10 -16z" fill="#f6b8c4" stroke="${O}" stroke-width="1.6"/><path d="M${kx} ${f1(ky + 28)} q-6 10 2 18 q6 8 -2 16" fill="none" stroke="${O}" stroke-width="1.2"/>` +
        [38, 50].map((d) => `<path d="M${kx - 2} ${f1(ky + d)} l-4 -2 v4z M${kx - 2} ${f1(ky + d)} l4 -2 v4z" fill="#ffd466" stroke="${O}" stroke-width="1"/>`).join(""));
      if (sky > 90) {   // a far hot-air balloon and a cloud
        const bx = f1(w * (k > 1.2 ? .4 : .24)), by = f1(top + Math.max(26 * k, Math.min(sky * .32, 90)));
        g += grow(bx, by, k, `<path d="M${bx} ${by - 22} c14 0 18 12 12 22 l-8 10 h-8 l-8 -10 c-6 -10 -2 -22 12 -22z" fill="#ffd466" stroke="${O}" stroke-width="1.6"/>` +
          `<path d="M${bx} ${by - 22} c-5 6 -5 22 -4 32 M${bx} ${by - 22} c5 6 5 22 4 32" fill="none" stroke="#ee8a6a" stroke-width="2.4"/>` +
          `<path d="M${bx - 4} ${by + 10} l1 6 M${bx + 4} ${by + 10} l-1 6" stroke="${O}" stroke-width="1"/><rect x="${bx - 4}" y="${by + 15}" width="8" height="6" rx="1.5" fill="#c08a5e" stroke="${O}" stroke-width="1.2"/>`);
        g += k > 1.2 ? cloud(w * .16, top + 16, .62) : cloud(w * .58, top + sky * .3, .62);
      }
    }
    return g;
  }
  // the scene, w x h scene units (h is at least HB). vis: how far down the scene shows above the friend's line (the
  // rest is behind the friend, the box and the table), so the shelves and menus go where they can be seen.
  function sceneSvg(pack, w, h, vis, box, side, wide) {
    h = Math.max(HB, h || HB); vis = vis == null ? h : Math.min(vis, h);
    const dy = h - HB, kmax = wide ? 1.3 : 1.55;
    // how big the scene's things are drawn (2026-12-31, Jaime: "the props have room to be bigger"): up to about half as
    // big again where the room above the friend's line allows (measured as each box opens), usual size where it's tight
    const kOf = (room, per) => Math.max(1, Math.min(kmax, room / per));
    if (pack === "picnic") {   // across the park: far hills and round trees, the life at the two sides
      const hz = Math.min(Math.max(Math.min(vis - 30, h - 50), 96), h - 40);
      return skyView(pack, w, h, hz, 0, kOf(hz, 70));
    }
    const S = SCENE[pack] || SCENE.bento;
    // the noren hangs a little shorter when that lets the shelf beyond show under it
    const nLen = S.hang === "noren" ? Math.max(50, Math.min(84, vis - 58)) : 0, hb = nLen ? nLen + 8 : HANG_B[S.hang] || 60;
    let g = `<rect x="0" y="0" width="${w}" height="${h}" fill="${S.beyond}"/>`, kh = 1;
    if (S.sky) {   // through a window: the hills meet the sky a little above the friend's line
      const hz = Math.max(110, Math.min(vis - 26, h - 40));
      g += skyView(pack, w, h, hz, hb, kOf(hz - hb, 62));
    } else if (BACK[pack] && vis - 8 >= hb + 41.5) {
      // the room beyond, as far as it shows: a back shelf just above the friend's line, a second one higher up when
      // there's a lot of room, and the lunch's menu or wall picture above them, with a round frame either side
      let floor = Math.min(vis - 8, h - 30);
      const ks = kOf(floor - hb - 6, 38);
      kh = Math.max(1, Math.min(ks, 1.3, (vis - 10) / 80));   // what hangs grows too, never down behind the friend's words
      g += `<rect x="0" y="${f1(floor + 30)}" width="${w}" height="${f1(Math.max(0, h - floor - 30))}" fill="${S.shelf}" opacity=".5"/>`;
      const shelves = [floor];
      if (floor - 44 * ks - (hb + 10) >= 170 * ks) { floor -= 92 * ks; shelves.push(floor); }
      shelves.forEach((y, k) => { g += backShelf(pack, 14, w - 14, f1(y), k * 2, ks); });
      // a big screen shows the wall either side of the box too: a short shelf on each side, below the friend's line
      if (box && h - vis >= 150) { const ys = f1(Math.min(h - 50, vis + (h - vis) * .5));
        if (box[0] - 30 >= 80) g += backShelf(pack, 14, box[0] - 16, ys, 1, ks);
        if (w - box[1] - 30 >= 80) g += backShelf(pack, box[1] + 16, w - 14, ys, 3, ks); }
      const top = hb + 12, bot = floor - 46 * ks;
      const r = Math.min(20 * ks, (bot - top) / 2 - 4);
      if (bot - top >= 50) {
        const aw = Math.min(w - 2 * (2 * Math.max(r, 20) + 34), 230 * Math.min(ks, 1.2));
        g += wallArt(pack, w / 2 - aw / 2, top + Math.max(0, (bot - top - 100 * ks) / 2), w / 2 + aw / 2, bot, ks);
        // the round frames sit between the posts and the menu, inside the red lanterns at the two ends
        const sx = Math.max(Math.min(w * .14, w / 2 - aw / 2 - r - 10), S.hang === "lanterns-red" ? w * .1 + 17 * kh + r + 10 : 0);
        if (r >= 12 && sx > 16 + r && sx <= w / 2 - aw / 2 - r - 6) g += badge(pack, f1(sx), f1((top + bot) / 2 + 4), f1(r)) + badge(pack, f1(w - sx), f1((top + bot) / 2 + 4), f1(r));
      } else if (r >= 11) {   // not room for the menu: a row of three little round frames instead
        for (const t of [.3, .5, .7]) g += badge(pack, f1(w * t), f1((top + bot) / 2 + 4), f1(r));
      }
    } else {   // little room: the back shelf with soft bowls (no outlines: the back layer), low behind the box
      g += `<rect x="0" y="${108 + dy}" width="${w}" height="5" fill="${S.shelf}"/>`;
      for (const [x, c] of [[20, "#f3e2c8"], [38, "#e9a89c"], [w - 38, "#cfe0d6"], [w - 18, "#f3e2c8"]]) g += `<path d="M${x - 8} ${100 + dy} h16 q-1 8 -8 8 q-7 0 -8 -8z" fill="${c}"/>`;
    }
    // posts (or open blue shutters), then what hangs, then the ledge with its two things
    const [pc, pl, pd] = S.post;
    if (S.shutters) {
      for (const s of [0, 1]) { const x = s ? w - 2 : -24;
        g += `<rect x="${x}" y="-6" width="26" height="${h + 6}" rx="2" fill="${pc}" stroke="${O}" stroke-width="2"/><rect x="${x + 4}" y="0" width="18" height="${h - 8}" rx="1.5" fill="none" stroke="${pd}" stroke-width="2"/>`;
        for (let y = 10; y < h - 10; y += 10) g += `<path d="M${x + 6} ${y} h14" stroke="${pl}" stroke-width="2.4"/>`; }
    } else {
      const post = (x) => `<rect x="${x - 7}" y="-6" width="14" height="${h + 12}" fill="${pc}" stroke="${O}" stroke-width="2"/>` +
        `<rect x="${x - 5}" y="-4" width="3" height="${h + 8}" fill="${pl}"/><rect x="${x + 3}" y="-4" width="3" height="${h + 8}" fill="${pd}"/>`;
      g += post(0) + post(w);
    }
    if (S.hang === "noren") g += `<rect x="-2" y="-10" width="${w + 4}" height="12" rx="3" fill="${S.rod}" stroke="${O}" stroke-width="2"/><path d="M4 -6.5 H${w - 4}" stroke="#d8a878" stroke-width="1.8"/>`;
    g += hanger(S.hang, w, nLen, kh);
    const [lc, ld] = S.ledge;
    g += `<rect x="-6" y="${h - 4}" width="${w + 12}" height="10" rx="2" fill="${lc}" stroke="${O}" stroke-width="2"/><rect x="-4" y="${h + 3}" width="${w + 8}" height="3" fill="${ld}"/>`;
    // the two things on the ledge stand beside the box: as big as the room between the post and the box allows
    const ke = side ? kOf(side - 18, 28) : 1, ex = f1(11 + 15 * ke);
    g += grow(ex, h - 4, ke, LEDGE[S.ends[0]](ex, h - 4)) + grow(w - ex, h - 4, ke, LEDGE[S.ends[1]](w - ex, h - 4));
    return g;
  }

  // ---------------- under the table things: a trivet, saucer or coaster, or just a flat shadow ----------------
  function base(name, pack, w) {
    const rx = f1(w * .42);
    if (name === "teapot") return `<ellipse cx="3" cy="4" rx="${f1(w * .42 + 4)}" ry="7" fill="${O}" opacity=".14"/><ellipse rx="${rx}" ry="7.5" fill="#e6c27e" stroke="${O}" stroke-width="2"/>` +
      `<ellipse rx="${f1(w * .3)}" ry="5.2" fill="none" stroke="#c89a52" stroke-width="1.4"/><ellipse rx="${f1(w * .18)}" ry="3" fill="none" stroke="#c89a52" stroke-width="1.4"/><path d="M${f1(-w * .21)} -4.2 q${f1(w * .13)} -1.6 ${f1(w * .25)} -1" fill="none" stroke="#f3dcaa" stroke-width="1.6"/>`;
    if (name === "tea-bowl" || name === "teacup") {
      const [c, top, hi] = pack === "dessert" ? ["#f6dce2", "#fbeef0", "#fffaf3"] : pack === "kbbq" ? ["#d9d6df", "#efedf3", "#fbfaff"] : ["#a8693f", "#bf7f4f", "#d99b68"];
      const r2 = f1(w * .5);
      return `<ellipse cx="3" cy="4" rx="${f1(w * .5 + 3)}" ry="6" fill="${O}" opacity=".14"/><ellipse rx="${r2}" ry="6.4" fill="${c}" stroke="${O}" stroke-width="2"/>` +
        `<ellipse cy="-1.2" rx="${f1(w * .39)}" ry="4" fill="${top}"/><path d="M${f1(-w * .3)} -2.6 q${f1(w * .15)} -1.6 ${f1(w * .25)} -1.2" fill="none" stroke="${hi}" stroke-width="1.4"/>`;
    }
    if (name === "mug" || name === "drink-glass") {   // a round cork or paper coaster
      const c = { comfort: "#ffb0a0", fair: "#9cc9ea", breakfast: "#e6c27e", picnic: "#f6d2c8", taco: "#e6c27e", viet: "#c9b18a" }[pack] || "#e6c27e";
      return `<ellipse cx="3" cy="3.5" rx="${f1(w * .5 + 3)}" ry="5.6" fill="${O}" opacity=".14"/><ellipse rx="${f1(w * .5)}" ry="5.6" fill="${c}" stroke="${O}" stroke-width="2"/><ellipse rx="${f1(w * .36)}" ry="3.6" fill="none" stroke="#fbf3e6" stroke-width="1.4" opacity=".8"/>`;
    }
    return `<ellipse cx="2" cy="1" rx="${f1(w * .46)}" ry="4.2" fill="${O}" opacity=".14"/>`;
  }
  // the cloth or placemat under the box: [cloth, border band, stitch, fringe]
  const MAT = {
    bento: ["#f4e4c6", "#d9574c", "#e8c069", 1], comfort: ["#fffaf3", "#ff8f73", "#ffd45e", 0], fair: ["#fff0c2", "#ee6c5e", "#8fd3bd", 0],
    breakfast: ["#f2f7fb", "#9cc9ea", "#ffd45e", 1], picnic: ["#f8ddd2", "#e9846f", "#fffaf3", 1], kbbq: ["#efe6da", "#3f6f8f", "#e8c069", 0],
    dimsum: ["#f6ecd8", "#c0563b", "#e8c069", 0], taco: ["#fbe7cf", "#5b84b8", "#ffd466", 1], viet: ["#efe3c2", "#5f9a8a", "#e8c060", 0],
    italian: ["#fbf6ea", "#5b84b8", "#f2d488", 1], dessert: ["#fbf3e6", "#f6b8c4", "#9fd6c2", 0],
  };
  function matSvg(pack, x0, y0, x1, y1, shY) {
    const [cl, band, st, fr] = MAT[pack] || MAT.bento;
    let t = `<rect x="${f1(x0 + 3)}" y="${f1(y0 + 4)}" width="${f1(x1 - x0)}" height="${f1(y1 - y0)}" rx="5" fill="${O}" opacity=".12"/>`;
    if (fr) for (let y = y0 + 6; y < y1 - 2; y += 6) t += `<path d="M${f1(x0 - 8)} ${f1(y)} h8 M${f1(x1)} ${f1(y)} h8" stroke="${cl}" stroke-width="2.2" stroke-linecap="round"/>`;
    t += `<rect x="${f1(x0)}" y="${f1(y0)}" width="${f1(x1 - x0)}" height="${f1(y1 - y0)}" rx="4" fill="${cl}" stroke="${O}" stroke-width="2"/>`;
    t += `<rect x="${f1(x0 + 7)}" y="${f1(y0 + 7)}" width="${f1(x1 - x0 - 14)}" height="${f1(y1 - y0 - 14)}" rx="2" fill="none" stroke="${band}" stroke-width="5"/>`;
    t += `<rect x="${f1(x0 + 13)}" y="${f1(y0 + 13)}" width="${f1(x1 - x0 - 26)}" height="${f1(y1 - y0 - 26)}" rx="1" fill="none" stroke="${st}" stroke-width="1.4" stroke-dasharray="4 3"/>`;
    // the box's own flat shadow on the mat
    if (shY != null) t += `<rect x="${f1(x0 + 30)}" y="${f1(shY - 2)}" width="${f1(x1 - x0 - 50)}" height="10" rx="5" fill="${O}" opacity=".12"/>`;
    return t;
  }

  // ---------------- the table things ----------------
  const boxes = {};   // prop:variant -> its drawn box [x0, y0, x1, y1] in its 40-unit box (base point 0, 0)
  function bboxOf(name, v) {
    const key = name + ":" + v;
    if (boxes[key]) return boxes[key];
    const P = window.HOUSE_PROPS;
    if (!P || !P.info(name)) return null;
    const ns = "http://www.w3.org/2000/svg", svg = document.createElementNS(ns, "svg");
    svg.setAttribute("width", "40"); svg.setAttribute("height", "40"); svg.setAttribute("viewBox", "-20 -40 40 40");
    svg.style.cssText = "position:absolute;left:-9999px;top:0;visibility:hidden";
    svg.innerHTML = P.svg(name, { variant: v });
    document.body.appendChild(svg);
    let b; try { b = svg.getBBox(); } catch (e) { b = null; }
    svg.remove();
    if (!b || !b.width) return null;
    // the outline's half-width beyond the path
    return (boxes[key] = [b.x - 1, b.y - 1, b.x + b.width + 1, Math.max(b.y + b.height, 0)]);
  }
  const doily = (w) => {
    let d = "";
    const n = 18, rx = w / 2, ry = Math.max(3, w * .09);
    for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, x = Math.cos(a) * rx, y = Math.sin(a) * ry; d += (i ? "L" : "M") + f1(x) + " " + f1(y); }
    let holes = "";
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; holes += `<ellipse cx="${f1(Math.cos(a) * rx * .72)}" cy="${f1(Math.sin(a) * ry * .62)}" rx="${f1(Math.max(1.2, w * .02))}" ry="${f1(Math.max(.8, ry * .16))}" fill="#e6d3bd"/>`; }
    return `<path d="${d}Z" fill="#fbf3e6" stroke="#d9c3a6" stroke-width="1.6" stroke-linejoin="round"/>` +
      `<ellipse rx="${f1(rx * .82)}" ry="${f1(ry * .76)}" fill="none" stroke="#e6d3bd" stroke-width="1.2" stroke-dasharray="3 3"/>${holes}`;
  };

  // ---------------- laying the table out ----------------
  let pack = null, layer = null, placed = [];
  const $ = (id) => document.getElementById(id);
  const docRect = (el) => { if (!el || el.hidden || !el.getClientRects().length) return null; const r = el.getBoundingClientRect(); if (!r.width && !r.height) return null; return [r.left + scrollX, r.top + scrollY, r.right + scrollX, r.bottom + scrollY]; };
  const pad = (r, p) => r && [r[0] - p, r[1] - p, r[2] + p, r[3] + p];
  const hits = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
  // what the table things must keep clear of: every button, word, the box, the tray, the photo string
  function blockers() {
    const list = [];
    const add = (el, p) => { const r = docRect(el); if (r) list.push(pad(r, p)); };
    add(document.querySelector(".hf"), 8); add($("photos"), 8);
    const g = $("game");
    if (g) for (const sel of [".strip", "#boxline", "#board", "#tray", ".controls"]) add(g.querySelector(sel), sel === "#board" ? 16 : 10);
    // the hint line: the words can grow to two lines, so its whole width and two lines' height
    const h = docRect($("hint"));
    if (h) { const lh = parseFloat(getComputedStyle($("hint")).fontSize) * 1.3 * 2; list.push(pad([h[0], h[1], h[2], Math.max(h[3], h[1] + lh)], 10)); }
    return list;
  }
  // the phone's home bar: env(safe-area-inset-bottom), read off a probe
  let probe = null;
  function safeBottom() {
    if (!probe) { probe = document.createElement("div"); probe.style.cssText = "position:fixed;left:0;bottom:0;width:0;height:env(safe-area-inset-bottom, 0px);visibility:hidden;pointer-events:none"; document.body.appendChild(probe); }
    return probe.getBoundingClientRect().height || 0;
  }

  function show(p) {
    if (!SET[p]) p = "bento";
    const wall = $("wall");
    if (pack !== p && wall) wall.innerHTML = wallSvg(p);
    pack = p;
    layer = layer || $("setting");
    if (layer) layer.hidden = false;
  }
  function hide() {
    if (pack && $("wall") && window.ART) $("wall").innerHTML = ART.wall();
    pack = null; placed = [];
    if (layer) { layer.hidden = true; layer.innerHTML = ""; }
  }

  function place() {
    if (!pack || !layer || $("game").hidden) return;
    const T = SET[pack], board = docRect($("board"));
    if (!board) return;
    layer.style.height = "0px";
    const W = document.documentElement.clientWidth, H = Math.max(document.documentElement.scrollHeight, innerHeight);
    layer.style.height = H + "px";
    // the table's back edge runs behind the lower half of the box, as on the win show's table
    const tableY = Math.round(board[1] + (board[3] - board[1]) * .55);
    const tableH = H - tableY + 20;
    const g = $("game"), ui = ["#tray", ".controls", "#hint"].map((q) => docRect(g.querySelector(q))).filter(Boolean);
    const hintR = docRect($("hint")), hintText = hintR && [Math.max(hintR[0], W / 2 - 200), hintR[1], Math.min(hintR[2], W / 2 + 200), hintR[3]];
    const holes = [docRect(g.querySelector(".controls")), hintText, docRect($("board"))].filter(Boolean).map((r) => [r[0] - 10, r[1] - tableY - 8, r[2] + 10, r[3] - tableY + 8]);
    // the backdrop (2026-12-31): the game sits at the bottom of the screen now, so the lunch's scene runs from just
    // under the title (and the photo string, where it shows) all the way down to the table, as wide as the screen
    let html = "";
    const wide = W >= 700 && innerHeight >= 600;
    const head = [docRect(document.querySelector(".hf")), docRect($("photos"))].filter(Boolean), pT0 = Math.max(0, ...head.map((r) => r[3])) + (wide ? 14 : 0), pB = tableY - 18;
    // what shows of the scene: down to the friend's line or the box's name, whichever is higher
    const over = [docRect(g.querySelector(".strip")), docRect($("boxline"))].filter(Boolean), visY = Math.min(pB, ...over.map((r) => r[1]));
    if (pB - pT0 >= 60) {
      const s0 = wide ? 1.3 : Math.max(.88, Math.min(1, W / 400));
      const s = (pB - pT0) / s0 >= HB ? s0 : Math.max(.6, (pB - pT0) / HB), ph = Math.max(HB, (pB - pT0) / s), pT = pB - ph * s, cx = (board[0] + board[2]) / 2;
      const half = wide ? W / 2 - 14 : Math.min(W / 2 - 14, (board[2] - board[0]) / 2 + 150), pL = cx - half, pw = 2 * half / s;
      html += `<svg class="scene" width="${W}" height="${f1(pB + 12)}" viewBox="0 0 ${W} ${f1(pB + 12)}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" style="position:absolute;left:0;top:0;overflow:visible">` +
        `<g transform="translate(${f1(pL)} ${f1(pT)}) scale(${f1(s * 1000) / 1000})" stroke-linejoin="round" stroke-linecap="round">${sceneSvg(pack, pw, ph, (visY - pT) / s, wide ? [(board[0] - 8 - pL) / s, (board[2] + 8 - pL) / s] : null, (board[0] - 8 - pL) / s, wide)}</g></svg>`;
    }
    // the cloth under the box, and the box's own flat shadow on it
    const bxs = $("board").querySelector(".bx svg"), bh = bxs && +bxs.getAttribute("data-bh"), vb = bxs && (bxs.getAttribute("viewBox") || "").split(/\s+/).map(Number);
    const bH = board[3] - board[1], shY = bh && vb && vb[3] ? board[1] + (bh - 8) / vb[3] * bH - tableY : null;
    const mat = matSvg(pack, board[0] - 26, board[1] + bH * .62 - tableY, board[2] + 26, board[3] + 10 - tableY, shY);
    html += `<div class="table" style="top:${tableY}px;height:${tableH}px">${tableSvg(T, W, tableH, holes, mat, hintR ? (hintR[1] + hintR[3]) / 2 - tableY : null)}</div>`;
    // the table things: biggest first, near the box, the second on the other side from the first
    const block = blockers(), big = W >= 700 && innerHeight >= 700, cell = parseFloat(getComputedStyle($("board")).getPropertyValue("--cell")) || 60;
    const maxS = Math.round(Math.min(big ? 124 : 80, cell * 1.3)), minS = big ? 56 : 40;
    // 16 px clear of the screen's edges; and never stranded far below everything else on a tall phone
    const uiBottom = Math.max(board[3], ...ui.map((r) => r[3]));
    const left = 16, right = W - 16, bottom = Math.min(H - 16 - safeBottom(), uiBottom + (big ? 190 : 130));
    placed = [];
    for (const [name, v, scale = 1] of T.props) {
      const bb = bboxOf(name, v);
      if (!bb) continue;
      let best = null;
      for (let s = Math.round(maxS * scale); s >= Math.round(minS * scale); s -= 4) {
        const k = s / 40, w0 = bb[0] * k, w1 = bb[2] * k, h0 = bb[1] * k;
        for (let y = bottom; y >= tableY + 12 + s * .15; y -= 6) {
          for (let x = left - w0; x + w1 <= right; x += 6) {
            const r = [x + w0, y + h0, x + w1, y];
            if (block.some((b) => hits(r, b))) continue;
            if (placed.some((q) => hits(r, pad(q.r, big ? 22 : 14)))) continue;
            // side by side, never one stacked above another
            if (placed.some((q) => r[0] < q.r[2] + 6 && r[2] > q.r[0] - 6)) continue;
            // near the box (props hug it) and big; the second thing goes to the other side of the box from the first
            const dx = Math.max(0, board[0] - r[2], r[0] - board[2]), dy = Math.max(0, r[1] - board[3], board[1] - r[3]);
            // and spread out: the first towards the left, the second the right, a third in the middle
            const want = [.2, .8, .5][placed.length] * W;
            let score = s * 3 - Math.hypot(dx, dy) * .3 - Math.abs(y - board[3]) * .05 - Math.abs(x - want) * .18;
            // things on one table stand on one line where they can
            if (placed.length) score -= Math.min(...placed.map((q) => Math.abs(q.y - y))) * .25;
            if (!best || score > best.score) best = { score, x, y, s, r };
          }
        }
        if (best && best.s - s >= 16) break;   // nothing smaller can beat a spot this much bigger
      }
      if (!best) continue;
      placed.push(Object.assign(best, { name, v }));
    }
    // a thing alone below everything, while the others stand beside the box, looks dropped: leave it out
    const low = placed.filter((q) => q.r[1] > uiBottom);
    if (low.length === 1 && placed.length > 1) placed = placed.filter((q) => q !== low[0]);
    const P = window.HOUSE_PROPS;
    for (const q of placed) {
      const under = T.under === "doily" ? `<svg class="under" width="${f1(q.r[2] - q.r[0] + 16)}" height="20" viewBox="${f1(-(q.r[2] - q.r[0] + 16) / 2)} -10 ${f1(q.r[2] - q.r[0] + 16)} 20" style="left:${f1((q.r[0] + q.r[2]) / 2 - (q.r[2] - q.r[0] + 16) / 2)}px;top:${f1(q.y - 10)}px">${doily(q.r[2] - q.r[0] + 12)}</svg>` : "";
      const bw = (q.r[2] - q.r[0]) * (q.name === "teapot" ? 1.12 : 1), bW = bw + 24, cxq = (q.r[0] + q.r[2]) / 2;
      const seat = T.under ? "" : `<svg class="under seat" width="${f1(bW)}" height="26" viewBox="${f1(-bW / 2)} -13 ${f1(bW)} 26" style="left:${f1(cxq - bW / 2)}px;top:${f1(q.y - 15)}px">${base(q.name, pack, bw)}</svg>`;
      html += under + seat + `<svg class="prop" data-prop="${q.name}:${q.v}" width="${q.s}" height="${q.s}" viewBox="-20 -40 40 40" style="left:${f1(q.x - q.s / 2)}px;top:${f1(q.y - q.s)}px">${P.svg(q.name, { variant: q.v })}</svg>`;
    }
    layer.innerHTML = html;
    underCard();
  }
  // after a move: a tray that grew taller (foods taken back out) can push the buttons onto a table thing
  function check() {
    if (!pack || !placed.length) return;
    const block = blockers();
    if (placed.some((q) => block.some((b) => hits(q.r, b)))) place();
  }
  // the win card (over the middle of the box) and the Next box button (in the corner after "Admire it") come and go:
  // anything they would cover steps out of sight until they close
  function underCard() {
    const over = [docRect($("endCard")), docRect($("miniNext"))].filter(Boolean).map((r) => pad(r, 10));
    layer && layer.querySelectorAll(".prop, .under").forEach((el) => { const r = docRect(el); el.style.visibility = r && over.some((c) => hits(r, c)) ? "hidden" : ""; });
  }
  if (window.MutationObserver) for (const id of ["endCard", "miniNext"]) { const c = $(id); if (c) new MutationObserver(() => requestAnimationFrame(underCard)).observe(c, { attributes: true, attributeFilter: ["hidden", "style"] }); }
  addEventListener("resize", () => { if (pack) requestAnimationFrame(place); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (pack) place(); });
  return { show, hide, place, check, SET, wallSvg };
})();
