/* Best in Show drawings: the balance scale with its two pans (flat colour, house outline), drawn straight onto the show
 * table's cloth (the theme gives the table its look). A plain hanging number tag names each scale (rosettes are only
 * for prizes). There is no sign saying which way it tips: the beam itself tips a big, clear TILT degrees, or sits dead
 * level, and a little pointer on the post swings with it over a mark for level (Jaime, 2026-12-31). Items are pictures
 * (the theme's own art) drawn the same size, so size never gives a weight away.
 * The metal and pan colours come from the theme (WEIGH_THEMES[id].scale), so the beetles' brass and the gourds'
 * dusky gold each suit their cloth.
 *   ART.scale(sc, k, items, vals, opts) -> SVG markup for one scale, in a 360 x 160 box
 *   opts.narrow draws the grid's shorter-beamed scale in a NARROW box (268 x 160)
 *   ART.VIEW = { w: 360, h: 160 }, ART.NARROW, ART.pivot(narrow) = the beam's pivot x, ART.TILT = the tip in degrees */
window.ART = (function () {
  "use strict";
  const OL = "#7a4e32";
  const VIEW = { w: 360, h: 160 };
  // the narrow scale for the grid (two or three to a row): a shorter beam, the same pans, post and things, so the
  // things on it come out bigger in a half-width cell (Jaime, 2026-12-31: every scale in view at once)
  const NARROW = { w: 268, h: 160 };
  const TILT = 10;
  const DEF = { brass: "#e0ae48", brassD: "#b07f2a", brassL: "#f2cc72", pan: "#e8b955", panD: "#c9962e", chain: OL,
    tag: "#fbf3e4", tagText: "#5a3a26", chip: "#f2c94c", chipEmpty: "#fbf3e4", ring: "#ffe7a0", ringLine: "#d8475a", tick: "#fbf3e4", tickLine: "#4f7d52" };
  const pal = () => {
    const T = window.WEIGH_THEMES || {}, t = T[document.body && document.body.dataset.theme];
    return Object.assign({}, DEF, (t && t.scale) || {});
  };
  const f = (n) => Math.round(n * 10) / 10;
  // where the things on one pan stand (relative to the pan's middle, bottoms on the pan) and how big
  function spots(m) {
    if (m === 1) return [{ x: 0, y: 0, s: 70 }];
    if (m === 2) return [{ x: -29, y: 0, s: 58 }, { x: 29, y: 0, s: 58 }];
    return [{ x: -27, y: 0, s: 52 }, { x: 27, y: 0, s: 52 }, { x: 0, y: -38, s: 52 }];   // stacked: two below, one on top
  }
  const chip = (x, y, v, P) => `<g class="vchip"><rect x="${f(x - 10.5)}" y="${f(y - 9.5)}" width="21" height="19" rx="5.5" fill="${v ? P.chip : P.chipEmpty}" stroke="${OL}" stroke-width="1.8"${v ? "" : ` stroke-dasharray="3 2.4"`}/>` +
    (v ? `<text x="${f(x)}" y="${f(y + 5)}" text-anchor="middle" font-size="13.5" font-weight="600" fill="#5a3a26">${v}</text>` : "") + `</g>`;
  // a plain card tag hanging from a little nail on its string (not a rosette: rosettes are prizes)
  const tag = (x, y, k, P) => `<path d="M${x} ${y - 9}V${y - 1}" stroke="${OL}" stroke-width="1.4"/><circle cx="${x}" cy="${y - 10}" r="2" fill="${P.brassD}" stroke="${OL}" stroke-width="1.2"/>` +
    `<path d="M${x - 11} ${y + 4}L${x - 5} ${y - 1}H${x + 5}L${x + 11} ${y + 4}V${y + 21}Q${x + 11} ${y + 24} ${x + 8} ${y + 24}H${x - 8}Q${x - 11} ${y + 24} ${x - 11} ${y + 21}Z" fill="${P.tag}" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>` +
    `<circle cx="${x}" cy="${y + 3.6}" r="1.7" fill="none" stroke="${P.brassD}" stroke-width="1.3"/><text x="${x}" y="${y + 19.5}" font-size="13" font-weight="700" text-anchor="middle" fill="${P.tagText}">${k}</text>`;
  /* sc: { l, r, tip }; k: its number from 1; items: [{ src, name }] by index; vals: the player's weights (0 = none);
   * opts: { sel: the picked item or -1, agree: true for a tick } */
  function scale(sc, k, items, vals, opts = {}) {
    const P = pal();
    const W = opts.narrow ? NARROW.w : VIEW.w;
    const cx = W / 2, py = 28, half = opts.narrow ? 74 : 118, drop = 84, pw = 60, ang = (-sc.tip * TILT * Math.PI) / 180;
    // a flat backing that lights up when a hint points at this scale (css: .scale.flash .sc-panel)
    let s = `<rect class="sc-panel" x="3" y="3" width="${W - 6}" height="154" rx="12" fill="${P.ring}" fill-opacity="0"/>`;
    s += `<rect class="sc-hit" x="0" y="0" width="${W}" height="160" fill="#000" fill-opacity="0"/>`;
    // the base, the post and the level mark the pointer swings over
    s += `<ellipse cx="${cx}" cy="155" rx="44" ry="4" fill="${P.shadow || "#00000022"}"/>`;
    s += `<rect x="${cx - 34}" y="142" width="68" height="12" rx="6" fill="${P.brassD}" stroke="${OL}" stroke-width="2.3"/>`;
    s += `<path d="M${cx - 15} 142Q${cx} 127 ${cx + 15} 142Z" fill="${P.brass}" stroke="${OL}" stroke-width="2.2" stroke-linejoin="round"/>`;
    s += `<rect x="${cx - 4.5}" y="${py}" width="9" height="${134 - py}" fill="${P.brass}" stroke="${OL}" stroke-width="2.2"/>`;
    s += `<path d="M${cx - 2} ${py + 12}V${130}" stroke="${P.brassL}" stroke-width="1.6" stroke-linecap="round"/>`;
    // the dial: a little plate on the post with one mark for level
    s += `<path d="M${cx - 17} 96A17 17 0 0 1 ${cx + 17} 96Z" fill="${P.tag}" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>` +
      `<path d="M${cx} 80.5V86" stroke="${OL}" stroke-width="2.2" stroke-linecap="round"/><path d="M${cx - 12} 90l2.4 1.4M${cx + 12} 90l-2.4 1.4" stroke="${P.brassD}" stroke-width="1.6" stroke-linecap="round"/>`;
    const ends = [-1, 1].map((sg) => [cx + sg * half * Math.cos(ang), py + sg * half * Math.sin(ang)]);
    let back = "", front = "", rings = "";
    [sc.l, sc.r].forEach((list, side) => {
      const e = ends[side], panY = e[1] + drop;
      back += `<path d="M${f(e[0])} ${f(e[1])}L${f(e[0] - pw + 6)} ${f(panY)}M${f(e[0])} ${f(e[1])}L${f(e[0] + pw - 6)} ${f(panY)}" stroke="${P.chain}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`;
      let its = "";
      const sp = spots(list.length);
      list.forEach((it, j) => {
        const p = sp[j], x = e[0] + p.x, by = panY + p.y + 2, item = items[it] || {};
        if (opts.sel === it) rings += P.hl ? P.hl(x, by - p.s * 0.46, p.s * 0.56, p.s * 0.54, p.s) : `<ellipse cx="${f(x)}" cy="${f(by - p.s * 0.46)}" rx="${f(p.s * 0.56)}" ry="${f(p.s * 0.54)}" fill="${P.ring}" stroke="${P.ringLine}" stroke-width="2.8"/>`;
        its += `<g class="sc-item" data-i="${it}"><rect x="${f(x - p.s / 2)}" y="${f(by - p.s)}" width="${p.s}" height="${p.s}" fill="#000" fill-opacity="0"/>` +
          (item.src ? `<image href="${item.src}" x="${f(x - p.s / 2)}" y="${f(by - p.s)}" width="${p.s}" height="${p.s}"/>` : "") + `</g>`;
      });
      // the pan: a shallow dish with a rim and a lip line
      its += `<path d="M${f(e[0] - pw)} ${f(panY)}L${f(e[0] + pw)} ${f(panY)}Q${f(e[0] + pw - 6)} ${f(panY + 13)} ${f(e[0])} ${f(panY + 13)}Q${f(e[0] - pw + 6)} ${f(panY + 13)} ${f(e[0] - pw)} ${f(panY)}Z" fill="${P.pan}" stroke="${OL}" stroke-width="2.4" stroke-linejoin="round"/>`;
      its += `<path d="M${f(e[0] + pw - 14)} ${f(panY + 5)}Q${f(e[0] + pw - 22)} ${f(panY + 10)} ${f(e[0] + 8)} ${f(panY + 10.4)}" fill="none" stroke="${P.panD}" stroke-width="2" stroke-linecap="round"/>`;
      // the player's numbers, in a row on the pan's front
      const m = list.length, gap = 25;
      list.forEach((it, j) => { its += chip(e[0] + (j - (m - 1) / 2) * gap, panY + 11, vals[it] | 0, P); });
      front += its;
    });
    s += `<g class="sc-move">` + back;
    // the pointer hangs from the pivot and swings with the beam
    s += `<path d="M${cx} ${py}L${f(cx + 64 * Math.sin(-ang))} ${f(py + 64 * Math.cos(ang))}" stroke="${OL}" stroke-width="3.2" stroke-linecap="round"/>`;
    s += `<line x1="${f(ends[0][0])}" y1="${f(ends[0][1])}" x2="${f(ends[1][0])}" y2="${f(ends[1][1])}" stroke="${OL}" stroke-width="10" stroke-linecap="round"/><line x1="${f(ends[0][0])}" y1="${f(ends[0][1])}" x2="${f(ends[1][0])}" y2="${f(ends[1][1])}" stroke="${P.brass}" stroke-width="5.4" stroke-linecap="round"/>`;
    ends.forEach((e) => { s += `<circle cx="${f(e[0])}" cy="${f(e[1])}" r="4.6" fill="${P.brassD}" stroke="${OL}" stroke-width="1.8"/>`; });
    s += `<circle cx="${cx}" cy="${py}" r="8.4" fill="${P.brass}" stroke="${OL}" stroke-width="2.2"/><circle cx="${cx}" cy="${py}" r="2.6" fill="${OL}"/>`;
    s += rings + front + `</g>`;
    s += tag(17, 12, k, P);
    s += `<g class="sc-tick"${opts.agree ? "" : ` visibility="hidden"`}><circle cx="${W - 18}" cy="17" r="13" fill="${P.tick}" stroke="${OL}" stroke-width="2.2"/><path d="M${W - 24.5} 17.5l4.5 4.5l8 -9" fill="none" stroke="${P.tickLine}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></g>`;
    return s;
  }
  return { OL, VIEW, NARROW, TILT, scale, spots, pivot: (narrow) => (narrow ? NARROW.w : VIEW.w) / 2 };
})();
