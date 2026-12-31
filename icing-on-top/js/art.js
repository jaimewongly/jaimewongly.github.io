/* Icing on Top drawings (the swappable look, with js/theme.js): flat colour, one brown outline, no gradients.
 * The marble counter and gold turntable, the cakes and their sugar layers, the stencil cards, the brass sifter, the
 * order card, the Pudding & Co. shop window for the win, and the patisserie wall behind the game.
 * The game code only calls these functions; a new art direction can redraw any of them. */
window.ART = (function () {
  "use strict";
  const f2 = ICING.f2;
  const C = window.ICING_THEME.paint;
  const OL = C.ink, OUT = ICING.OUT;
  let uid = 0;
  const nid = (p) => `${p}${++uid}`;

  // one layer of sugar: the outline, then the sugar on top of it (so only the outer half of the line shows)
  function layer(g, col) {
    const F = g.fills.map((f) => `<path d="${f.d}" fill-rule="${f.rule || "nonzero"}"/>`).join("");
    let s = `<g fill="${OL}" stroke="${OL}" stroke-width="${OUT}" stroke-linejoin="round">${F}</g>`;
    s += (g.lines || []).map((l) => `<path d="${l.d}" fill="none" stroke="${OL}" stroke-width="${f2(l.w + OUT)}" stroke-linecap="round" stroke-linejoin="round"/>`).join("");
    s += `<g fill="${col}">${F}</g>`;
    s += (g.lines || []).map((l) => `<path d="${l.d}" fill="none" stroke="${col}" stroke-width="${l.w}" stroke-linecap="round" stroke-linejoin="round"/>`).join("");
    return s;
  }
  const colOf = (s) => ICING.COLOURS[s.c].c;
  const base = (p) => ICING.CAKES[p.cake].bases[p.base];

  // the top of a cake, in cake units (centred on 0,0): the pastry rim for a tart, the surface, the layers in order
  function cakeTop(p, list, opt = {}) {
    const cg = ICING.cakeGeom(p.cake), id = nid("ck"), b = base(p);
    let s = "";
    if (p.cake === "tart") {
      s += `<path d="${cg.outer}" fill="${C.pastry}" stroke="${OL}" stroke-width="3.2" stroke-linejoin="round"/>`;
      s += `<circle r="91" fill="none" stroke="${C.pastryLine}" stroke-width="2.4"/>`;
    }
    s += `<clipPath id="${id}"><path d="${cg.surface}"/></clipPath><path d="${cg.surface}" fill="${b.c}"/>`;
    s += `<g clip-path="url(#${id})">`;
    if (p.cake === "cookie") s += [[-48, -30], [40, -52], [-20, 50], [56, 30], [6, -8], [-62, 18]].map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="${3 + (i % 3)}" ry="2.4" transform="rotate(${i * 37} ${x} ${y})" fill="${C.chip}"/>`).join("");
    list.forEach((i, n) => { s += `<g class="lay" data-s="${i}" data-n="${n}">${layer(ICING.geom(p.st[i]), colOf(p.st[i]))}</g>`; });
    s += `</g><path d="${cg.surface}" fill="none" stroke="${OL}" stroke-width="${opt.edge || 3.2}" stroke-linejoin="round"/>`;
    return s;
  }
  // the silhouette for the win's side wall (the whole cake, pastry included)
  const outline = (p) => ICING.cakeGeom(p.cake).outer;
  // a stencil card's picture: the stencil's own shape in its sugar, cropped to where it sits on the cake
  function cardPic(p, i, box) {
    const cg = ICING.cakeGeom(p.cake), id = nid("cc");
    // the crop always takes in the cake's middle, so a shape off to one side shows which side it sits on
    const x0 = Math.min(box[0], -12), y0 = Math.min(box[1], -12), x1 = Math.max(box[2], 12), y1 = Math.max(box[3], 12), w = x1 - x0, h = y1 - y0, m = Math.max(w, h) * 0.1 + 6, side = Math.max(w, h) + m * 2;
    const vx = (x0 + x1) / 2 - side / 2, vy = (y0 + y1) / 2 - side / 2;
    return `<svg viewBox="${f2(vx)} ${f2(vy)} ${f2(side)} ${f2(side)}" aria-hidden="true"><clipPath id="${id}"><path d="${cg.surface}"/></clipPath>` +
      `<path d="${cg.surface}" fill="#f6ecdc" stroke="#dccab1" stroke-width="${f2(side / 50)}"/><circle r="${f2(side / 40)}" fill="#dccab1"/><g clip-path="url(#${id})">${layer(ICING.geom(p.st[i]), colOf(p.st[i]))}</g></svg>`;
  }

  /* ---------- the counter, the turntable, the sifter ---------- */
  function counter(W, H) {
    let s = `<rect x="-20" y="-20" width="${W + 40}" height="${H + 40}" fill="${C.marble}"/>`;
    s += `<path d="M-10 70c60 10 90 50 150 40s120 30 260 6M30 ${H + 10}c20-60 90-70 130-120s110-40 240-60M-10 230c40-10 70 10 110-20M260 ${H}c20-30 60-40 140-36" fill="none" stroke="${C.vein}" stroke-width="2.2" stroke-linecap="round"/>`;
    s += `<path d="M120 26c30 14 60 8 80 22M300 300c20-10 40-4 60-16" fill="none" stroke="${C.vein}" stroke-width="1.6" stroke-linecap="round"/>`;
    return s;
  }
  // the gold turntable's plate, as an ellipse (rx, ry): a circle from above, the same tilt as the cake in the win
  function plateTop(rx, ry) {
    return `<ellipse rx="${f2(rx)}" ry="${f2(ry)}" fill="${C.gold}" stroke="${OL}" stroke-width="3"/>` +
      `<ellipse rx="${f2(rx * 0.9)}" ry="${f2(ry * 0.9)}" fill="${C.goldL}" stroke="${OL}" stroke-width="2"/>`;
  }
  function sifter() {
    let s = `<rect x="34" y="-8" width="70" height="16" rx="8" fill="${C.navy}" stroke="${OL}" stroke-width="2.6"/><circle cx="104" cy="0" r="5.5" fill="${C.gold}" stroke="${OL}" stroke-width="2"/>`;
    s += `<circle r="40" fill="${C.gold}" stroke="${OL}" stroke-width="3"/><circle r="32" fill="#efe2c8" stroke="${OL}" stroke-width="2"/>`;
    for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) if (i * i + j * j <= 9) s += `<circle cx="${i * 8}" cy="${j * 8}" r="1.6" fill="${C.goldD}"/>`;
    return s;
  }
  // the order card: the cake to make, small, on a gold-edged card
  function orderCard(p, list, w = 96, h = 112) {
    const k = (w - 14) / 206;
    return `<rect x="0" y="4" width="${w}" height="${h}" rx="9" fill="#cbb79c"/><rect width="${w}" height="${h}" rx="9" fill="${C.paper}" stroke="${OL}" stroke-width="2.6"/>` +
      `<rect x="4" y="4" width="${w - 8}" height="${h - 8}" rx="6" fill="none" stroke="${C.gold}" stroke-width="2"/>` +
      `<g transform="translate(${w / 2} ${w / 2 - 1}) scale(${f2(k)})">${cakeTop(p, list, { edge: 4.5 })}</g>` +
      `<text x="${w / 2}" y="${h - 10}" text-anchor="middle" class="oc-t">the order</text>`;
  }

  /* ---------- the win: candles, the dome, the shop window ---------- */
  function candle(col) {
    return `<rect x="-4.5" y="-30" width="9" height="30" rx="3" fill="${col}" stroke="${OL}" stroke-width="2.2"/>` +
      `<line x1="0" y1="-30" x2="0" y2="-35" stroke="${OL}" stroke-width="1.8" stroke-linecap="round"/>`;
  }
  function flame() {
    return `<circle cy="-44" r="10" fill="#fbe8b4"/><path d="M0 -55c6.5 7.5 6.5 13 0 15c-6.5-2-6.5-7.5 0-15z" fill="#f2a24a" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/><path d="M0 -49c2.6 3 2.6 5.6 0 6.4c-2.6-.8-2.6-3.4 0-6.4z" fill="#ffdb74"/>`;
  }
  // the glass dome, as lines only (nothing see-through): outline, glints, a gold rim at the plate's tilt, a knob
  function dome(w, ry, h) {
    return `<path d="M${f2(-w)} 0A${f2(w)} ${f2(h)} 0 0 1 ${f2(w)} 0" fill="none" stroke="${OL}" stroke-width="2.8"/>` +
      `<path d="M${f2(-w * 0.68)} ${f2(-h * 0.5)}C${f2(-w * 0.56)} ${f2(-h * 0.74)} ${f2(-w * 0.4)} ${f2(-h * 0.84)} ${f2(-w * 0.22)} ${f2(-h * 0.9)}" fill="none" stroke="${C.glare}" stroke-width="5" stroke-linecap="round"/>` +
      `<path d="M${f2(w * 0.74)} ${f2(-h * 0.36)}L${f2(w * 0.8)} ${f2(-h * 0.2)}" fill="none" stroke="${C.glare}" stroke-width="4" stroke-linecap="round"/>` +
      `<path d="M${f2(-w)} 0A${f2(w)} ${f2(ry)} 0 0 0 ${f2(w)} 0" fill="none" stroke="${OL}" stroke-width="9" stroke-linecap="round"/><path d="M${f2(-w)} 0A${f2(w)} ${f2(ry)} 0 0 0 ${f2(w)} 0" fill="none" stroke="${C.gold}" stroke-width="5" stroke-linecap="round"/>` +
      `<circle cy="${f2(-h - 7)}" r="8" fill="${C.gold}" stroke="${OL}" stroke-width="2.4"/>`;
  }
  // the gold stand under the plate: a stem and a foot, both at the plate's tilt (q = ry / rx)
  function pedestal(len, q, s) {
    const fw = 46 * s, fr = fw * q;
    return `<path d="M${f2(-fw)} ${f2(len)}A${f2(fw)} ${f2(fr)} 0 0 0 ${f2(fw)} ${f2(len)}L${f2(fw * 0.55)} ${f2(len - 10 * s)}H${f2(-fw * 0.55)}Z" fill="${C.goldD}" stroke="${OL}" stroke-width="2.4" stroke-linejoin="round"/>` +
      `<ellipse cy="${f2(len - 10 * s)}" rx="${f2(fw * 0.55)}" ry="${f2(fw * 0.55 * q)}" fill="${C.gold}" stroke="${OL}" stroke-width="2.2"/>` +
      `<rect x="${f2(-9 * s)}" y="0" width="${f2(18 * s)}" height="${f2(Math.max(0, len - 10 * s))}" fill="${C.gold}" stroke="${OL}" stroke-width="2.4"/>`;
  }
  // the shop front (W wide, H high): the name band, the scalloped awning, the arched window and its marble shelf
  function shop(W, H, shelfY) {
    let s = `<rect x="-20" y="-20" width="${W + 40}" height="${H + 40}" fill="${C.navy}"/>`;
    s += `<rect x="-20" y="-20" width="${W + 40}" height="50" fill="${C.navyD}"/>`;
    s += `<text x="${W / 2}" y="22" text-anchor="middle" class="shop-name">PUDDING &amp; CO.</text>`;
    let aw = `M-6 30H${W + 6}V52`; const n = 10, bw = (W + 12) / n;
    for (let i = n - 1; i >= 0; i--) aw += `A${f2(bw / 2)} ${f2(bw / 2)} 0 0 1 ${f2(-6 + i * bw)} 52`;
    s += `<path d="${aw}Z" fill="${C.berry}" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>`;
    for (let i = 0; i < n; i++) s += `<circle cx="${f2(-6 + i * bw + bw / 2)}" cy="62" r="3.4" fill="${C.gold}" stroke="${OL}" stroke-width="1.5"/>`;
    const L = 30, R = W - 30, top = 80, bot = H - 4;
    s += `<path d="M${L} ${bot}V${top + 70}A${(R - L) / 2} 76 0 0 1 ${R} ${top + 70}V${bot}Z" fill="${C.gold}" stroke="${OL}" stroke-width="3"/>`;
    s += `<path d="M${L + 11} ${bot}V${top + 72}A${(R - L) / 2 - 11} 65 0 0 1 ${R - 11} ${top + 72}V${bot}Z" fill="${C.glass}" stroke="${OL}" stroke-width="2.4"/>`;
    s += `<path d="M66 ${top + 74}L98 ${top + 42}M76 ${top + 98}L120 ${top + 54}" stroke="${C.glare}" stroke-width="6" stroke-linecap="round"/>`;
    s += `<rect x="${L + 11}" y="${shelfY}" width="${R - L - 22}" height="${bot - shelfY}" fill="${C.marble}" stroke="${OL}" stroke-width="2.4"/>`;
    s += `<path d="M${L + 24} ${shelfY + 12}c40 6 60-6 110 2s90 14 150-4" fill="none" stroke="${C.vein}" stroke-width="2"/>`;
    s += `<rect x="-20" y="${bot}" width="${W + 40}" height="40" fill="${C.goldD}"/><line x1="-20" y1="${bot}" x2="${W + 20}" y2="${bot}" stroke="${OL}" stroke-width="2.6"/>`;
    return s;
  }
  function nameCard(text) {
    const w = Math.max(100, Math.min(170, text.length * 6.1 + 24));
    return `<g transform="rotate(-3)"><rect x="${f2(-w / 2)}" y="-16" width="${f2(w)}" height="32" rx="5" fill="${C.paper}" stroke="${OL}" stroke-width="2.2"/>` +
      `<rect x="${f2(-w / 2 + 3.5)}" y="-12.5" width="${f2(w - 7)}" height="25" rx="3" fill="none" stroke="${C.gold}" stroke-width="1.5"/>` +
      `<text y="5" text-anchor="middle" class="nc-t">${text}</text></g>`;
  }
  function foilBox() {
    return `<rect x="-26" y="-30" width="52" height="30" rx="3" fill="${C.gold}" stroke="${OL}" stroke-width="2.4"/>` +
      `<rect x="-30" y="-37" width="60" height="11" rx="3" fill="${C.goldL}" stroke="${OL}" stroke-width="2.4"/>` +
      `<rect x="-4.5" y="-37" width="9" height="37" fill="${C.berry}" stroke="${OL}" stroke-width="2"/>` +
      `<path d="M0 -38C-6 -50 -20 -50 -16 -42C-13 -37 -5 -37 0 -38Z" fill="${C.berry}" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>` +
      `<path d="M0 -38C6 -50 20 -50 16 -42C13 -37 5 -37 0 -38Z" fill="${C.berry}" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/><circle cy="-38" r="3.6" fill="${C.berry}" stroke="${OL}" stroke-width="1.8"/>`;
  }

  /* ---------- the patisserie behind the game ---------- */
  // A calm boutique wall: blush panelled wallpaper with cream mouldings, a pistachio scalloped valance at the top,
  // on wide screens a framed menu board and gold shelf brackets with cake boxes, and a navy pastry case at the floor.
  function backdrop(w, h) {
    const WALL = "#f1d6d2", PANEL = "#f6e1dc", MOULD = "#e2bcb6", DADO = "#e8c7c1";
    let s = `<rect width="${w}" height="${h}" fill="${WALL}"/>`;
    const caseH = Math.min(150, Math.max(96, h * 0.15)), caseY = h - caseH;
    const pw = w < 700 ? 118 : 150, gap = 26, n = Math.ceil((w + gap) / (pw + gap)) + 1, x0 = (w - (n * pw + (n - 1) * gap)) / 2;
    const top = 70, bottom = caseY - 64;
    for (let i = 0; i < n && bottom - top > 60; i++) {
      const x = x0 + i * (pw + gap);
      s += `<rect x="${f2(x)}" y="${top}" width="${pw}" height="${f2(bottom - top)}" rx="10" fill="${PANEL}" stroke="${MOULD}" stroke-width="3"/>`;
      s += `<rect x="${f2(x + 12)}" y="${top + 12}" width="${pw - 24}" height="${f2(bottom - top - 24)}" rx="6" fill="none" stroke="${MOULD}" stroke-width="1.6"/>`;
      s += `<rect x="${f2(x)}" y="${f2(bottom + 14)}" width="${pw}" height="34" rx="6" fill="${DADO}" stroke="${MOULD}" stroke-width="2"/>`;
    }
    s += `<rect x="0" y="${f2(bottom + 4)}" width="${w}" height="6" fill="${MOULD}"/>`;
    let v = `M-4 0H${w + 4}V30`; const bw = 44, m = Math.ceil((w + 8) / bw);
    for (let i = m - 1; i >= 0; i--) v += `A${bw / 2} ${bw / 2} 0 0 1 ${f2(-4 + i * bw)} 30`;
    s += `<path d="${v}Z" fill="#c4d9ad" stroke="#a9c391" stroke-width="2.5"/>`;
    for (let i = 0; i < m; i++) s += `<circle cx="${f2(-4 + i * bw + bw / 2)}" cy="40" r="3" fill="#e5c682"/>`;
    // only in a real margin beside the game (the game is about 1240 wide on big screens)
    const margin = (w - (w >= 1000 ? 1240 : 700)) / 2;
    if (margin >= 170) {
      const mx = 34, my = Math.max(120, h * 0.2), mw = Math.min(190, margin - 60);
      if (mw > 100) {
        s += `<rect x="${mx}" y="${f2(my)}" width="${f2(mw)}" height="${f2(mw * 1.3)}" rx="8" fill="#d9b05e" stroke="#b88a3e" stroke-width="3"/>`;
        s += `<rect x="${mx + 10}" y="${f2(my + 10)}" width="${f2(mw - 20)}" height="${f2(mw * 1.3 - 20)}" rx="4" fill="#3c4874"/>`;
        s += `<text x="${f2(mx + mw / 2)}" y="${f2(my + 42)}" text-anchor="middle" class="wall-menu">Menu</text>`;
        for (let k = 0; k < 5; k++) { const yy = my + 64 + k * (mw * 1.3 - 90) / 5; s += `<path d="M${mx + 26} ${f2(yy)}h${f2(mw * 0.42)}M${f2(mx + mw - 26 - mw * 0.14)} ${f2(yy)}h${f2(mw * 0.14)}" stroke="#d8cdb8" stroke-width="3" stroke-linecap="round"/>`; }
        const sx = w - 34 - mw;
        [0.24, 0.5].forEach((fy, j) => {
          const yy = h * fy + 40;
          s += `<rect x="${f2(sx)}" y="${f2(yy)}" width="${f2(mw)}" height="10" rx="3" fill="#d9b05e" stroke="#b88a3e" stroke-width="2"/>`;
          [sx + 16, sx + mw - 30].forEach((bx) => { s += `<path d="M${f2(bx)} ${f2(yy + 10)}v16q0 8 8 8h6" fill="none" stroke="#c99d4c" stroke-width="4" stroke-linecap="round"/>`; });
          const cols = j ? ["#f6e8cf", "#c4d9ad"] : ["#f4b4c1", "#f6e8cf", "#3c4874"];
          cols.forEach((c, q) => { const bx = sx + 14 + q * (mw - 28) / cols.length, bw2 = (mw - 28) / cols.length - 10, bh = 26 + (q % 2) * 8;
            s += `<rect x="${f2(bx)}" y="${f2(yy - bh)}" width="${f2(bw2)}" height="${bh}" rx="3" fill="${c}" stroke="#c9a59b" stroke-width="2"/><rect x="${f2(bx + bw2 / 2 - 3)}" y="${f2(yy - bh)}" width="6" height="${bh}" fill="#d9b05e"/>`; });
        });
      }
    }
    s += `<rect x="0" y="${f2(caseY)}" width="${w}" height="${f2(caseH)}" fill="#3c4874"/>`;
    s += `<rect x="0" y="${f2(caseY)}" width="${w}" height="${f2(caseH * 0.46)}" fill="#dce8e5"/>`;
    for (let x = 30, q = 0; x < w; x += 86, q++) {
      const k = q % 3, yb = caseY + caseH * 0.42;
      if (k === 0) s += `<rect x="${x}" y="${f2(yb - 18)}" width="40" height="18" rx="4" fill="#f4b4c1" stroke="#c9a59b" stroke-width="2"/><ellipse cx="${x + 20}" cy="${f2(yb - 18)}" rx="20" ry="5" fill="#f8d6da" stroke="#c9a59b" stroke-width="2"/>`;
      else if (k === 1) s += `<path d="M${x} ${f2(yb)}h44l-6 -14h-32z" fill="#e6b366" stroke="#c9a59b" stroke-width="2" stroke-linejoin="round"/><circle cx="${x + 22}" cy="${f2(yb - 17)}" r="5" fill="#a3365a"/>`;
      else s += `<circle cx="${x + 12}" cy="${f2(yb - 8)}" r="9" fill="#c4d9ad" stroke="#c9a59b" stroke-width="2"/><circle cx="${x + 32}" cy="${f2(yb - 8)}" r="9" fill="#f6e8cf" stroke="#c9a59b" stroke-width="2"/>`;
    }
    s += `<rect x="0" y="${f2(caseY - 5)}" width="${w}" height="8" fill="#d9b05e"/><rect x="0" y="${f2(caseY + caseH * 0.46)}" width="${w}" height="6" fill="#d9b05e"/>`;
    for (let x = 60; x < w; x += 170) s += `<rect x="${x}" y="${f2(caseY + caseH * 0.62)}" width="110" height="${f2(caseH * 0.26)}" rx="6" fill="none" stroke="#56628f" stroke-width="2.4"/>`;
    return s;
  }
  // the little rosette on the title plate
  function ornament() {
    let s = `<svg viewBox="0 0 34 34">`;
    for (let i = 0; i < 6; i++) { const a = i * 60; s += `<path transform="translate(17 18) rotate(${a})" d="M2 0C4.75 5.4 10.25 4.5 13 0C10.25 -4.5 4.75 -5.4 2 0Z" fill="#f4b4c1" stroke="${OL}" stroke-width="1.8"/>`; }
    return s + `<circle cx="17" cy="18" r="4.4" fill="${C.gold}" stroke="${OL}" stroke-width="1.8"/></svg>`;
  }

  return { C, OL, layer, cakeTop, outline, cardPic, counter, plateTop, sifter, orderCard, candle, flame, dome, pedestal, shop, nameCard, foilBox, backdrop, ornament, nid, colOf, base };
})();
