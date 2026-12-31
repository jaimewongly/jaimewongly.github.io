/* Pudding & Co. drawings (the swappable look, with js/theme.js): flat colour, one brown outline, no gradients.
 * A light daytime patisserie: the shop room (its colours all from ICING_THEME.shop, so another shop can be swapped
 * in), a marble counter, the cake in a gentle 3/4 view on a footed stand (an iced top, a piped rim, glaze drips or a
 * cream side, a fluted tart shell or an entremet's layers), the order card clipped to a brass rail, the stencil
 * cards and the win's finishing toppings. Textures are flat-colour flecks (patterns of dots and dashes).
 * The game code only calls these functions; a new art direction can redraw any of them. */
window.ART = (function () {
  "use strict";
  const f2 = ICING.f2;
  const TH = window.ICING_THEME, C = TH.paint;
  const OL = C.ink;
  const shop = () => window.ICING_THEME.shop;   // read each time, so a swapped shop palette takes effect
  const SQ = 0.6;                               // the 3/4 view: the top's height / width
  let uid = 0;
  const nid = (p) => `${p}${++uid}`;
  const flav = (p) => ICING.flavourOf(p);
  const colOf = (p, s) => ICING.sugarOf(p, s).c;

  /* ---------- little helpers ---------- */
  const hexRGB = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const lum = (h) => { const [r, g, b] = hexRGB(h); return 0.3 * r + 0.59 * g + 0.11 * b; };
  // a tone of a colour: amt > 0 mixes toward a warm cream, amt < 0 toward a deep cocoa (never pure white or black)
  function tone(h, amt) {
    const a = hexRGB(h), t = amt > 0 ? [252, 248, 238] : [40, 24, 16], k = Math.abs(amt);
    return "#" + a.map((v, i) => Math.round(v + (t[i] - v) * k).toString(16).padStart(2, "0")).join("");
  }
  function rnd(seed) { let a = seed >>> 0; return () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; }; }
  const line = (d, col, w, extra = "") => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
  const shape = (d, fill, w = 2, extra = "") => `<path d="${d}" fill="${fill}" stroke="${OL}" stroke-width="${w}" stroke-linejoin="round" ${extra}/>`;
  const NS = 'vector-effect="non-scaling-stroke"';

  /* ---------- one layer of sugar ----------
   * the outline, then the sugar over it (so only the outer half of the line shows), then its dusted speckle */
  function layer(g, col, opt = {}) {
    const F = g.fills.map((f) => `<path d="${f.d}" fill-rule="${f.rule || "nonzero"}"/>`).join("");
    const ow = opt.ns ? `stroke-width="3.4" ${NS}` : `stroke-width="${ICING.OUT}"`;
    let s = `<g fill="${OL}" stroke="${OL}" ${ow} stroke-linejoin="round">${F}</g>`;
    s += (g.lines || []).map((l) => `<path d="${l.d}" fill="none" stroke="${OL}" stroke-width="${f2(l.w + ICING.OUT)}" stroke-linecap="round" stroke-linejoin="round"/>`).join("");
    s += `<g fill="${col}">${F}</g>`;
    s += (g.lines || []).map((l) => `<path d="${l.d}" fill="none" stroke="${col}" stroke-width="${l.w}" stroke-linecap="round" stroke-linejoin="round"/>`).join("");
    if (opt.tex) s += `<g fill="url(#${opt.tex})">${F}</g>`;
    return s;
  }

  /* ---------- textures: flat flecks as SVG patterns ---------- */
  // dots: [x, y, r, colour]; dashes: [x, y, len, angle, width, colour]
  function pattern(id, w, h, items) {
    let s = `<pattern id="${id}" patternUnits="userSpaceOnUse" width="${w}" height="${h}">`;
    items.forEach((it) => {
      if (it[0] === "c") s += `<circle cx="${f2(it[1])}" cy="${f2(it[2])}" r="${f2(it[3])}" fill="${it[4]}"/>`;
      else if (it[0] === "l") { const [, x, y, L, a, wd, col] = it, dx = Math.cos(a) * L / 2, dy = Math.sin(a) * L / 2; s += `<path d="M${f2(x - dx)} ${f2(y - dy)}L${f2(x + dx)} ${f2(y + dy)}" stroke="${col}" stroke-width="${wd}" stroke-linecap="round"/>`; }
      else if (it[0] === "p") s += `<path d="${it[1]}" fill="${it[2] || "none"}" stroke="${it[3] || "none"}" stroke-width="${it[4] || 1}" stroke-linecap="round"/>`;
    });
    return s + "</pattern>";
  }
  // scatter n items in a w x h tile (a fixed seed, so every cake of a flavour looks the same)
  function scatter(seed, n, w, h, make) { const r = rnd(seed), out = []; for (let i = 0; i < n; i++) out.push(make(r() * w, r() * h, r, i)); return out; }
  // a texture for a fill colour: kind, the colour under it, a scale (1 = cake units on the top, ~0.45 for px on a side)
  function texItems(kind, col, sc, F) {
    const dk = tone(col, -0.12), dk2 = tone(col, -0.2), lt = tone(col, 0.22);
    switch (kind) {
      case "speckle": return [40 * sc, 40 * sc, scatter(11, 12, 40 * sc, 40 * sc, (x, y, r, i) => ["c", x, y, (0.8 + r() * 0.8) * sc, i % 3 ? dk : lt])];
      case "vanilla": return [44 * sc, 44 * sc, scatter(21, 9, 44 * sc, 44 * sc, (x, y, r, i) => i % 3 === 2 ? ["c", x, y, 0.75 * sc, "#5a3a26"] : ["l", x, y, (2 + r() * 1.6) * sc, r() * 3, 0.9 * sc, "#4a3020"])];
      case "tea": return [40 * sc, 40 * sc, scatter(31, 10, 40 * sc, 40 * sc, (x, y, r, i) => ["l", x, y, (1.6 + r() * 1.4) * sc, r() * 3, 1.1 * sc, i % 2 ? "#5a4636" : "#7a6450"])];
      case "cocoa": return [30 * sc, 30 * sc, scatter(41, 16, 30 * sc, 30 * sc, (x, y, r, i) => ["c", x, y, (0.55 + r() * 0.8) * sc, i % 4 ? "#a8805e" : "#8a5e40"])];
      case "coconut": return [40 * sc, 40 * sc, scatter(51, 12, 40 * sc, 40 * sc, (x, y, r, i) => ["l", x, y, (2.4 + r() * 1.8) * sc, r() * 3, 1.2 * sc, i % 2 ? dk : tone(col, -0.07)])];
      case "zest": return [40 * sc, 40 * sc, scatter(61, 10, 40 * sc, 40 * sc, (x, y, r, i) => ["l", x, y, (1.6 + r() * 1.2) * sc, r() * 3, 1.1 * sc, i % 3 ? "#e3c35a" : "#d8a838"])];
      case "curd": return [40 * sc, 40 * sc, scatter(71, 9, 40 * sc, 40 * sc, (x, y, r) => ["c", x, y, (0.9 + r() * 0.9) * sc, lt])];
      case "salt": return [44 * sc, 44 * sc, scatter(81, 7, 44 * sc, 44 * sc, (x, y, r) => { const s2 = (1 + r()) * sc, a = r() * 3; return ["p", `M${f2(x)} ${f2(y - s2)}L${f2(x + s2)} ${f2(y)}L${f2(x)} ${f2(y + s2 * 0.8)}L${f2(x - s2 * 0.9)} ${f2(y)}Z`, "#f6efe0"]; })];
      case "sesame": return [36 * sc, 36 * sc, scatter(91, 14, 36 * sc, 36 * sc, (x, y, r, i) => { const a = r() * 6.28, L = 2.2 * sc, c = Math.cos(a) * L, q = Math.sin(a) * L; return ["p", `M${f2(x - c)} ${f2(y - q)}Q${f2(x - q * 0.7)} ${f2(y + c * 0.7)} ${f2(x + c)} ${f2(y + q)}Q${f2(x + q * 0.7)} ${f2(y - c * 0.7)} ${f2(x - c)} ${f2(y - q)}Z`, i % 3 ? "#2e2a28" : "#d8ccb4"]; })];
      case "vermicelli": { const w = 24 * sc, h = 7 * sc, items = [];
        for (let row = 0; row < 2; row++) { const y = h * 0.25 + row * h * 0.5, o = row * w * 0.25; let d = `M${f2(-w * 0.25 + o)} ${f2(y)}`; for (let x = -w * 0.25; x < w * 1.25; x += w / 4) d += `q${f2(w / 16)} ${f2(-h * 0.22)} ${f2(w / 8)} 0t${f2(w / 8)} 0`; items.push(["p", d, "none", row ? dk : dk2, 1.1 * sc]); }
        return [w, h, items]; }
      case "shavings": return [22 * sc, 18 * sc, scatter(101, 7, 22 * sc, 18 * sc, (x, y, r, i) => ["p", `M${f2(x - 3 * sc)} ${f2(y)}q${f2(3 * sc)} ${f2(-3 * sc)} ${f2(6 * sc)} 0`, "none", i % 2 ? (F.P.sideHi || lt) : dk, 1.6 * sc])];
      case "crumb": return [24 * sc, 24 * sc, scatter(111, 10, 24 * sc, 24 * sc, (x, y, r, i) => ["c", x, y, (0.8 + r() * 0.9) * sc, i % 3 ? dk : lt])];
      case "pores": return [16 * sc, 12 * sc, scatter(121, 6, 16 * sc, 12 * sc, (x, y, r, i) => ["c", x, y, (0.7 + r() * 0.7) * sc, i % 3 ? dk : tone(col, -0.06)])];
      case "powder": return [30, 30, scatter(131, 9, 30, 30, (x, y, r, i) => ["c", x, y, 0.75 + r() * 0.7, lum(col) > 120 ? (i % 2 ? dk : tone(col, -0.07)) : (i % 2 ? lt : tone(col, 0.12))])];
    }
    return null;
  }
  // every pattern a cake needs, in one <defs>: the top's texture, the side's, the sponge pores and each sugar's speckle
  function defs(p) {
    const F = flav(p), P = F.P, tag = nid("t"), ids = { sug: [] };
    let s = "<defs>";
    const add = (key, kind, col, sc) => { const t = texItems(kind, col, sc, F); if (!t) return null; const id = `${tag}${key}`; s += pattern(id, t[0], t[1], t[2]); return id; };
    if (F.tex.top && !["sheen", "apple", "none"].includes(F.tex.top)) ids.top = add("top", F.tex.top, P.top, 1);
    if (F.tex.top === "apple" || F.tex.top === "sheen") ids.top = add("top", "curd", P.top, 1.2);
    const sideKind = F.style === "tart" ? "crumb" : F.tex.side;
    if (sideKind && sideKind !== "none") ids.side = add("side", sideKind, F.style === "tart" ? P.crust : P.side, 0.5);
    ids.crust = add("crust", "crumb", P.crust, 0.6);
    (P.layers || []).forEach(([c, , kind], i) => { if (kind) ids["L" + i] = add("L" + i, kind, c, 0.55); });
    F.sugars.forEach((sg, i) => { ids.sug[i] = add("s" + i, "powder", sg.c, 1); });
    return { svg: s + "</defs>", ids };
  }

  /* ---------- the cake, flat from above (the order card, the peek, the gallery) ---------- */
  function cakeTop(p, list, opt = {}) {
    const F = flav(p), P = F.P, cg = ICING.cakeGeom(p.cake), id = nid("ck");
    let s = "";
    if (p.cake === "tart") {
      s += `<path d="${cg.outer}" fill="${P.crust}" stroke="${OL}" stroke-width="3.2" stroke-linejoin="round"/>`;
      s += `<circle r="91" fill="none" stroke="${P.crustD}" stroke-width="2.4"/>`;
    } else {
      s += `<path d="${cg.surface}" fill="${P.pipe}" stroke="${OL}" stroke-width="16" stroke-linejoin="round"/><path d="${cg.surface}" fill="none" stroke="${P.pipe}" stroke-width="10" stroke-linejoin="round"/>`;
    }
    s += `<clipPath id="${id}"><path d="${cg.surface}"/></clipPath><path d="${cg.surface}" fill="${P.top}"/>`;
    s += `<g clip-path="url(#${id})">`;
    list.forEach((i, n) => { s += `<g class="lay" data-s="${i}" data-n="${n}">${layer(ICING.geom(p.st[i]), colOf(p, p.st[i]))}</g>`; });
    s += `</g><path d="${cg.surface}" fill="none" stroke="${OL}" stroke-width="${opt.edge || 3.2}" stroke-linejoin="round"/>`;
    return s;
  }
  // a stencil card's picture: the stencil's own shape in its sugar, cropped to where it sits on the cake
  // (on a chip in the layers row, the sugar sits on the cake's own colour)
  function cardPic(p, i, box, onCake) {
    const cg = ICING.cakeGeom(p.cake), id = nid("cc");
    const x0 = Math.min(box[0], -12), y0 = Math.min(box[1], -12), x1 = Math.max(box[2], 12), y1 = Math.max(box[3], 12), w = x1 - x0, h = y1 - y0, m = Math.max(w, h) * 0.1 + 6, side = Math.max(w, h) + m * 2;
    const vx = (x0 + x1) / 2 - side / 2, vy = (y0 + y1) / 2 - side / 2, top = flav(p).P.top;
    const surf = onCake ? `<path d="${cg.surface}" fill="${top}" stroke="${OL}" stroke-width="${f2(side / 34)}"/>` : `<path d="${cg.surface}" fill="#efe6d6" stroke="#dccab1" stroke-width="${f2(side / 50)}"/><circle r="${f2(side / 40)}" fill="#dccab1"/>`;
    return `<svg viewBox="${f2(vx)} ${f2(vy)} ${f2(side)} ${f2(side)}" aria-hidden="true"><clipPath id="${id}"><path d="${cg.surface}"/></clipPath>` +
      `${surf}<g clip-path="url(#${id})">${layer(ICING.geom(p.st[i]), colOf(p, p.st[i]))}</g></svg>`;
  }

  /* ---------- the cake in 3/4, on its footed stand ----------
   * Drawn with the middle of its top at (0, 0); k = pixels per cake unit. Returns the parts so the game can find
   * the layers (class "lays") for its dust and lift animations. */
  function frontChain(pts) {
    // the front (lower) half of the outline, left to right
    let iL = 0, iR = 0;
    pts.forEach(([x, y], i) => { if (x - y * 1e-3 < pts[iL][0] - pts[iL][1] * 1e-3) iL = i; if (x + y * 1e-3 > pts[iR][0] + pts[iR][1] * 1e-3) iR = i; });
    const n = pts.length, walk = (a, b, dir) => { const out = []; for (let i = a; ; i = (i + dir + n) % n) { out.push(pts[i]); if (i === b) break; } return out; };
    const A = walk(iL, iR, 1), B = walk(iL, iR, -1), mean = (c) => c.reduce((t, q) => t + q[1], 0) / c.length;
    return mean(A) > mean(B) ? [A, B] : [B, A];
  }
  const pl = (pts, dy = 0) => pts.map(([x, y]) => `${f2(x)} ${f2(y + dy)}`).join("L");
  function band(chain, a, b) { return `M${pl(chain, a)}L${pl(chain.slice().reverse(), b)}Z`; }

  function cake3q(p, list, o) {
    const F = flav(p), P = F.P, k = o.k, s1 = k / 1.08, ids = o.ids || { sug: [] }, kind = p.cake, tart = kind === "tart";
    const cg = ICING.cakeGeom(kind);
    const pts = cg.pts(tart ? 336 : 180).map(([x, y]) => [x * k, y * k * SQ]);
    const [front, back] = frontChain(pts);
    const side = (tart ? 20 : 31.5) * s1, ext = Math.max(...pts.map((q) => Math.abs(q[0])));
    let s = "";
    // the stand: a foot and stem, a plate with a lace edge, at the same 3/4 tilt as the cake
    // (o.stem: the stem's drop to the foot; the shop counter uses a slightly shorter one so the stand sits lower)
    const pr = ext + 18 * s1, pry = pr * SQ, py = side + 6 * s1, sd = (o.stem || 24) * s1, sq = sd * (2 / 3);
    s += `<path d="M${f2(-24 * s1)} ${f2(py + pry * 0.9)}Q${f2(-16 * s1)} ${f2(py + pry + sq)} ${f2(-38 * s1)} ${f2(py + pry + sd)}H${f2(38 * s1)}Q${f2(16 * s1)} ${f2(py + pry + sq)} ${f2(24 * s1)} ${f2(py + pry * 0.9)}Z" fill="${P.stand}" stroke="${OL}" stroke-width="2.4" stroke-linejoin="round"/>`;
    s += `<ellipse cy="${f2(py + pry + sd)}" rx="${f2(48 * s1)}" ry="${f2(8 * s1)}" fill="${P.standD}" stroke="${OL}" stroke-width="2.4"/>`;
    s += `<g transform="translate(0 ${f2(py)}) scale(1 ${SQ})"><path d="${lacePath(pr + 4 * s1, 40, 2.4 * s1)}" fill="${P.standLace}" stroke="${OL}" stroke-width="2.2" ${NS}/><circle r="${f2(pr)}" fill="${P.stand}" stroke="${OL}" stroke-width="2.4" ${NS}/></g>`;
    s += `<path d="M${f2(-pr)} ${f2(py)}A${f2(pr)} ${f2(pry)} 0 0 0 ${f2(pr)} ${f2(py)}V${f2(py + 7 * s1)}A${f2(pr)} ${f2(pry)} 0 0 1 ${f2(-pr)} ${f2(py + 7 * s1)}Z" fill="${P.standD}" stroke="${OL}" stroke-width="2.2"/>`;
    // the side: a fluted pastry shell, an entremet's layers, or an iced side with a ribbon band
    const wall = band(front, 0, side);
    if (tart) {
      s += shape(wall, P.crust, 2.4) + (ids.crust ? `<path d="${wall}" fill="url(#${ids.crust})"/>` : "");
      // the flutes: a line down from every valley of the fluted edge
      for (let i = 1; i < front.length - 1; i++) {
        const a = Math.atan2(front[i][1] / SQ, front[i][0]), v = Math.abs(Math.cos(14 * a));
        if (v < 0.06 && (i % 2 === 0)) s += line(`M${f2(front[i][0])} ${f2(front[i][1] + 2)}V${f2(front[i][1] + side - 2)}`, P.crustD, 1.6);
      }
      s += line(`M${pl(front, side * 0.82)}`, P.crustL, 2.2, 'opacity="0.9"');
    } else if (P.layers) {
      let y = 0; const tot = P.layers.reduce((t, q) => t + q[1], 0);
      P.layers.forEach(([c, h, kindL], i) => { const y1 = y + (side * h) / tot, d = band(front, y, y1); s += `<path d="${d}" fill="${c}"/>`; if (ids["L" + i]) s += `<path d="${d}" fill="url(#${ids["L" + i]})"/>`; if (i) s += line(`M${pl(front, y)}`, tone(c, -0.18), 1.4); y = y1; });
      s += `<path d="${wall}" fill="none" stroke="${OL}" stroke-width="2.4" stroke-linejoin="round"/>`;
    } else {
      s += shape(wall, P.side, 2.4);
      if (ids.side) s += `<path d="${wall}" fill="url(#${ids.side})"/>`;
      if (P.ribbon) s += shape(band(front, side * 0.45, side * 0.7), P.ribbon, 1.6);
      if (P.gloss) { const q = front[Math.round(front.length * 0.12)], gx = q[0] + 4 * s1, gy = q[1];
        s += `<path d="M${f2(gx)} ${f2(gy + 10 * s1)}Q${f2(gx - 4 * s1)} ${f2(gy + side * 0.6)} ${f2(gx - 1 * s1)} ${f2(gy + side - 4 * s1)}L${f2(gx + 6 * s1)} ${f2(gy + side - 2 * s1)}Q${f2(gx + 3 * s1)} ${f2(gy + side * 0.6)} ${f2(gx + 7 * s1)} ${f2(gy + 12 * s1)}Z" fill="${P.gloss}"/>`; }
    }
    // glossy drips from a glazed top over the side
    if (F.style === "glaze" && !tart) {
      const L = [10, 5, 14, 7, 11, 4, 13, 8], nd = 11, w = 7 * s1;
      let d = `M${f2(front[0][0])} ${f2(front[0][1])}`;
      const at = new Set(); for (let i = 1; i < nd; i++) at.add(Math.round((i / nd) * (front.length - 1)));
      front.forEach(([x, y], i) => { d += `L${f2(x)} ${f2(y)}`; if (at.has(i)) { const ln = L[i % 8] * s1; d += `L${f2(x - w)} ${f2(y - 1)}V${f2(y + ln)}A${f2(w)} ${f2(w)} 0 0 0 ${f2(x + w)} ${f2(y + ln)}V${f2(y - 1)}L${f2(x)} ${f2(y)}`; } });
      d += `L${pl(back.slice().reverse())}Z`;
      s += shape(d, P.top, 2);
    }
    // the foot: pearls of cream, or a band of nut crumb
    if (!tart) {
      if (F.tex.foot === "crumb") {
        const r = rnd(7), cr = P.crumb || [tone(P.side, 0.3), tone(P.side, 0.5)];
        for (let j = 0; j < front.length; j += 2) { const [x, y] = front[j]; for (let q = 0; q < 2; q++) { const xx = x + (r() - 0.5) * 6, yy = y + side - 1 - r() * 6 * s1, rr = (1.6 + r() * 1.6) * s1; s += `<path d="M${f2(xx - rr)} ${f2(yy)}L${f2(xx)} ${f2(yy - rr)}L${f2(xx + rr)} ${f2(yy + rr * 0.3)}L${f2(xx - rr * 0.2)} ${f2(yy + rr)}Z" fill="${cr[(j + q) % 2]}" stroke="${OL}" stroke-width="0.9" stroke-linejoin="round"/>`; } }
      } else {
        const want = Math.round(ext * 2 / (9.4 * s1)); let acc = 0, last = null; const beads = [];
        front.forEach((q) => { if (last) acc += Math.hypot(q[0] - last[0], q[1] - last[1]); last = q; if (!beads.length || acc >= (ext * 2.1) / want) { beads.push(q); acc = 0; } });
        beads.forEach(([x, y]) => { s += `<circle cx="${f2(x)}" cy="${f2(y + side + 1)}" r="${f2(4.6 * s1)}" fill="${P.pearl}" stroke="${OL}" stroke-width="1.5"/>`; });
      }
    }
    // the top: its outline and fill, then texture and the sugar layers, clipped to the surface
    const outline = `M${pl(pts)}Z`, clip = nid("ct");
    if (tart) {
      s += shape(outline, P.crust, 2.4) + (ids.crust ? `<path d="${outline}" fill="url(#${ids.crust})"/>` : "");
      s += `<g transform="scale(${f2(k)} ${f2(k * SQ)})"><circle r="91.5" fill="none" stroke="${P.crustD}" stroke-width="2.2" ${NS}/><circle r="84" fill="${P.top}" stroke="${OL}" stroke-width="2.2" ${NS}/></g>`;
    } else s += shape(outline, P.top, 2.4);
    let inner = `<path d="${cg.surface}" fill="${P.top}"/>`;
    if (ids.top) inner += `<path d="${cg.surface}" fill="url(#${ids.top})"/>`;
    if (F.tex.top === "sheen") inner += `<path d="M-74 -22Q-70 -66 -20 -80Q-58 -60 -60 -18Z" fill="${tone(P.top, 0.16)}"/>`;
    if (F.tex.top === "apple") inner += appleFan(P);
    inner += list.map((i, n) => `<g class="lay" data-s="${i}" data-n="${n}">${layer(ICING.geom(p.st[i]), colOf(p, p.st[i]), { ns: true, tex: ids.sug[p.st[i].c] })}</g>`).join("");
    s += `<clipPath id="${clip}"><path d="${cg.surface}"/></clipPath><g class="lays" transform="scale(${f2(k)} ${f2(k * SQ)})" clip-path="url(#${clip})">${inner}</g>`;
    if (tart) s += `<g transform="scale(${f2(k)} ${f2(k * SQ)})"><circle r="84" fill="none" stroke="${OL}" stroke-width="2.2" ${NS}/></g>`;
    // the piped rim: shell beads round the top edge, back to front
    if (!tart) {
      const nb = kind === "square" ? 40 : 34, rim = cg.rim(nb).map(([x, y]) => [x * 0.97 * k, y * 0.97 * k * SQ]);
      rim.map(([x, y]) => [Math.atan2(y, x), x, y]).sort((a, b) => a[2] - b[2]).forEach(([a, x, y]) => {
        const sz = (5.6 + 1.2 * Math.sin(a)) * s1;
        s += `<ellipse cx="${f2(x)}" cy="${f2(y)}" rx="${f2(sz)}" ry="${f2(sz * 0.82)}" fill="${P.pipe}" stroke="${OL}" stroke-width="1.5"/><path d="M${f2(x - sz * 0.45)} ${f2(y - sz * 0.2)}q${f2(sz * 0.3)} ${f2(-sz * 0.4)} ${f2(sz * 0.7)} ${f2(-sz * 0.25)}" fill="none" stroke="${P.pipeHi}" stroke-width="1.4" stroke-linecap="round"/>`;
      });
    }
    // the glaze highlight (the food-art rule: one pale curved stroke and a dot)
    const rx = 100 * k, ry = rx * SQ, hk = tart ? 0.7 : kind === "heart" ? 0.78 : 1;
    s += line(`M${f2(-rx * 0.84 * hk)} ${f2(-ry * 0.12 * hk)}Q${f2(-rx * 0.8 * hk)} ${f2(-ry * 0.5 * hk)} ${f2(-rx * 0.56 * hk)} ${f2(-ry * 0.7 * hk)}`, P.topHi, 3.2 * s1) + `<circle cx="${f2(-rx * 0.44 * hk)}" cy="${f2(-ry * 0.8 * hk)}" r="${f2(2.2 * s1)}" fill="${P.topHi}"/>`;
    return s;
  }
  function lacePath(r, n, depth) {
    let d = "";
    for (let i = 0; i < n; i++) { const a0 = (i / n) * Math.PI * 2, a1 = ((i + 1) / n) * Math.PI * 2, am = (a0 + a1) / 2;
      d += (i ? "" : `M${f2(Math.cos(a0) * r)} ${f2(Math.sin(a0) * r)}`) + `Q${f2(Math.cos(am) * (r + depth * 2))} ${f2(Math.sin(am) * (r + depth * 2))} ${f2(Math.cos(a1) * r)} ${f2(Math.sin(a1) * r)}`; }
    return d + "Z";
  }
  // tarte Tatin: the caramelised apple slices fanned round the tart, as darker crescents (under the sugar)
  function appleFan(P) {
    let s = "";
    [[78, 22], [52, 16], [26, 9]].forEach(([r, n], j) => { for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + j * 0.3, a2 = a + (Math.PI * 2) / n * 1.1, w = r * 0.32;
      s += `<path d="M${f2(Math.cos(a) * (r + w * 0.5))} ${f2(Math.sin(a) * (r + w * 0.5))}A${f2(r + w * 0.5)} ${f2(r + w * 0.5)} 0 0 1 ${f2(Math.cos(a2) * (r + w * 0.5))} ${f2(Math.sin(a2) * (r + w * 0.5))}" fill="none" stroke="${P.fan}" stroke-width="2.2" stroke-linecap="round"/>`; } });
    return s;
  }

  /* ---------- the shop room (colours from the swappable shop palette) ---------- */
  // the room behind the counter, h tall: limestone blocks, morning sun, the arched window, the shelf of petits
  // gateaux under a dome, the pendant lamp on its rod, and the brass rail the order card is clipped to
  function room(W, h, railX) {
    const S = shop();
    if (S.style === "walnut") return roomWalnut(W, h, railX);
    let s = `<rect x="-20" y="-20" width="${W + 40}" height="${h + 20}" fill="${S.wall}"/>`;
    for (let r = 0; r < 4; r++) { const y = 20 + r * 30; s += line(`M-10 ${y}H${W + 10}`, S.block, 1.6); for (let x = (r % 2) * 44 + 20; x < W; x += 88) s += line(`M${x} ${y}V${y + 30}`, S.block, 1.6); }
    s += `<path d="M-10 ${h - 64}H${W + 10}" stroke="${S.block}" stroke-width="1.6"/>`;
    // the morning sun falling through the window
    s += `<path d="M122 24L188 24L262 ${h}L170 ${h}Z" fill="${S.sun}" opacity="0.45"/><path d="M98 110L128 110L178 ${h}L132 ${h}Z" fill="${S.sun}" opacity="0.35"/>`;
    // a stone band under the shelf, and the oak shelf rail
    s += `<rect x="-10" y="${h - 64}" width="${W + 20}" height="64" fill="${S.stone}"/><rect x="-10" y="${h - 68}" width="${W + 20}" height="7" fill="${S.wood}" stroke="${OL}" stroke-width="1.8"/>`;
    // the tall arched window with the name lettered in brass
    const win = `M22 ${h - 4}V52Q22 12 72 12Q122 12 122 52V${h - 4}Z`;
    s += `<path d="${win}" fill="${S.glass}" stroke="${OL}" stroke-width="2.4"/>`;
    s += `<path d="M26 ${h - 4}V${h - 42}Q40 ${h - 56} 56 ${h - 48}Q72 ${h - 60} 90 ${h - 50}Q106 ${h - 56} 118 ${h - 46}V${h - 4}Z" fill="${S.leaf}"/><path d="M26 ${h - 4}V${h - 28}Q50 ${h - 38} 72 ${h - 30}Q96 ${h - 38} 118 ${h - 28}V${h - 4}Z" fill="${S.leafD}"/>`;
    s += `<circle cx="100" cy="40" r="10" fill="${S.sunDisc}"/>`;
    s += line(`M72 14V${h - 4}M22 96H122`, S.wall, 3.5) + `<path d="${win}" fill="none" stroke="${OL}" stroke-width="2.4"/>`;
    s += `<text x="72" y="66" text-anchor="middle" class="win-name">Pudding</text><text x="72" y="83" text-anchor="middle" class="win-name sm">&amp; Co.</text>`;
    s += `<rect x="14" y="${h - 8}" width="116" height="9" rx="3" fill="${S.wood}" stroke="${OL}" stroke-width="2"/>`;
    // a shelf of petits gateaux under a glass dome
    s += `<rect x="140" y="70" width="140" height="8" rx="3" fill="${S.wood}" stroke="${OL}" stroke-width="2"/>` + miniCakes(70);
    // the pendant lamp hangs on a brass rod from a ceiling rose at the top edge
    s += `<path d="M200 -2h20v3a10 5 0 0 1 -20 0z" fill="${S.brass}" stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"/>` + line("M210 4V15", OL, 4) + line("M210 4V15", S.brass, 2);
    s += shape("M196 30Q196 15 210 15Q224 15 224 30Z", S.brass, 1.8) + `<circle cx="210" cy="32" r="4" fill="#fff0c0" stroke="${OL}" stroke-width="1.2"/>` + line("M200 27q2 -7 8 -9", S.brassL, 1.6);
    // the brass rail for the order card: a rod on two round brackets
    if (railX) { const [x0, x1, y] = railX;
      s += `<rect x="${x0}" y="${y - 2.5}" width="${x1 - x0}" height="5" rx="2.5" fill="${S.brass}" stroke="${OL}" stroke-width="1.6"/>` + line(`M${x0 + 4} ${y - 1}H${x1 - 4}`, S.brassL, 1.2);
      [x0 + 6, x1 - 6].forEach((x) => { s += `<circle cx="${x}" cy="${y}" r="5.2" fill="${S.brassD}" stroke="${OL}" stroke-width="1.6"/><circle cx="${x}" cy="${y}" r="1.8" fill="${S.brassL}"/>`; }); }
    return s;
  }
  // the brass rail for the order card: a rod on two round brackets
  function rail(railX) {
    const S = shop(), [x0, x1, y] = railX;
    let s = `<rect x="${x0}" y="${y - 2.5}" width="${x1 - x0}" height="5" rx="2.5" fill="${S.brass}" stroke="${OL}" stroke-width="1.6"/>` + line(`M${x0 + 4} ${y - 1}H${x1 - 4}`, S.brassL, 1.2);
    [x0 + 6, x1 - 6].forEach((x) => { s += `<circle cx="${x}" cy="${y}" r="5.2" fill="${S.brassD}" stroke="${OL}" stroke-width="1.6"/><circle cx="${x}" cy="${y}" r="1.8" fill="${S.brassL}"/>`; });
    return s;
  }
  // a raised wood panel: the frame, its shadow line, an inner bead and a few soft grain lines
  function wpanel(C, x, y, w, h, seed) {
    const p = (d) => `M${x + d} ${y + d}H${x + w - d}V${y + h - d}H${x + d}Z`, r = rnd(seed);
    let s = `<path d="${p(0)}" fill="${C.panel}" stroke="${C.rail}" stroke-width="3.4" stroke-linejoin="round"/><path d="${p(0)}" fill="none" stroke="${C.shade}" stroke-width="1.3" transform="translate(1.6 1.6)"/>`;
    if (C.grain) for (let i = 0; i < 3; i++) { const gx = x + 12 + r() * (w - 24); s += line(`M${f2(gx)} ${y + 8}q${f2(4 - r() * 8)} ${f2((h - 16) / 2)} 0 ${f2(h - 16)}`, C.grain, 1.1); }
    return s + `<path d="${p(6)}" fill="none" stroke="${C.bead}" stroke-width="1.4" stroke-linejoin="round"/>`;
  }
  // the walnut-and-ivory room (shop round 2, option 2): an ivory cornice, ivory raised panelling up high, a rich walnut
  // wainscot under an ivory chair rail, the arched window in a walnut frame, the shelf of petits gateaux under their
  // dome on brass brackets, the pendant lamp on its rod from a ceiling rose, and the brass rail for the order card
  function roomWalnut(W, h, railX) {
    const S = shop(), C = S.walnut, U = S.ivory, rl = h - 62;
    let s = `<rect x="-20" y="-20" width="${W + 40}" height="${h + 20}" fill="${U.base}"/>`;
    // the ivory panelling up high
    [[-34, 50], [132, 74], [212, 74], [292, 92]].forEach(([x, w], i) => { s += wpanel(U, x, 24, w, rl - 32, 11 + i); });
    // the morning sun falling through the window, very soft
    s += `<path d="M122 40L176 40L252 ${h}L162 ${h}Z" fill="${S.sun}" opacity="0.32"/>`;
    // the walnut wainscot under the chair rail
    s += `<rect x="-10" y="${rl}" width="${W + 20}" height="${h - rl + 10}" fill="${C.base}"/>`;
    [[-26, 40], [132, 74], [212, 74], [292, 92], [390, 40]].forEach(([x, w], i) => { s += wpanel(C, x, rl + 14, w, h - rl - 12, 31 + i); });
    s += `<rect x="-10" y="${rl}" width="${W + 20}" height="8" fill="${S.trim}" stroke="${OL}" stroke-width="1.5"/>` + line(`M-10 ${rl + 11}H${W + 10}`, C.shade, 1.6);
    // the ivory cornice along the ceiling, with a fine dentil line
    s += `<rect x="-10" y="-10" width="${W + 20}" height="22" fill="${S.trim}" stroke="${OL}" stroke-width="1.8"/>` + line(`M-10 6H${W + 10}`, S.trimD, 1.2) + `<rect x="-10" y="12" width="${W + 20}" height="3" fill="${S.trimD}"/>`;
    for (let x = 4; x < W; x += 12) s += `<rect x="${x}" y="7.5" width="6" height="3.5" fill="${S.trimD}" opacity="0.7"/>`;
    // the tall arched window in its walnut frame, the name lettered in brass
    const top = 40, win = `M22 ${h - 4}V${top + 40}Q22 ${top} 72 ${top}Q122 ${top} 122 ${top + 40}V${h - 4}Z`;
    s += `<path d="${win}" fill="${S.glass}" stroke="${OL}" stroke-width="2.4"/>`;
    s += `<path d="M26 ${h - 4}V${h - 42}Q40 ${h - 56} 56 ${h - 48}Q72 ${h - 60} 90 ${h - 50}Q106 ${h - 56} 118 ${h - 46}V${h - 4}Z" fill="${S.leaf}"/><path d="M26 ${h - 4}V${h - 28}Q50 ${h - 38} 72 ${h - 30}Q96 ${h - 38} 118 ${h - 28}V${h - 4}Z" fill="${S.leafD}"/>`;
    s += `<circle cx="100" cy="${top + 26}" r="10" fill="${S.sunDisc}"/>`;
    s += line(`M72 ${top + 2}V${h - 4}M22 ${top + 84}H122`, S.frame, 3.5) + `<path d="${win}" fill="none" stroke="${S.frame}" stroke-width="5"/>`;
    s += `<path d="M19 ${h - 4}V${top + 40}Q19 ${top - 3} 72 ${top - 3}Q125 ${top - 3} 125 ${top + 40}V${h - 4}" fill="none" stroke="${OL}" stroke-width="2"/><path d="M25 ${h - 4}V${top + 40}Q25 ${top + 3} 72 ${top + 3}Q119 ${top + 3} 119 ${top + 40}V${h - 4}" fill="none" stroke="${OL}" stroke-width="1.4"/>`;
    s += `<text x="72" y="${top + 52}" text-anchor="middle" class="win-name">Pudding</text><text x="72" y="${top + 69}" text-anchor="middle" class="win-name sm">&amp; Co.</text>`;
    s += `<rect x="14" y="${h - 8}" width="116" height="9" rx="3" fill="${S.shelf}" stroke="${OL}" stroke-width="2"/>`;
    // the shelf of petits gateaux under a glass dome, on two brass brackets
    const sy = 104;
    s += line(`M152 ${sy + 8}l8 10M268 ${sy + 8}l-8 10`, S.brass, 2.4) + `<rect x="140" y="${sy}" width="140" height="8" rx="3" fill="${S.shelf}" stroke="${OL}" stroke-width="2"/>` + miniCakes(sy);
    // the pendant lamp, on a brass rod from a ceiling rose in the cornice
    const lx = 210;
    s += `<path d="M${lx - 10} 12h20v3a10 5 0 0 1 -20 0z" fill="${S.brass}" stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"/>` + line(`M${lx} 18V30`, OL, 4) + line(`M${lx} 18V30`, S.brass, 2);
    s += shape(`M${lx - 14} 45Q${lx - 14} 30 ${lx} 30Q${lx + 14} 30 ${lx + 14} 45Z`, S.brass, 1.8) + `<circle cx="${lx}" cy="47" r="4" fill="#fff0c0" stroke="${OL}" stroke-width="1.2"/>` + line(`M${lx - 10} 42q2 -7 8 -9`, S.brassL, 1.6);
    if (railX) s += rail(railX);
    return s;
  }
  function miniCakes(y) {
    const S = shop(), mini = (x, top, side, hi, deco) => shape(`M${x - 13} ${y}V${y - 10}A13 4 0 0 1 ${x + 13} ${y - 10}V${y}Z`, side, 1.5) + `<ellipse cx="${x}" cy="${y - 10}" rx="13" ry="4" fill="${top}" stroke="${OL}" stroke-width="1.5"/>` + line(`M${x - 9} ${y - 6}V${y - 2}`, hi, 2) + deco;
    return mini(162, "#ef9330", "#e5852b", "#f6b866", `<circle cx="166" cy="${y - 11}" r="2.2" fill="#f5c842" stroke="${OL}" stroke-width="1"/>`) +
      mini(196, "#cdc895", "#4e2e22", "#74493a", `<circle cx="198" cy="${y - 12}" r="2.2" fill="#8c9a55" stroke="${OL}" stroke-width="1"/>`) +
      mini(230, "#f4e7d4", "#f0e0ca", "#fbf4e8", `<path d="M226 ${y - 11}q4 -6 8 0q-4 3 -8 0z" fill="#d64c45" stroke="${OL}" stroke-width="1"/>`) +
      `<path d="M146 ${y}V${y - 20}Q146 ${y - 46} 178 ${y - 46}H214Q246 ${y - 46} 246 ${y - 20}V${y}" fill="none" stroke="${OL}" stroke-width="2"/>` + line(`M154 ${y - 18}q2 -16 18 -20`, C.glare, 2.4) + `<circle cx="196" cy="${y - 49}" r="3.4" fill="${S.brass}" stroke="${OL}" stroke-width="1.3"/>`;
  }
  // the marble counter from y0 down: soft branching veins in two flat tones, one fine gold thread, a front edge
  function counter(W, H, y0) {
    const S = shop();
    let s = `<rect x="-20" y="${y0}" width="${W + 40}" height="${H - y0 + 20}" fill="${S.stoneL}"/><rect x="-20" y="${y0 - 4}" width="${W + 40}" height="6" fill="${S.wood}" stroke="${OL}" stroke-width="1.8"/>`;
    const head = s, clip = nid("ct"); s = "";   // the veins stay on the slab: clipped below its top edge
    // a tapered vein: a filled ribbon along a wandering path, wide in the middle, fine at both ends
    const VP = {};   // each vein's path, by seed, so the gold veins can branch from it
    const vein = (seed, x, y, ang, len, w, col, branch) => {
      const r = rnd(seed), P = [[x, y]]; let a = ang;
      for (let i = 0; i < 9; i++) { a += (r() - 0.5) * 0.42; const l = P[i]; P.push([l[0] + Math.cos(a) * len / 9, l[1] + Math.sin(a) * len / 9]); }
      VP[seed] = P;
      const L = [], R = [];
      P.forEach((q, i) => { const n = P[Math.min(i + 1, 9)], m = P[Math.max(i - 1, 0)], dx = n[0] - m[0], dy = n[1] - m[1], d = Math.hypot(dx, dy) || 1, t = Math.sin((i / 9) * Math.PI) * w * (0.6 + 0.4 * r()) + 0.25;
        L.push([q[0] - (dy / d) * t, q[1] + (dx / d) * t]); R.push([q[0] + (dy / d) * t, q[1] - (dx / d) * t]); });
      const sm = (Q) => { let d = `M${f2(Q[0][0])} ${f2(Q[0][1])}`; for (let i = 1; i < Q.length - 1; i++) d += `Q${f2(Q[i][0])} ${f2(Q[i][1])} ${f2((Q[i][0] + Q[i + 1][0]) / 2)} ${f2((Q[i][1] + Q[i + 1][1]) / 2)}`; return d + `L${f2(Q[Q.length - 1][0])} ${f2(Q[Q.length - 1][1])}`; };
      let out = `<path d="${sm(L)}${sm(R.reverse()).replace("M", "L")}Z" fill="${col}"/>`;
      if (branch) branch.forEach(([i, da, l2, w2, c2]) => { out += vein(seed * 7 + i, P[i][0], P[i][1], a - 0.2 + da, l2, w2, c2); });
      return out;
    };
    s += vein(3, -20, y0 + 26, 0.3, 260, 7, S.vein, [[3, 0.6, 100, 3, S.vein], [6, -0.5, 80, 2.4, S.vein]]);
    s += vein(3, -20, y0 + 26, 0.3, 260, 2.4, S.veinD);
    s += vein(5, 236, y0 + 2, 0.62, 220, 6, S.vein, [[2, -0.7, 90, 2.6, S.vein], [5, 0.6, 70, 2.2, S.vein]]);
    s += vein(5, 236, y0 + 2, 0.62, 220, 2, S.veinD);
    s += vein(9, -10, H - 46, -0.16, 190, 5, S.vein, [[4, -0.8, 70, 2, S.vein]]);

    // gold (Jaime: "we just can't have enough of it"): every gold vein starts ON a soft vein (or an edge) and runs
    // long enough to leave the slab, so none floats on its own. A few fine gold threads branch off those again.
    const gold = (seed, from, i, da, len, w) => { const P = VP[from], a = Math.atan2(P[i + 1][1] - P[i][1], P[i + 1][0] - P[i][0]); return vein(seed, P[i][0], P[i][1], a + da, len, w, S.veinGold); };
    s += vein(41, -20, y0 + 96, 0.06, 470, 0.8, S.veinGold);   // edge to edge across the whole slab
    s += gold(43, 41, 4, 0.55, 320, 0.55);
    s += gold(47, 3, 2, 0.6, 330, 0.75) + gold(49, 3, 6, -0.25, 320, 0.6);
    s += gold(51, 5, 1, -0.35, 320, 0.7) + gold(53, 5, 5, 0.45, 320, 0.55);
    s += gold(55, 9, 3, -0.35, 340, 0.65) + gold(59, 47, 5, -0.5, 340, 0.45);
    s = head + `<clipPath id="${clip}"><rect x="-20" y="${y0 + 2}" width="${W + 40}" height="${H - y0}"/></clipPath><g clip-path="url(#${clip})">${s}</g>`;
    // the marble slab's front edge
    s += `<rect x="-20" y="${H - 9}" width="${W + 40}" height="20" fill="${S.stoneEdge}"/>` + line(`M-20 ${H - 9}H${W + 20}`, OL, 1.8);
    return s;
  }
  // the order card: the cake to make, flat from above, its flavour named, held by a brass clip (drawn from its top middle)
  function orderCard(p, list, w = 128, h = 133) {
    // the cake fills about 83% of the card's inner width (cakeTop is 200 across); the name sits in two lines under it
    const S = shop(), F = flav(p), r = Math.round((w - 8) * 0.415 * 10) / 10, k = r / 100;
    let s = `<rect x="${-w / 2}" y="3" width="${w}" height="${h}" rx="8" fill="#00000022"/><rect x="${-w / 2}" y="0" width="${w}" height="${h}" rx="8" fill="${S.card}" stroke="${OL}" stroke-width="2.2"/>`;
    s += `<rect x="${-w / 2 + 4}" y="4" width="${w - 8}" height="${h - 8}" rx="6" fill="none" stroke="${S.cardLine || S.accent}" stroke-width="1.6"/>`;
    s += `<g transform="translate(0 ${f2(7 + r)}) scale(${f2(k)})">${cakeTop(p, list, { edge: 4.5 })}</g>`;
    s += `<text y="${h - 18}" text-anchor="middle" class="oc-t">${F.lines[0].replace("&", "&amp;")}</text><text y="${h - 7}" text-anchor="middle" class="oc-t">${F.lines[1].replace("&", "&amp;")}</text>`;
    // the clip: a little brass bulldog clip over the card's top edge
    s += `<path d="M-9 -9h18l2 15h-22z" fill="${S.brass}" stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"/>` + line("M-6 -4h12", S.brassL, 1.4) + `<path d="M-6 -9q6 -9 12 0" fill="none" stroke="${OL}" stroke-width="1.8"/>`;
    return s;
  }

  /* ---------- the page behind the game: the same shop, a butter valance and an oak floor ---------- */
  function backdrop(w, h) {
    const S = shop();
    if (S.style === "walnut") return backdropWalnut(w, h);
    let s = `<rect width="${w}" height="${h}" fill="${S.wall}"/>`;
    for (let y = 40, r = 0; y < h; y += 44, r++) { s += line(`M0 ${y}H${w}`, S.block, 1.6); for (let x = (r % 2) * 60 + 30; x < w; x += 120) s += line(`M${x} ${y}V${y + 44}`, S.block, 1.6); }
    const fy = h - Math.min(90, Math.max(50, h * 0.08));
    s += `<rect x="0" y="${f2(fy)}" width="${w}" height="${f2(h - fy)}" fill="${S.wood}"/><rect x="0" y="${f2(fy)}" width="${w}" height="5" fill="${S.woodD}"/>` + line(`M0 ${f2(fy + (h - fy) / 2)}H${w}`, S.woodD, 1.6);
    for (let x = 40, i = 0; x < w; x += 130, i++) s += line(`M${x + (i % 2) * 60} ${f2(fy + 5)}V${f2(fy + (h - fy) / 2)}`, S.woodD, 1.6);
    s += `<rect width="${w}" height="12" fill="${S.brass}"/>`;
    const n = Math.ceil(w / 39);
    for (let i = 0; i < n; i++) s += `<path d="M${i * 39} 12H${(i + 1) * 39}V18Q${i * 39 + 19.5} 38 ${i * 39} 18Z" fill="${S.valance}" stroke="${OL}" stroke-width="1.8"/>`;
    return s + line(`M0 12H${w}`, OL, 2);
  }
  // the walnut shop's page: the ivory wall, an ivory chair rail over a walnut wainscot, a honey-oak herringbone floor,
  // and the ivory valance on its brass rod
  function backdropWalnut(w, h) {
    const S = shop(), C = S.walnut, [c1, c2, c3, ln] = S.floor;
    const fy = h - Math.min(90, Math.max(50, h * 0.08)), wy = fy - Math.min(150, Math.max(70, h * 0.13));
    let s = `<rect width="${w}" height="${h}" fill="${S.wall}"/><rect x="0" y="${f2(wy)}" width="${w}" height="${f2(fy - wy)}" fill="${C.base}"/>`;
    const pw = 120, ph = fy - wy - 26;
    for (let x = 10; x < w; x += pw + 10) s += wpanel(C, x, +f2(wy + 16), pw, +f2(ph), 70 + x);
    s += `<rect x="-2" y="${f2(wy)}" width="${w + 4}" height="8" fill="${S.trim}" stroke="${OL}" stroke-width="1.6"/>`;
    s += `<clipPath id="bf-clip"><rect x="0" y="${f2(fy)}" width="${w}" height="${f2(h - fy)}"/></clipPath><g clip-path="url(#bf-clip)"><rect x="0" y="${f2(fy)}" width="${w}" height="${f2(h - fy)}" fill="${c1}"/>`;
    const cw = 24, ch = 12, cols = [c1, c2, c3];
    for (let k = 0; k * cw < w + cw; k++) { const x = k * cw, sl = k % 2 ? -cw * 0.5 : cw * 0.5; for (let j = -3; fy + j * ch < h + ch * 2; j++) { const y = fy + j * ch + (k % 2 ? ch / 2 + cw * 0.5 : 0); s += `<path d="M${x} ${f2(y)}L${x + cw} ${f2(y - sl)}V${f2(y - sl + ch)}L${x} ${f2(y + ch)}Z" fill="${cols[(j + k * 2 + 9) % 3]}" stroke="${ln}" stroke-width="1.3" stroke-linejoin="round"/>`; } }
    s += `</g><rect x="0" y="${f2(fy)}" width="${w}" height="5" fill="${ln}"/>` + line(`M0 ${f2(fy)}H${w}`, OL, 1.8);
    s += `<rect width="${w}" height="12" fill="${S.brass}"/>`;
    const n = Math.ceil(w / 39);
    for (let i = 0; i < n; i++) s += `<path d="M${i * 39} 12H${(i + 1) * 39}V18Q${i * 39 + 19.5} 38 ${i * 39} 18Z" fill="${S.valance}" stroke="${OL}" stroke-width="1.8"/>`;
    return s + line(`M0 12H${w}`, OL, 2);
  }
  // the little rosette on the title plate: butter petals, a brass middle
  function ornament() {
    let s = `<svg viewBox="0 0 34 34">`;
    for (let i = 0; i < 6; i++) s += `<path transform="translate(17 18) rotate(${i * 60})" d="M2 0C4.75 5.4 10.25 4.5 13 0C10.25 -4.5 4.75 -5.4 2 0Z" fill="${shop().orn || shop().accent}" stroke="${OL}" stroke-width="1.8"/>`;
    return s + `<circle cx="17" cy="18" r="4.4" fill="${shop().brass}" stroke="${OL}" stroke-width="1.8"/></svg>`;
  }

  /* ---------- the win: finishing toppings, each drawn standing at (0, 0) ---------- */
  const T = {};
  T.macaron = (shell, fill, k = 1) => { k *= 1.35; const w = 13 * k, h = 5 * k;
    return `<ellipse cy="${f2(7 * k)}" rx="${f2(w)}" ry="${f2(h)}" fill="${shell}" stroke="${OL}" stroke-width="1.6"/><path d="M${f2(-w + 1)} ${f2(3 * k)}V${f2(6 * k)}A${f2(w - 1)} ${f2(h)} 0 0 0 ${f2(w - 1)} ${f2(6 * k)}V${f2(3 * k)}Z" fill="${fill}" stroke="${OL}" stroke-width="1.4"/>` +
      `<path d="M${f2(-w)} ${f2(2 * k)}Q${f2(-w)} ${f2(-8 * k)} 0 ${f2(-8 * k)}Q${f2(w)} ${f2(-8 * k)} ${f2(w)} ${f2(2 * k)}A${f2(w)} ${f2(h * 0.8)} 0 0 1 ${f2(-w)} ${f2(2 * k)}Z" fill="${shell}" stroke="${OL}" stroke-width="1.6"/>` + line(`M${f2(-w * 0.55)} ${f2(-3 * k)}q${f2(3 * k)} ${f2(-4 * k)} ${f2(8 * k)} ${f2(-4 * k)}`, tone(shell, 0.5), 2); };
  T.strawberry = (rot = 0) => `<g transform="rotate(${rot}) scale(1.4)"><path d="M0 -11Q11 -12 10 -1Q8 8 0 12Q-8 8 -10 -1Q-11 -12 0 -11Z" fill="#d64c45" stroke="${OL}" stroke-width="1.6"/><path d="M0 -7Q6 -8 6 -1Q5 5 0 8Q-5 5 -6 -1Q-6 -8 0 -7Z" fill="#f0b39c"/><path d="M0 -6Q2 0 0 6" fill="none" stroke="#e07a68" stroke-width="2" stroke-linecap="round"/><path d="M-5 -11l3 3l2 -4l2 4l3 -3" fill="none" stroke="#3f8a4a" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></g>`;
  T.sugarflower = () => { const r = 28; let s = "";
    for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2, px = Math.cos(a) * r * 0.55, py = Math.sin(a) * r * 0.55 * 0.75 - 4;
      s += `<g transform="rotate(${f2((a * 180) / Math.PI + 90)} ${f2(px)} ${f2(py)})"><path d="M${f2(px - r * 0.42)} ${f2(py + r * 0.1)}Q${f2(px - r * 0.5)} ${f2(py - r * 0.45)} ${f2(px)} ${f2(py - r * 0.5)}Q${f2(px + r * 0.5)} ${f2(py - r * 0.45)} ${f2(px + r * 0.42)} ${f2(py + r * 0.1)}Z" fill="${i % 2 ? "#c4404c" : "#b8323f"}" stroke="${OL}" stroke-width="1.4"/>` + line(`M${f2(px - r * 0.2)} ${f2(py - r * 0.05)}L${f2(px)} ${f2(py - r * 0.4)}M${f2(px + r * 0.2)} ${f2(py - r * 0.05)}L${f2(px)} ${f2(py - r * 0.4)}`, "#e88a86", 1.3) + `</g>`; }
    return s + `<circle cy="-4" r="${f2(r * 0.22)}" fill="#82273a" stroke="${OL}" stroke-width="1.3"/><circle cy="-4" r="${f2(r * 0.08)}" fill="#e9d6b2"/>`; };
  T.plaque = (ink) => `<g transform="rotate(-8)"><rect x="-23" y="-22" width="46" height="27" rx="3" fill="${ink || "#f6eedd"}" stroke="${OL}" stroke-width="1.7"/><text y="-4" text-anchor="middle" class="plaque-t">P &amp; Co.</text></g>`;
  T.passion = () => `<ellipse cy="-2" rx="15" ry="10" fill="#6a3e5a" stroke="${OL}" stroke-width="1.6"/><ellipse cy="-4" rx="12" ry="7" fill="#f5c842" stroke="${OL}" stroke-width="1.3"/>` + [[-5, -5], [0, -2], [5, -5], [-2, -7], [3, -8], [7, -3], [-7, -2]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.4" fill="#4a3426"/>`).join("");
  T.mango = () => shape("M-10 -2L0 -8L10 -2L10 6L0 12L-10 6Z", "#f0a038", 1.6) + shape("M-10 -2L0 -8L10 -2L0 4Z", "#f6b84c", 1.4) + line("M0 4V12", OL, 1.4) + line("M-6 -2l5 -3", "#fbd88c", 1.6);
  T.pistachio = () => shape("M-11 2Q-12 -9 0 -9Q12 -9 11 2Q8 8 0 8Q-8 8 -11 2Z", "#b4a878", 1.6) + shape("M-7 1Q-7 -6 0 -6Q7 -6 7 1Q4 4 0 4Q-4 4 -7 1Z", "#8c9a55", 1.2) + line("M-3 -3q2 -2 5 -1", "#b8c27a", 1.4);
  T.shard = (col) => shape("M-12 6L-6 -18L4 -10L12 6Z", col, 1.6) + line("M-5 -12L-8 2", tone(col, 0.35), 1.8);
  T.gold = () => shape("M-8 -4L-2 -9L5 -6L9 1L3 5L-4 4Z", "#d8b25a", 1.4) + shape("M-1 -3L3 -4L4 0L0 1Z", "#ecd08a", 0.9);
  T.hazelnut = () => shape("M-10 2Q-11 -10 0 -10Q11 -10 10 2Q8 9 0 9Q-8 9 -10 2Z", "#b07a48", 1.6) + shape("M-8 -4Q-6 -11 0 -11Q6 -11 8 -4Q4 -6 0 -6Q-4 -6 -8 -4Z", "#7a4a2e", 1.3) + line("M-6 1q1 4 4 5", "#d2a070", 1.6);
  T.cococurl = () => shape("M-14 4Q-12 -12 4 -12Q14 -10 13 0Q10 -6 2 -6Q-8 -6 -10 6Z", "#f8f1e2", 1.6) + line("M-6 -4q4 -4 10 -3", "#e6dcc4", 1.4);
  T.lemon = (col) => `<ellipse rx="14" ry="6" cy="2" fill="${tone(col, -0.12)}" stroke="${OL}" stroke-width="1.6"/><ellipse rx="12" ry="4.6" cy="0" fill="${tone(col, 0.55)}" stroke="${OL}" stroke-width="1.2"/><ellipse rx="10" ry="3.6" cy="0" fill="${col}"/>` + [0, 1, 2, 3, 4, 5].map((i) => { const a = (i / 6) * Math.PI * 2; return line(`M0 0L${f2(Math.cos(a) * 9)} ${f2(Math.sin(a) * 3.2)}`, tone(col, 0.55), 0.9); }).join("");
  T.kiss = (col, k = 1, tip) => `<g transform="scale(${k})"><path d="M-11 6Q-12 -2 -4 -6Q-2 -14 0 -18Q2 -14 4 -6Q12 -2 11 6Q0 10 -11 6Z" fill="${col}" stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"/>` + (tip ? `<path d="M-3 -9Q0 -16 0 -18Q1 -14 3 -9Q0 -8 -3 -9Z" fill="${tip}"/><path d="M-9 4Q-6 1 -3 3" fill="none" stroke="${tip}" stroke-width="2" stroke-linecap="round"/>` : "") + line("M-6 -1q2 -4 5 -5", tone(col, 0.5), 1.6) + `</g>`;
  T.cherry = () => line("M0 -6Q2 -18 10 -22", "#5a6a30", 2.2) + `<circle cy="0" r="9" fill="#8e1e2c" stroke="${OL}" stroke-width="1.6"/>` + line("M-4 -3q2 -3 5 -3", "#c85a5a", 2) + `<circle cx="-4.5" cy="-4.5" r="1.4" fill="#e89a8a"/>`;
  T.chococurl = () => shape("M-13 6Q-14 -6 -4 -9Q8 -11 12 -2Q6 -5 0 -4Q-8 -2 -8 7Z", "#4a2a20", 1.6) + line("M-6 -5q5 -3 12 -1", "#6e4434", 1.6);
  T.rosettecream = () => { let s = ""; for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; s += `<ellipse cx="${f2(Math.cos(a) * 6)}" cy="${f2(Math.sin(a) * 3 - 2)}" rx="6" ry="4.4" fill="#f4e8d6" stroke="${OL}" stroke-width="1.3"/>`; } return s + `<path d="M-5 -6Q0 -16 5 -6Q0 -3 -5 -6Z" fill="#f4e8d6" stroke="${OL}" stroke-width="1.3"/>`; };
  T.marron = () => shape("M-11 4Q-12 -8 0 -12Q12 -8 11 4Q6 9 0 9Q-6 9 -11 4Z", "#6b4230", 1.6) + shape("M-9 2Q-4 6 0 6Q4 6 9 2Q4 4 0 4Q-4 4 -9 2Z", "#e0b468", 1) + shape("M-2 -10l3 -3l3 3l-3 2z", "#d8b25a", 1) + line("M-6 -4q2 -4 6 -5", "#8e624a", 1.6);
  T.cassis = () => [[-5, 0], [4, 1], [0, -6]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5.2" fill="#4e1c3a" stroke="${OL}" stroke-width="1.4"/><circle cx="${x - 1.6}" cy="${y - 1.8}" r="1.2" fill="#9a5a80"/>`).join("") + line("M0 -11q3 -5 8 -6", "#6e7a3e", 1.8);
  T.currants = T.cassis;
  // Mont Blanc's one bright note: a little sprig of glossy red currants hanging off a green stalk
  T.redcurrant = () => line("M-9 -12Q-2 -14 6 -8Q9 -5 9 -1", "#6e7a3e", 1.6) + [[-6, -4], [2, -1], [8, 4], [-3, 4], [5, -7]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.4" fill="#b5303a" stroke="${OL}" stroke-width="1.3"/><circle cx="${x - 1.4}" cy="${y - 1.5}" r="1.1" fill="#f0a49a"/><circle cx="${x + 1.2}" cy="${y + 1.6}" r="0.6" fill="#6e1a22"/>`).join("") + shape("M-11 -13Q-14 -18 -8 -19Q-6 -15 -11 -13Z", "#7e8a4a", 1.1);
  T.zest = (col) => `<path d="M-12 2Q-8 -10 0 -4Q8 2 12 -8" fill="none" stroke="${OL}" stroke-width="5.4" stroke-linecap="round"/><path d="M-12 2Q-8 -10 0 -4Q8 2 12 -8" fill="none" stroke="${col}" stroke-width="2.8" stroke-linecap="round"/>`;
  T.apple = () => shape("M-14 4Q-10 -10 4 -10Q12 -8 14 -2Q4 -4 -4 0Q-10 3 -14 4Z", "#f0d690", 1.6) + `<path d="M-14 4Q-10 -10 4 -10Q12 -8 14 -2" fill="none" stroke="#c46a28" stroke-width="2.4" stroke-linecap="round"/>` + `<circle cx="2" cy="-5" r="1.2" fill="#7e3e1c"/>`;
  T.cinnamon = () => `<g transform="rotate(-14)"><rect x="-15" y="-5" width="30" height="9" rx="3" fill="#a8602e" stroke="${OL}" stroke-width="1.6"/><ellipse cx="15" cy="-0.5" rx="2.6" ry="4.5" fill="#7e3e1c" stroke="${OL}" stroke-width="1.2"/>` + line("M-11 -2H9", "#c47a44", 1.4) + `</g>`;
  T.quenelle = (col) => shape("M-14 4Q-14 -8 0 -9Q14 -8 14 4Q0 9 -14 4Z", col, 1.6) + line("M-8 -3q5 -4 12 -3", tone(col, 0.5), 1.8) + line("M-10 2q8 -3 18 -1", tone(col, -0.08), 1.2);
  T.apricot = () => `<ellipse cy="1" rx="12" ry="9" fill="#e8883a" stroke="${OL}" stroke-width="1.6"/><ellipse cy="-1" rx="9" ry="6" fill="#f0a050"/>` + line("M-6 -3q3 -3 7 -3", "#f8cc8a", 2) + `<circle cx="3" cy="1" r="1.4" fill="#c25e28"/>`;
  T.almond = () => `<g transform="rotate(-20)">` + shape("M0 -10Q8 -2 0 10Q-8 -2 0 -10Z", "#f0dcb4", 1.5) + line("M0 -8Q-3 0 0 8", "#c89a62", 1.4) + `</g>`;
  T.bean = () => `<g transform="rotate(18)">` + `<ellipse rx="7" ry="10" fill="#3a2218" stroke="${OL}" stroke-width="1.6"/>` + line("M0 -8Q-3 0 0 8", "#6e4434", 1.8) + `</g>`;
  T.tealeaf = () => shape("M-12 4Q-6 -10 10 -6Q4 6 -12 4Z", "#6e7a3e", 1.5) + line("M-10 3Q0 -2 8 -5", "#4a5a2a", 1.2) + shape("M-2 6Q4 -4 13 2Q6 10 -2 6Z", "#5a6a30", 1.4);
  T.peel = (col) => `<path d="M-12 4Q-10 -8 -2 -6Q4 -4 2 2Q0 6 6 6Q12 4 12 -6" fill="none" stroke="${OL}" stroke-width="5.6" stroke-linecap="round"/><path d="M-12 4Q-10 -8 -2 -6Q4 -4 2 2Q0 6 6 6Q12 4 12 -6" fill="none" stroke="${col}" stroke-width="3" stroke-linecap="round"/>`;
  T.fig = () => shape("M0 -13Q12 -6 11 4Q8 10 0 10Q-8 10 -11 4Q-12 -6 0 -13Z", "#5a2e46", 1.6) + shape("M0 -9Q8 -4 7 3Q5 7 0 7Q-5 7 -7 3Q-8 -4 0 -9Z", "#b44a4c", 1.2) + [[-2, -1], [2, 1], [0, 4], [-3, 3], [3, -3]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="0.9" fill="#f0d0a0"/>`).join("") + shape("M0 -13l-1 -4h2z", "#6e7a3e", 1);
  T.honeycomb = () => { let s = shape("M-13 6L-13 -6L0 -12L13 -6L13 6L0 11Z", "#e0a840", 1.6); [[-6, -2], [3, -4], [-1, 4], [8, 2]].forEach(([x, y]) => { s += `<path d="M${x - 3} ${y}l1.5 -2.6h3l1.5 2.6l-1.5 2.6h-3z" fill="#c8782a"/>`; }); return s + line("M-9 -5l7 -3", "#f2cc78", 1.6); };
  T.thyme = () => line("M-12 6Q0 -4 12 -10", "#5a6a30", 1.6) + [[-8, 2], [-3, -1], [2, -4], [7, -7]].map(([x, y], i) => `<ellipse cx="${x}" cy="${y + (i % 2 ? 3 : -3)}" rx="2.6" ry="1.6" fill="#7e8a4a" stroke="${OL}" stroke-width="0.9"/>`).join("");
  T.tuile = () => `<path d="M-14 4Q-14 -10 0 -10Q14 -10 14 4Q8 -2 0 -2Q-8 -2 -14 4Z" fill="#c8a070" stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"/>` + [[-7, -5], [-2, -7], [4, -6], [8, -3], [0, -4]].map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="1.3" ry="0.7" fill="${i % 2 ? "#2e2a28" : "#efe4cc"}"/>`).join("");
  T.blueberries = () => [[-6, 1], [5, 2], [0, -5]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5.6" fill="#4a4876" stroke="${OL}" stroke-width="1.4"/><circle cx="${x}" cy="${y - 2.6}" r="1.5" fill="#2e2c52"/><circle cx="${x - 2}" cy="${y + 0.5}" r="1.1" fill="#8a8cb0"/>`).join("");
  T.pear = () => shape("M-4 -12Q2 -14 4 -8Q12 -2 10 6Q6 11 -2 10Q-10 8 -9 0Q-8 -6 -4 -12Z", "#e8dc9a", 1.6) + `<path d="M-4 -12Q2 -14 4 -8Q12 -2 10 6Q6 11 -2 10" fill="none" stroke="#a8a64a" stroke-width="2.4" stroke-linecap="round"/>` + line("M0 -12l1 -5", "#6e4a2e", 1.8) + `<ellipse cx="1" cy="1" rx="1.4" ry="2.4" fill="#7a5a3a"/>`;
  function topping(spec) { const fn = T[spec[0]]; return fn ? fn(...spec.slice(1)) : ""; }
  function sparkle(r, c) { return `<path d="M0 ${-r}Q${r * 0.18} ${-r * 0.18} ${r} 0Q${r * 0.18} ${r * 0.18} 0 ${r}Q${-r * 0.18} ${r * 0.18} ${-r} 0Q${-r * 0.18} ${-r * 0.18} 0 ${-r}Z" fill="${c}" stroke="${OL}" stroke-width="1.4" stroke-linejoin="round"/>`; }
  // where the toppings sit: a crescent at the back of the top, inside the cake's own edge
  function toppingSpots(p, n) {
    const pts = ICING.cakeGeom(p.cake).pts(180), angs = [-172, -146, -114, -80, -52, -26, -4].slice(0, n);
    return angs.map((deg) => { const a = (deg * Math.PI) / 180; let best = pts[0], d = 9;
      pts.forEach((q) => { const e = Math.abs(Math.atan2(q[1], q[0]) - a); if (e < d) { d = e; best = q; } });
      const rr = Math.hypot(best[0], best[1]) * (p.cake === "tart" ? 0.66 : 0.72); return [Math.cos(a) * rr, Math.sin(a) * rr]; });
  }

  return { C, OL, SQ, shop, layer, tone, defs, cakeTop, cardPic, cake3q, room, counter, orderCard, backdrop, ornament, topping, toppingSpots, sparkle, nid, colOf, flav };
})();
