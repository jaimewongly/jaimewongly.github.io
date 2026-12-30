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
    bento:     { wall: "#f8ecda", mc: "#f1d5cc", motif: "sakura",   table: ["#ecd3a6", "#d2ae78", "#f5e3c2"], tex: "grain",   props: [["teapot", 2], ["tea-bowl", 0]] },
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
  function tableSvg(T, w, h, holes) {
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
        `<rect y="30" width="${w}" height="${Math.max(0, h - 30)}" fill="url(#${p})" mask="url(#${mk})"/></svg>`;
    }
    // the back edge: a deep line, a light lip, then the top (a diner table gets a chrome rim instead of the lip)
    edge = T.edge === "chrome"
      ? `<rect y="0" width="${w}" height="12" fill="#d6d4dc"/><rect y="2" width="${w}" height="3.5" fill="#eceaf0"/><rect y="8" width="${w}" height="4" fill="#b4b0be"/><path d="M0 1 H${w} M0 12.5 H${w}" stroke="${O}" stroke-width="2"/>`
      : `<rect y="0" width="${w}" height="3" fill="${deep}"/><rect y="3" width="${w}" height="6" fill="${light}"/>`;
    const hem = T.tex === "linen" ? `<path d="M0 22 H${w}" stroke="${deep}" stroke-width="2" stroke-dasharray="9 7" stroke-linecap="round" opacity=".8"/>` : "";
    return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" style="position:absolute;left:0;top:0">` +
      `<defs><pattern id="${p}" width="${tx.w}" height="${tx.h}" patternUnits="userSpaceOnUse" x="0" y="12">${tx.g}</pattern>${mask}</defs>` +
      `<rect width="${w}" height="${h}" fill="${top}"/><rect y="18" width="${w}" height="${Math.max(0, h - 18)}" fill="url(#${p})" mask="url(#${mk})"/>${hem}${edge}</svg>`;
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
    let html = `<div class="table" style="top:${tableY}px;height:${tableH}px">${tableSvg(T, W, tableH, holes)}</div>`;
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
      html += under + `<svg class="prop" data-prop="${q.name}:${q.v}" width="${q.s}" height="${q.s}" viewBox="-20 -40 40 40" style="left:${f1(q.x - q.s / 2)}px;top:${f1(q.y - q.s)}px">${P.svg(q.name, { variant: q.v })}</svg>`;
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
