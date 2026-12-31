/* Weigh-In drawings: the brass balance scale with its two pans (flat colour, house outline), drawn straight onto the
 * show table's felt (js/app.js gives the table its theme). A plain number tag names each scale (rosettes are only for
 * prizes), and a little sign on the post says which way it tips: <, = or >. Items are pictures (the theme's own art)
 * drawn the same size, so size never gives a weight away.
 *   ART.scale(sc, k, items, vals, opts) -> SVG markup for one scale, in a 360 x 160 box
 *   ART.VIEW = { w: 360, h: 160 } */
window.ART = (function () {
  "use strict";
  const OL = "#7a4e32";
  const VIEW = { w: 360, h: 160 };
  const BRASS = "#e0ae48", BRASS_D = "#b07f2a", PAN = "#e8b955";
  // where the things on one pan stand (relative to the pan's middle, bottoms on the pan) and how big
  function spots(m) {
    if (m === 1) return [{ x: 0, y: 0, s: 70 }];
    if (m === 2) return [{ x: -29, y: 0, s: 58 }, { x: 29, y: 0, s: 58 }];
    return [{ x: -27, y: 0, s: 52 }, { x: 27, y: 0, s: 52 }, { x: 0, y: -38, s: 52 }];   // stacked: two below, one on top
  }
  const chip = (x, y, v) => `<g class="vchip"><rect x="${x - 10.5}" y="${y - 9.5}" width="21" height="19" rx="5.5" fill="${v ? "#f2c94c" : "#fbf3e4"}" stroke="${OL}" stroke-width="1.8"${v ? "" : ` stroke-dasharray="3 2.4"`}/>` +
    (v ? `<text x="${x}" y="${y + 5}" text-anchor="middle" font-size="13.5" font-weight="600" fill="#5a3a26">${v}</text>` : "") + `</g>`;
  // a plain luggage-style number tag (not a rosette: rosettes are prizes)
  const tag = (x, y, k) => `<path d="M${x - 2} ${y - 11}H${x + 22}Q${x + 26} ${y - 11} ${x + 26} ${y - 7}V${y + 7}Q${x + 26} ${y + 11} ${x + 22} ${y + 11}H${x - 2}L${x - 10} ${y}Z" fill="#fbf3e4" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>` +
    `<circle cx="${x - 3}" cy="${y}" r="2" fill="${OL}"/><text x="${x + 12}" y="${y + 5.5}" font-size="15" font-weight="700" text-anchor="middle" fill="#5a3a26">${k}</text>`;
  /* sc: { l, r, tip }; k: its number from 1; items: [{ src, name }] by index; vals: the player's weights (0 = none);
   * opts: { sel: the picked item or -1, agree: true for a tick } */
  function scale(sc, k, items, vals, opts = {}) {
    const cx = 180, py = 28, half = 118, drop = 84, pw = 60, ang = (-sc.tip * 7 * Math.PI) / 180;
    let s = `<rect class="sc-hit" x="0" y="0" width="360" height="160" fill="#000" fill-opacity="0"/>`;
    // the base and the post, with the sign
    s += `<rect x="${cx - 34}" y="142" width="68" height="12" rx="6" fill="${BRASS_D}" stroke="${OL}" stroke-width="2.3"/>`;
    s += `<path d="M${cx - 14} 142Q${cx} 128 ${cx + 14} 142Z" fill="${BRASS}" stroke="${OL}" stroke-width="2.2"/>`;
    s += `<rect x="${cx - 4.5}" y="${py}" width="9" height="${134 - py}" fill="${BRASS}" stroke="${OL}" stroke-width="2.2"/>`;
    const sym = sc.tip > 0 ? "&gt;" : sc.tip < 0 ? "&lt;" : "=";
    s += `<rect x="${cx - 15}" y="90" width="30" height="26" rx="8" fill="#fbf3e4" stroke="${OL}" stroke-width="2"/><text x="${cx}" y="${sc.tip ? 110 : 109.5}" font-size="20" font-weight="700" text-anchor="middle" fill="${OL}">${sym}</text>`;
    const ends = [-1, 1].map((sg) => [cx + sg * half * Math.cos(ang), py + sg * half * Math.sin(ang)]);
    let back = "", front = "", rings = "";
    [sc.l, sc.r].forEach((list, side) => {
      const e = ends[side], panY = e[1] + drop;
      back += `<path d="M${e[0]} ${e[1]}L${e[0] - pw + 5} ${panY}M${e[0]} ${e[1]}L${e[0] + pw - 5} ${panY}" stroke="${OL}" stroke-width="1.8" fill="none"/>`;
      let its = "";
      const sp = spots(list.length);
      list.forEach((it, j) => {
        const p = sp[j], x = e[0] + p.x, by = panY + p.y + 2, item = items[it] || {};
        if (opts.sel === it) rings += `<ellipse cx="${x}" cy="${by - p.s * 0.46}" rx="${p.s * 0.56}" ry="${p.s * 0.54}" fill="#ffe7a0" stroke="#d8475a" stroke-width="2.8"/>`;
        its += `<g class="sc-item" data-i="${it}"><rect x="${x - p.s / 2}" y="${by - p.s}" width="${p.s}" height="${p.s}" fill="#000" fill-opacity="0"/>` +
          (item.src ? `<image href="${item.src}" x="${x - p.s / 2}" y="${by - p.s}" width="${p.s}" height="${p.s}"/>` : "") + `</g>`;
      });
      its += `<path d="M${e[0] - pw} ${panY}L${e[0] + pw} ${panY}Q${e[0] + pw - 6} ${panY + 13} ${e[0]} ${panY + 13}Q${e[0] - pw + 6} ${panY + 13} ${e[0] - pw} ${panY}Z" fill="${PAN}" stroke="${OL}" stroke-width="2.4" stroke-linejoin="round"/>`;
      // the player's numbers, in a row on the pan's front
      const m = list.length, gap = 25;
      list.forEach((it, j) => { its += chip(e[0] + (j - (m - 1) / 2) * gap, panY + 11, vals[it] | 0); });
      front += its;
    });
    s += `<g class="sc-move">` + back;
    s += `<line x1="${ends[0][0]}" y1="${ends[0][1]}" x2="${ends[1][0]}" y2="${ends[1][1]}" stroke="${OL}" stroke-width="9" stroke-linecap="round"/><line x1="${ends[0][0]}" y1="${ends[0][1]}" x2="${ends[1][0]}" y2="${ends[1][1]}" stroke="${BRASS}" stroke-width="4.5" stroke-linecap="round"/>`;
    ends.forEach((e) => { s += `<circle cx="${e[0]}" cy="${e[1]}" r="4.5" fill="${BRASS_D}" stroke="${OL}" stroke-width="1.8"/>`; });
    s += `<circle cx="${cx}" cy="${py}" r="8" fill="${BRASS}" stroke="${OL}" stroke-width="2.2"/><circle cx="${cx}" cy="${py}" r="2.6" fill="${OL}"/>`;
    s += rings + front + `</g>`;
    s += tag(16, 16, k);
    s += `<g class="sc-tick"${opts.agree ? "" : ` visibility="hidden"`}><circle cx="342" cy="17" r="13" fill="#fbf3e4" stroke="${OL}" stroke-width="2.2"/><path d="M335.5 17.5l4.5 4.5l8 -9" fill="none" stroke="#4f7d52" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></g>`;
    return s;
  }
  return { OL, VIEW, scale, spots };
})();
