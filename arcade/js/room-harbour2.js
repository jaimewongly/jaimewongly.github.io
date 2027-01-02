/* Cozy Arcade rooms: the Harbour's boathouse, REFINED STUDY (room.html?b=harbour2). Unlisted (Jaime, 2026-12-26).
 *
 * The same room as room-harbour.js (the same slots, the same Feeding Time), redrawn by REFINED.md: muted earthy
 * tones, the light from the porthole and a shade side, thinner lines, a lived-in wall. The original stays as it is.
 *
 * A snug boathouse by the water: a round porthole onto the harbour, a fish tank, a window seat with a friend and a
 * blanket. You pick the boat out in the water, the shells on the shelf, the friend in the fish tank (from the sea
 * friends you have made in Two by Two once there are any, otherwise all of them), the blanket, the friend on the
 * seat and the lantern.
 *
 * The harbour's games, each with a little nod in the room:
 *   Two by Two (Sea Friends)  the friend in the fish tank: its own sea-friend drawings
 *   Fish Tanks                the fish tank itself, plants, pebbles and bubbles
 *   Little Lagoons            the sand bucket with a starfish peeking over the rim
 *   Ducks Ahoy!               the rubber duck bobbing in the washtub
 *   Wobble Rock               the stone head out in the water, a stack of stones balanced on it
 *   Tiki Getaway              the carved tiki mask on the wall
 *
 * Round 2 (Jaime): a lovelier fish tank (deeper water, coloured gravel, plants, an ornament you pick), and the
 * garland, the wall hanging, the rug, the seat, the wall and the floor, in three tabs (By the Water, Cozy, Room).
 *
 * Scene: 390 x 600. The wall meets the floor at y 446. */
(function () {
  "use strict";
  const R = window.COZY_ROOMS, INK = R.INK, S = R.S;
  const C = { wood: "#a8743f", woodLight: "#c48e58", woodDark: "#74482d", gold: "#c9a050", soft: "#9a7a60" };
  const ROOM = "harbour2", W = 390, H = 600, FLOOR = 404;
  const P = (d, fill, w = 2.4) => `<path d="${d}" fill="${fill}" ${S(w)}/>`;
  const star = (x, y, r, fill, w = 0) => { let d = ""; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .52 : r; d += (i ? "L" : "M") + f1(x + q * Math.cos(a)) + "," + f1(y + q * Math.sin(a)); } return w ? `<path d="${d}Z" fill="${fill}" ${S(w)}/>` : `<path d="${d}Z" fill="${fill}" stroke="${fill}" stroke-width="1.6" stroke-linejoin="round"/>`; };
  const scallop = (x, y, k, fill, line) => `<path d="M${x},${y + 5 * k} L${x - 7 * k},${y - 2 * k} C${x - 7 * k},${y - 8 * k} ${x + 7 * k},${y - 8 * k} ${x + 7 * k},${y - 2 * k}Z" fill="${fill}"/>` +
    (line ? `<path d="M${x},${y + 4 * k} L${x - 3.5 * k},${y - 5 * k} M${x},${y + 4 * k} V${y - 6 * k} M${x},${y + 4 * k} L${x + 3.5 * k},${y - 5 * k}" stroke="${line}" stroke-width="${1.3 * k}" stroke-linecap="round"/>` : "");
  const anchor = (x, y, k, c) => `<g fill="none" stroke="${c}" stroke-width="${2.2 * k}" stroke-linecap="round"><circle cx="${x}" cy="${y - 7 * k}" r="${2.2 * k}"/><path d="M${x},${y - 5 * k} V${y + 6 * k} M${x - 4 * k},${y - 2 * k} H${x + 4 * k} M${x - 6 * k},${y + 1 * k} C${x - 6 * k},${y + 6 * k} ${x + 6 * k},${y + 6 * k} ${x + 6 * k},${y + 1 * k}"/></g>`;
  // ---------- the refined look (REFINED.md v1): earthy flat tones, the light from the window, thinner lines ----------
  const f1 = (n) => (+n).toFixed(1);
  const GR = { deep: "#4f7a45", mid: "#6e9a52", light: "#97b872", olive: "#8a9a4a", fern: "#5d8a50" };
  const RF = R.refined;
  const shadowE = (cx, cy, rx, ry, o = .18) => `<g pointer-events="none">${RF.contactShadow({ cx, cy, rx, ry, opacity: o })}</g>`;
  const dimSide = (h, w = 90, foot = 70) => `<g pointer-events="none">${RF.dimCorner({ side: "right", w, foot, h }, 390)}</g>`;
  const dimP = (d, o = .1) => `<path d="${d}" fill="#3a2a1a" opacity="${o}" pointer-events="none"/>`;
  const hash = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
  // one leaf: its stalk end at x,y, pointing along rot (degrees)
  const leafR = (x, y, rot, k, c) => `<path d="M0,0 C3,-4.5 9,-5.5 13,-1 C9,3 3,3.5 0,0Z" fill="${c}" ${S(1.1 / k)} transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(rot)}) scale(${f1(k)})"/>`;
  // a trailing stem from x,y falling len px (the base's ivy)
  const vine = (x, y, len, sway, k = 1, n = 8) => RF.ivy({ x, y, len, dir: sway < 0 ? -1 : 1, leaves: n });
  // a plant in a terracotta pot, the pot's foot at x,y
  function potPlant(x, y, k = 1, pot = "#b87048", kind = "leafy") {
    let lv = "";
    if (kind === "herb") for (let i = 0; i < 9; i++) { const a = -150 + i * 15; lv += leafR(f1(Math.cos(a * Math.PI / 180) * 3), -22 + (i % 3), a, .78 + (i % 2) * .2, [GR.mid, GR.light, GR.olive][i % 3]); }
    else [[-3, -22, -128, 1.25, GR.deep], [3, -22, -52, 1.25, GR.mid], [0, -24, -96, 1.45, GR.fern], [-4, -21, -160, 1.05, GR.light], [4, -21, -20, 1.05, GR.light], [1, -23, -72, 1.15, GR.olive], [-1, -23, -112, 1.1, GR.mid]]
      .forEach(([a, b, r, q, c]) => { lv += leafR(a, b, r, q, c); });
    return `<g transform="translate(${x} ${y}) scale(${k})">${lv}<path d="M-10,-21 L-7.5,0 H7.5 L10,-21Z" fill="${pot}" ${S(1.6 / k)}/>` +
      `<path d="M1,-20 L2,-1 H7.4 L9.6,-20Z" fill="#3a2a1a" opacity=".14"/><rect x="-12" y="-25" width="24" height="6" rx="1.5" fill="${pot}" ${S(1.6 / k)}/><path d="M-10.5,-23.6 H3" stroke="#d8a874" stroke-width="1.4" stroke-linecap="round" opacity=".8"/></g>`;
  }
  // books standing on y from x: each [w, h, colour, lean]; a lean tips a book against the one before
  function books(x, y, list) {
    let s = "", xx = x;
    list.forEach(([w, h, c, lean]) => {
      const b = `<rect x="0" y="${-h}" width="${w}" height="${h}" rx="1" fill="${c}" ${S(1.4)}/><rect x="1" y="${-h + 3.4}" width="${w - 2}" height="2.4" fill="#3a2a1a" opacity=".24"/><rect x="1" y="-6.4" width="${w - 2}" height="2.4" fill="#3a2a1a" opacity=".24"/>` +
        `<path d="M1,${-h + 4.6} H${w - 1} M1,-5.2 H${w - 1}" stroke="#d4a843" stroke-width=".9"/>` + (h > 20 ? `<rect x="1.6" y="${f1(-h * .62)}" width="${f1(w - 3.2)}" height="${f1(Math.min(7, h * .2))}" rx=".8" fill="#efe4cc" opacity=".85"/>` : "") + `<path d="M${f1(w * .62)},${-h + 1} V-1" stroke="#fff8e8" stroke-width=".9" opacity=".3"/>`;
      s += lean ? `<g transform="translate(${f1(xx + 2)} ${y}) rotate(${lean})">${b}</g>` : `<g transform="translate(${xx} ${y})">${b}</g>`;
      xx += w + (lean ? 6 : 0);
    });
    return s;
  }
  // a book lying flat: its left foot at x,y
  const bookFlat = (x, y, w, h, c, page = "#f5ecd6") => { const bd = Math.max(1.4, h * .2);
    return `<rect x="${x}" y="${y - h}" width="${w}" height="${h}" rx="1.2" fill="${c}" ${S(1.3)}/><rect x="${x + 3.4}" y="${f1(y - h + bd)}" width="${f1(w - 4.6)}" height="${f1(h - 2 * bd)}" fill="${page}"/>` +
      `<path d="M${x + 4.4},${f1(y - h / 2)} H${f1(x + w - 1.8)}" stroke="#d6c8a6" stroke-width=".8"/><path d="M${x + 3.4},${y - h} V${y}" stroke="#3a2a1a" stroke-width="1.1" opacity=".28"/>`; };
  // a glass pantry jar on y: contents colour, lid colour, a paper label
  // a glass pantry jar on y: contents colour, lid colour, a paper label (mark: wheat, cube, bean or none = handwriting),
  // twine tied under the lid and a knob on top
  const pantryJar = (x, y, w, h, fill, lid, mark = "") => {
    const lx = x - w / 2 + 3, lw = w - 6, ly = y - h * .52, lh = Math.max(6, h * .28), cx = x, cy = ly + lh / 2;
    const ink = `stroke="#8a5a3a" stroke-width="1.1" stroke-linecap="round" fill="none"`;
    const m = mark === "wheat" ? `<path d="M${cx},${f1(cy + 2.6)} V${f1(cy - 2.8)} M${cx},${f1(cy - .6)} l-1.8,-1.8 M${cx},${f1(cy - .6)} l1.8,-1.8 M${cx},${f1(cy + 1.6)} l-1.8,-1.8 M${cx},${f1(cy + 1.6)} l1.8,-1.8" ${ink}/>`
      : mark === "cube" ? `<rect x="${f1(cx - 2.2)}" y="${f1(cy - 2.2)}" width="4.4" height="4.4" rx=".6" fill="#efe4cc" stroke="#8a5a3a" stroke-width="1"/>`
      : mark === "bean" ? `<ellipse cx="${cx}" cy="${f1(cy)}" rx="2.8" ry="1.9" fill="#8a5a3a"/><path d="M${f1(cx - 1.8)},${f1(cy + .6)} Q${cx},${f1(cy - .6)} ${f1(cx + 1.8)},${f1(cy + .2)}" stroke="#d8a874" stroke-width=".9" fill="none"/>`
      : `<path d="M${f1(lx + 2)},${f1(cy - 1)} H${f1(lx + lw - 2)} M${f1(lx + 2)},${f1(cy + 1.6)} H${f1(lx + lw - 4)}" ${ink}/>`;
    return `<rect x="${x - w / 2}" y="${y - h}" width="${w}" height="${h}" rx="3" fill="#b9d6d3" ${S(1.5)}/>` +
      `<rect x="${x - w / 2 + 2}" y="${f1(y - h * .66)}" width="${w - 4}" height="${f1(h * .66 - 2)}" rx="2" fill="${fill}"/>` +
      `<path d="M${x - w / 2 + 2},${f1(y - h * .66)} q${(w - 4) / 4},-1.6 ${(w - 4) / 2},0 t${(w - 4) / 2},0" fill="none" stroke="#3a2a1a" stroke-width="1" opacity=".2"/>` +
      `<rect x="${f1(lx)}" y="${f1(ly)}" width="${f1(lw)}" height="${f1(lh)}" rx="1.2" fill="#f5ecd6" ${S(1)}/>${m}` +
      `<path d="M${x - w / 2 + 3},${y - h + 4} V${f1(y - h * .72)}" stroke="#e8f2ee" stroke-width="1.6" stroke-linecap="round"/>` +
      `<rect x="${x - w / 2 - 1}" y="${y - h - 5}" width="${w + 2}" height="6" rx="1.5" fill="${lid}" ${S(1.4)}/>` +
      `<path d="M${x - w / 2 + .5},${y - h + 2.4} H${x + w / 2 - .5}" stroke="#c9a050" stroke-width="1.4"/><path d="M${x + w / 2 - 3},${y - h + 2.4} l2,4 M${x + w / 2 - 3},${y - h + 2.4} l-1,4.4" stroke="#c9a050" stroke-width="1.1" stroke-linecap="round"/>` +
      `<rect x="${f1(x - w * .15)}" y="${y - h - 8}" width="${f1(w * .3)}" height="3.6" rx="1.2" fill="${lid}" ${S(1.2)}/>`;
  };
  // a picture frame (the art drawn inside the given box by the caller)
  const frameR = (x, y, w, h, wood, mat, art, oval) => oval
    ? `<ellipse cx="${x + w / 2}" cy="${y + h / 2}" rx="${w / 2}" ry="${h / 2}" fill="${wood}" ${S(1.7)}/><ellipse cx="${x + w / 2}" cy="${y + h / 2}" rx="${w / 2 - 4}" ry="${h / 2 - 4}" fill="${mat}" ${S(1.2)}/>${art}`
    : `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1.5" fill="${wood}" ${S(1.7)}/><rect x="${x + 4}" y="${y + 4}" width="${w - 8}" height="${h - 8}" fill="${mat}" ${S(1.2)}/>${art}`;
  // the light from the window (the base's lightShaft): win and patch boxes, still when reduced
  const lightShaft = (win, patch, reduced) => `<g pointer-events="none">${RF.lightShaft({ win, patch, reduced, shaft: .24, glow: .36 })}</g>`;
  const RF_CSS = `.rm-anim.rf-stir{animation:rf-stir 7s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 0}@keyframes rf-stir{0%,100%{transform:skewX(0)}50%{transform:skewX(1.6deg)}}`;

  // a shelf: its top surface (lit), its front edge, iron brackets and the dim under it
  function shelfPlank(o, x, y, w) {
    const br = (bx, d) => `<path d="M${bx},${y + 8} V${y + 28} M${bx},${y + 8.6} H${bx + d * 18}" fill="none" stroke="#4a4a48" stroke-width="2.6" stroke-linecap="round"/>` +
      `<path d="M${bx},${y + 25} C${bx + d * 4},${y + 17} ${bx + d * 10},${y + 11} ${bx + d * 16},${y + 9.5}" fill="none" stroke="#4a4a48" stroke-width="2" stroke-linecap="round"/><path d="M${bx + d * 7},${y + 15.5} c${d * -3},-1 ${d * -3},-5 0,-5" fill="none" stroke="#4a4a48" stroke-width="1.4" stroke-linecap="round"/>` +
      `<circle cx="${bx}" cy="${y + 14}" r="1.1" fill="#8d98a2"/><circle cx="${bx}" cy="${y + 23}" r="1.1" fill="#8d98a2"/>`;
    return br(x + 14, 1) + br(x + w - 14, -1) +
      dimP(`M${x},${y + 8} H${x + w} L${x + w - 4},${y + 16} H${x + 4}Z`, .14) +
      `<path d="M${x + 3},${y - 5} H${x + w - 3} L${x + w},${y} H${x}Z" fill="${o.l}" ${S(1.5)}/><rect x="${x}" y="${y}" width="${w}" height="8" rx="1" fill="${o.c}" ${S(1.7)}/><path d="M${x + 2},${y + 6} H${x + w - 2}" stroke="${o.d}" stroke-width="1.6"/>`;
  }
  // walls: { kind, b (base), s (shade), l (light), a (accent) }; kinds plaster, damask, sprig, tile, brick, panel
  function wallR(o, id, x, y, w, h) {
    let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${o.b}"/>`;
    if (o.kind === "damask") {
      const m = (cx, cy) => `<path d="M${cx},${cy - 14} C${cx + 6},${cy - 6} ${cx + 8},${cy - 2} ${cx},${cy + 8} C${cx - 8},${cy - 2} ${cx - 6},${cy - 6} ${cx},${cy - 14}Z` +
        `M${cx},${cy + 8} C${cx + 9},${cy + 9} ${cx + 13},${cy + 16} ${cx + 7},${cy + 22} C${cx + 6},${cy + 16} ${cx + 3},${cy + 12} ${cx},${cy + 8}Z M${cx},${cy + 8} C${cx - 9},${cy + 9} ${cx - 13},${cy + 16} ${cx - 7},${cy + 22} C${cx - 6},${cy + 16} ${cx - 3},${cy + 12} ${cx},${cy + 8}Z` +
        `M${cx - 3},${cy - 18} C${cx - 3},${cy - 22} ${cx + 3},${cy - 22} ${cx + 3},${cy - 18}Z" fill="${o.s}"/>`;
      s += `<defs><pattern id="${id}" x="${x}" y="${y}" width="44" height="60" patternUnits="userSpaceOnUse">${m(0, 18)}${m(44, 18)}${m(22, 48)}</pattern></defs><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${id})"/>`;
    } else if (o.kind === "sprig") {
      const m = (cx, cy, r) => `<g transform="translate(${cx} ${cy}) rotate(${r})"><path d="M0,6 C0,2 1,-1 3,-4" fill="none" stroke="${o.s}" stroke-width="1.3" stroke-linecap="round"/>` +
        `<path d="M0.5,2 C-3,0 -5,1 -6,3 C-3,4 -1,3.5 0.5,2Z M1.5,-1 C4,-3 6,-2 7,0 C4,1 2.5,0.5 1.5,-1Z" fill="${o.s}"/><path d="M3,-4 C1,-6 2,-9 4,-8.5 C5.5,-10 8,-8 6.5,-6 C7,-4 4.5,-3 3,-4Z" fill="${o.a}"/></g>`;
      s += `<defs><pattern id="${id}" x="${x}" y="${y}" width="40" height="40" patternUnits="userSpaceOnUse">${m(10, 11, -10)}${m(30, 31, 14)}</pattern></defs><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${id})"/>`;
    } else if (o.kind === "wheat") {
      const ear = (cx, cy, r) => { let g = `<path d="M0,10 C0,4 0,-2 0,-9" fill="none" stroke="${o.s}" stroke-width="1.3" stroke-linecap="round"/>`;
        for (let i = 0; i < 4; i++) { const yy = -7 + i * 3.6; g += `<ellipse cx="-1.9" cy="${f1(yy)}" rx="2.4" ry="1.3" transform="rotate(-38 -1.9 ${f1(yy)})" fill="${o.a}"/><ellipse cx="1.9" cy="${f1(yy)}" rx="2.4" ry="1.3" transform="rotate(38 1.9 ${f1(yy)})" fill="${o.a}"/>`; }
        return `<g transform="translate(${cx} ${cy}) rotate(${r})">${g}<ellipse cx="0" cy="-10.4" rx="1.3" ry="2.2" fill="${o.a}"/></g>`; };
      s += `<defs><pattern id="${id}" x="${x}" y="${y}" width="48" height="52" patternUnits="userSpaceOnUse">${ear(12, 14, -8)}${ear(36, 40, 10)}</pattern></defs><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${id})"/>`;
    } else if (o.kind === "dado") {
      const top = y + h * .56, th = 13, tw = 26;
      [[.14, .16, .16, .06, "l"], [.66, .1, .2, .07, "l"], [.4, .36, .14, .05, "s"]].forEach(([a, b, rw, rh, t]) => {
        const cx = x + a * w, cy = y + b * h, rx = rw * w, ry = rh * h;
        s += `<path d="M${f1(cx - rx)},${f1(cy)} C${f1(cx - rx * .6)},${f1(cy - ry * 1.4)} ${f1(cx + rx * .4)},${f1(cy - ry)} ${f1(cx + rx)},${f1(cy - ry * .2)} C${f1(cx + rx * .7)},${f1(cy + ry)} ${f1(cx - rx * .3)},${f1(cy + ry * 1.2)} ${f1(cx - rx)},${f1(cy)}Z" fill="${o[t]}" opacity=".6"/>`; });
      s += `<rect x="${x}" y="${f1(top)}" width="${w}" height="${f1(y + h - top)}" fill="${o.tg}"/>`;
      for (let r = 0, yy = top + 1; yy < y + h; r++, yy += th) for (let c = 0, xx = x - (r % 2) * tw / 2; xx < x + w; c++, xx += tw) { const v = hash(r + 7, c);
        s += `<rect x="${f1(xx + 1)}" y="${f1(yy + 1)}" width="${tw - 2}" height="${th - 2}" rx="1.2" fill="${v > .78 ? o.tl : v < .2 ? o.ts : o.t}"/>`; }
      s += `<rect x="${x}" y="${f1(top - 6)}" width="${w}" height="8" fill="${o.r}" ${S(1.8)}/><path d="M${x},${f1(top + 1)} H${x + w}" stroke="#3a2a1a" stroke-width="1.6" opacity=".2"/>`;
    } else if (o.kind === "tile") {
      for (let r = 0, yy = y; yy < y + h; r++, yy += 26) for (let c = 0, xx = x; xx < x + w; c++, xx += 26) { const v = hash(r, c); if (v > .62) s += `<rect x="${xx}" y="${yy}" width="26" height="26" fill="${v > .86 ? o.s : o.l}" opacity=".7"/>`; }
      for (let yy = y + 26; yy < y + h; yy += 26) s += `<path d="M${x},${yy} H${x + w}" stroke="${o.s}" stroke-width="1.5"/>`;
      for (let xx = x + 26; xx < x + w; xx += 26) s += `<path d="M${xx},${y} V${y + h}" stroke="${o.s}" stroke-width="1.5"/>`;
    } else if (o.kind === "brick") {
      s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${o.m}"/>`;
      for (let r = 0, yy = y + 2; yy < y + h; r++, yy += 17) for (let c = 0, xx = x - (r % 2) * 18; xx < x + w; c++, xx += 36) { const v = hash(r, c); s += `<rect x="${xx + 1.5}" y="${yy}" width="33" height="14" rx="1.5" fill="${v > .7 ? o.l : v < .25 ? o.s : o.b}"/>`; }
    } else if (o.kind === "panel") {
      // raised panels on the lower part, plaster above; each panel lit on its upper-left edges
      const top = y + h * .58, ph = h - (top - y) - 26, n = Math.max(3, Math.round(w / 64)), pw = w / n;
      s += `<rect x="${x}" y="${top}" width="${w}" height="${h - (top - y)}" fill="${o.p}"/>`;
      for (let i = 0; i < n; i++) { const px = x + i * pw + 7, py = top + 14, ww = pw - 14;
        s += `<rect x="${f1(px)}" y="${py}" width="${f1(ww)}" height="${ph}" fill="${o.pl}"/><path d="M${f1(px + ww)},${py} V${py + ph} H${f1(px)}" fill="none" stroke="${o.ps}" stroke-width="2.4"/><rect x="${f1(px + 4)}" y="${py + 4}" width="${f1(ww - 8)}" height="${Math.max(0, ph - 8)}" fill="${o.p}"/>`; }
      s += `<rect x="${x}" y="${top - 5}" width="${w}" height="8" fill="${o.pl}" ${S(1.8)}/><path d="M${x},${top + 2} H${x + w}" stroke="${o.ps}" stroke-width="2"/>`;
    } else {
      // plaster: brushed limewash, long soft streaks a shade lighter or darker, scaled to stay small on big walls
      const n = Math.max(8, Math.round(w * h / 5200));
      for (let k = 0; k < n; k++) { const cx = x + hash(k, 11) * w, cy = y + hash(k, 12) * h, rx = 26 + hash(k, 13) * 34, ry = 2.4 + hash(k, 14) * 2.6, t = hash(k, 15) > .5 ? "l" : "s";
        s += `<path d="M${f1(cx - rx)},${f1(cy)} C${f1(cx - rx * .5)},${f1(cy - ry)} ${f1(cx + rx * .5)},${f1(cy - ry * 1.2)} ${f1(cx + rx)},${f1(cy - ry * .3)} C${f1(cx + rx * .4)},${f1(cy + ry)} ${f1(cx - rx * .4)},${f1(cy + ry * .8)} ${f1(cx - rx)},${f1(cy)}Z" fill="${o[t]}" opacity=".5"/>`; }
    }
    return s;
  }
  // floors in a soft 3/4 view, the boards and joins running back toward the wall: { kind, a, b, s (shade), l (light) }
  // kinds planks, tiles, flags; y is the wall's foot, h runs to the bottom of the picture
  function floorR(o, x, y, w, h) {
    const vx = x + w / 2, vy = y - 560, Y1 = y + h, at = (xf, yy) => vx + (xf - vx) * (yy - vy) / (Y1 - vy);
    let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${o.a}"/>`;
    if (o.kind === "tiles" || o.kind === "flags") {
      const rows = []; for (let yy = y, rh = 22 * h / 200; yy < Y1; yy += rh, rh *= 1.18) rows.push([yy, Math.min(Y1, yy + rh)]);
      const cw = o.kind === "flags" ? 58 : 46;
      let t2 = "";
      rows.forEach(([t, b], r) => {
        for (let xf = x - 260 + (o.kind === "flags" ? (r % 2) * 29 : 0), c = 0; xf < x + w + 260; c++) {
          const ww = o.kind === "flags" ? cw * (.7 + hash(r, c) * .7) : cw, v = hash(r + 3, c), g = o.kind === "flags" ? 2.4 : 0;
          t2 += `<path d="M${f1(at(xf + g, t + g))},${f1(t + g)} L${f1(at(xf + ww - g, t + g))},${f1(t + g)} L${f1(at(xf + ww - g, b - g))},${f1(b - g)} L${f1(at(xf + g, b - g))},${f1(b - g)}Z" fill="${v > .72 ? o.l : v < .2 ? o.b : o.a}"/>`;
          xf += ww;
        }
        if (o.kind === "tiles") t2 += `<path d="M${x},${f1(b)} H${x + w}" stroke="${o.s}" stroke-width="1.5"/>`;
      });
      if (o.kind === "tiles") for (let xf = x - 260; xf < x + w + 260; xf += cw) t2 += `<path d="M${f1(at(xf, y))},${y} L${f1(xf)},${Y1}" stroke="${o.s}" stroke-width="1.5"/>`;
      s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${o.kind === "flags" ? o.s : o.a}"/>` + t2;
    } else {
      const bw = 40;
      for (let xf = x - 300, i = 0; xf < x + w + 300; xf += bw, i++) {
        s += `<path d="M${f1(at(xf, y))},${y} L${f1(at(xf + bw, y))},${y} L${f1(xf + bw)},${Y1} L${f1(xf)},${Y1}Z" fill="${i % 2 ? o.a : o.b}"/>`;
        // butt joints across the board, and a grain line
        for (let k = 0; k < 2; k++) { const yy = y + (hash(i, k) * .8 + k * .45) * h * .7 + 8; if (yy < Y1 - 6) s += `<path d="M${f1(at(xf, yy))},${f1(yy)} L${f1(at(xf + bw, yy))},${f1(yy)}" stroke="${o.s}" stroke-width="1.5"/>`; }
        const gy = y + hash(i, 7) * h * .8 + 10, gx = xf + bw * (.3 + hash(i, 9) * .4);
        if (gy < Y1 - 14) s += `<path d="M${f1(at(gx, gy))},${f1(gy)} C${f1(at(gx + 3, gy + 8))},${f1(gy + 8)} ${f1(at(gx - 2, gy + 16))},${f1(gy + 16)} ${f1(at(gx + 1, gy + 24))},${f1(gy + 24)}" fill="none" stroke="${o.s}" stroke-width="1.2" opacity=".7"/>`;
        s += `<path d="M${f1(at(xf, y))},${y} L${f1(xf)},${Y1}" stroke="${o.s}" stroke-width="1.5"/>`;
      }
    }
    // the far end is a touch dimmer than the front (away from the light): a flat band under the skirting
    return s + `<rect x="${x}" y="${y}" width="${w}" height="16" fill="#3a2a1a" opacity=".12"/>`;
  }
  // a kilim rug in perspective: a border, a field and a stepped medallion; c = { border, field, mid, edge }
  // a recipe card pinned up by its corner: a red header with a little whisk, a drawn cupcake, two lines of handwriting;
  // (x, y) its top-left, k its size (1 = 27 wide)
  const recipeCard = (x, y, k = 1) => `<g transform="translate(${f1(x - 155 * k)} ${f1(y - 186 * k)}) scale(${k})">` + `<g transform="rotate(-4 168 204)"><path d="M155,186 H182 V222 L178,225 H155Z" fill="#f5ecd6" ${S(1.4)}/><path d="M182,222 L178,225 V222Z" fill="#d6c8a6" ${S(.9)}/>` +
      `<rect x="155" y="186" width="27" height="8" fill="#b85a4a" ${S(1.1)}/><path d="M164,188 V192.5 M162.2,188.6 C162.2,187 165.8,187 165.8,188.6 C165.8,191 164,191.6 164,191.6 C164,191.6 162.2,191 162.2,188.6Z" fill="none" stroke="#f5ecd6" stroke-width=".9"/><path d="M168,190 H178" stroke="#f5ecd6" stroke-width="1.3" stroke-linecap="round"/>` +
      `<path d="M159,206 L160.4,212 H165.6 L167,206Z" fill="#c98478" stroke="#8a5a3a" stroke-width=".9"/><path d="M158.6,206 C158,201 161,199.6 163,200.4 C165,199.6 168,201 167.4,206Z" fill="#efe4cc" stroke="#8a5a3a" stroke-width=".9"/><circle cx="163" cy="199.2" r="1.2" fill="#d9574a"/>` +
      `<path d="M170,201 q2,-1.6 4,0 t4,0 M170,206 q2,-1.6 4,0 t3,0 M158,216.5 q2.5,-1.6 5,0 t5,0 t5,0 t4,0" fill="none" stroke="#8a7a62" stroke-width="1" stroke-linecap="round"/></g>` +
      `<circle cx="157.6" cy="187.6" r="2.2" fill="#d9574a" ${S(.9)}/>` + `</g>`;
  // a fern in a clay pot, its foot on y: seven arching fronds, each a curved rib with paired leaflets that taper to the tip
  function fernR(x, y, k = 1, pot = "#b87048") {
    const b = y - 18 * k; let s = shadowE(x, y + 1, 18 * k, 3.6 * k, .18);
    const frond = (deg, len, c, i) => { const a = deg * Math.PI / 180, ux = Math.cos(a), uy = Math.sin(a), nx = -uy, ny = ux, droop = Math.abs(ux) * .55;
      const at = (t) => [x + ux * len * t, b + uy * len * t + droop * len * t * t];
      const [ex, ey] = at(1), [mx, my] = at(.5);
      let g = `<path d="M${f1(x)},${f1(b)} Q${f1(mx + ux * 2)},${f1(my - 4 * k)} ${f1(ex)},${f1(ey)}" fill="none" stroke="#3f6338" stroke-width="${f1(1.3 * k)}" stroke-linecap="round"/>`;
      for (let j = 1; j <= 7; j++) { const t = j / 8, [px, py] = at(t), L = (1 - t * .7) * 11 * k, sw = (1 - t) * .3 + .2;
        [-1, 1].forEach((sd) => { const qx = px + (nx * sd + ux * .6) * L, qy = py + (ny * sd + uy * .6) * L + droop * L * .3, dx = qx - px, dy = qy - py, dl = Math.hypot(dx, dy) || 1, ox = -dy / dl * L * .3, oy = dx / dl * L * .3, cx = (px + qx) / 2, cy = (py + qy) / 2;
          g += `<path d="M${f1(px)},${f1(py)} Q${f1(cx + ox)},${f1(cy + oy)} ${f1(qx)},${f1(qy)} Q${f1(cx - ox)},${f1(cy - oy)} ${f1(px)},${f1(py)}Z" fill="${c}" stroke="${INK}" stroke-width="${f1(.5 * k)}" stroke-linejoin="round"/>`; }); }
      return g; };
    [[-158, 30, "#4f7a45"], [-22, 30, "#4f7a45"], [-136, 34, "#5d8a50"], [-44, 34, "#5d8a50"], [-112, 36, "#6e9a52"], [-68, 36, "#6e9a52"], [-90, 32, "#7d9a5a"]].forEach(([d, l, c], i) => { s += frond(d, l * 1.15 * k, c, i); });
    s += `<path d="M${f1(x - 11 * k)},${f1(b)} H${f1(x + 11 * k)} L${f1(x + 8 * k)},${y} H${f1(x - 8 * k)}Z" fill="${pot}" ${S(1.6)}/><path d="M${f1(x + 3 * k)},${f1(b + 1)} H${f1(x + 10 * k)} L${f1(x + 7.4 * k)},${f1(y - .6)} H${f1(x + 2.4 * k)}Z" fill="#3a2a1a" opacity=".14"/>` +
      `<rect x="${f1(x - 12.5 * k)}" y="${f1(b - 3 * k)}" width="${f1(25 * k)}" height="${f1(5 * k)}" rx="1.5" fill="${pot}" ${S(1.5)}/><path d="M${f1(x - 10.5 * k)},${f1(b - 1.6 * k)} H${f1(x + 2 * k)}" stroke="#d8a874" stroke-width="1.2" stroke-linecap="round" opacity=".8"/>`;
    return s;
  }
  // a pebble lying at (x, y): an irregular rounded outline, flatter than tall, a shade side low on the right, a small
  // highlight up on the left; sand (a colour) buries its foot in a little drift; attr goes on the pebble's shape
  function pebbleR(x, y, rx, c, seed = 1, sand = "", attr = "") {
    const ry = rx * (.56 + .14 * hash(seed, 31)), n = 8, pts = [];
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, w = .86 + .22 * hash(seed + i, 37); pts.push([x + Math.cos(a) * rx * w, y + Math.sin(a) * ry * w * (Math.sin(a) > 0 ? .9 : 1)]); }
    let d = ""; for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; d += (i ? " Q" : "M" + f1((pts[n - 1][0] + p[0]) / 2) + "," + f1((pts[n - 1][1] + p[1]) / 2) + " Q") + f1(p[0]) + "," + f1(p[1]) + " " + f1(m[0]) + "," + f1(m[1]); }
    let s = `<path${attr} d="${d}Z" fill="${c}" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>` +
      `<path d="M${f1(x + rx * .9)},${f1(y - ry * .1)} C${f1(x + rx * .8)},${f1(y + ry * .7)} ${f1(x - rx * .2)},${f1(y + ry * .95)} ${f1(x - rx * .7)},${f1(y + ry * .5)} C${f1(x - rx * .1)},${f1(y + ry * .55)} ${f1(x + rx * .55)},${f1(y + ry * .35)} ${f1(x + rx * .9)},${f1(y - ry * .1)}Z" fill="#3a2a1a" opacity=".18" pointer-events="none"/>` +
      `<path d="M${f1(x - rx * .55)},${f1(y - ry * .2)} Q${f1(x - rx * .35)},${f1(y - ry * .62)} ${f1(x + rx * .05)},${f1(y - ry * .62)}" fill="none" stroke="#fff8e8" stroke-width="1.2" stroke-linecap="round" opacity=".75" pointer-events="none"/>`;
    if (sand) s += `<path d="M${f1(x - rx * 1.25)},${f1(y + ry * .95)} C${f1(x - rx * .7)},${f1(y + ry * .2)} ${f1(x + rx * .6)},${f1(y + ry * .25)} ${f1(x + rx * 1.2)},${f1(y + ry * .95)}Z" fill="${sand}" pointer-events="none"/><path d="M${f1(x - rx * 1.1)},${f1(y + ry * .8)} C${f1(x - rx * .6)},${f1(y + ry * .28)} ${f1(x + rx * .5)},${f1(y + ry * .3)} ${f1(x + rx * 1.05)},${f1(y + ry * .8)}" fill="none" stroke="#b8a070" stroke-width=".9" opacity=".7" pointer-events="none"/>`;
    return s;
  }
  // ---------- window views (REFINED.md "Window views"): layered hills, real trees with trunks, grounded houses ----------
  // a foliage mass with a scalloped edge (never a plain circle)
  function lobe(cx, cy, rx, ry, fill, seed = 1, n = 11, extra = "") {
    const pts = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 - Math.PI / 2, w = 1 + .1 * Math.sin(i * 2.7 + seed * 1.9) + .05 * Math.cos(i * 5.1 + seed); pts.push([cx + Math.cos(a) * rx * w, cy + Math.sin(a) * ry * w * (Math.sin(a) > .5 ? .84 : 1)]); }
    let d = `M${f1(pts[0][0])},${f1(pts[0][1])}`;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2; d += ` Q${f1(mx + (mx - cx) * .2)},${f1(my + (my - cy) * .2)} ${f1(q[0])},${f1(q[1])}`; }
    return `<path d="${d}Z" fill="${fill}"${extra}/>`;
  }
  // a tree standing on the ground at (x, y), h tall: a tapered, forked trunk and a crown of layered masses in four tones
  // (dark at the back and underneath, light where the sun catches the top), a few leaf strokes, its shadow on the grass
  const TREE_T = ["#3f6338", "#4f7a45", "#6e9a52", "#97b872"];
  function viewTree(x, y, h, seed = 1, T = TREE_T, trunk = "#6a4630", lw = 1) {
    const cw = h * .36, cy = y - h * .64;
    let s = `<ellipse cx="${f1(x + h * .06)}" cy="${f1(y)}" rx="${f1(cw * .8)}" ry="${f1(Math.max(1, h * .045))}" fill="#3a2a1a" opacity=".16"/>`;
    s += `<path d="M${f1(x - h * .055)},${f1(y)} C${f1(x - h * .03)},${f1(y - h * .2)} ${f1(x - h * .03)},${f1(y - h * .34)} ${f1(x - h * .02)},${f1(y - h * .5)} H${f1(x + h * .025)} C${f1(x + h * .03)},${f1(y - h * .34)} ${f1(x + h * .035)},${f1(y - h * .2)} ${f1(x + h * .06)},${f1(y)}Z" fill="${trunk}" stroke="${INK}" stroke-width="${lw}"/>` +
      `<path d="M${f1(x)},${f1(y - h * .38)} L${f1(x - h * .13)},${f1(y - h * .56)} M${f1(x + h * .01)},${f1(y - h * .42)} L${f1(x + h * .12)},${f1(y - h * .6)}" stroke="${trunk}" stroke-width="${f1(Math.max(1, h * .03))}" stroke-linecap="round"/>`;
    s += lobe(x + cw * .08, cy + h * .02, cw * 1.02, h * .3, T[0], seed, 13, ` stroke="${INK}" stroke-width="${lw}"`) +
      lobe(x - cw * .32, cy + h * .02, cw * .62, h * .2, T[1], seed + 1, 10) + lobe(x + cw * .36, cy - h * .04, cw * .58, h * .2, T[1], seed + 2, 10) +
      lobe(x - cw * .08, cy - h * .12, cw * .62, h * .17, T[2], seed + 3, 10) + lobe(x - cw * .3, cy - h * .17, cw * .3, h * .09, T[3], seed + 4, 8);
    for (let i = 0; i < 4; i++) { const a = i * 2.4 + seed, lx = x + Math.cos(a) * cw * .55, ly = cy + h * .06 + Math.sin(a) * h * .1;
      s += `<path d="M${f1(lx)},${f1(ly)} q${f1(cw * .12)},${f1(-h * .04)} ${f1(cw * .24)},${f1(-h * .01)}" fill="none" stroke="${T[0]}" stroke-width="${f1(Math.max(.8, h * .022))}" stroke-linecap="round"/>`; }
    return s;
  }
  // a little house on the ground at (x, y): walls with a shade side, a pitched roof with its eave, a door and a window
  function viewHouse(x, y, w, wall, roof, k = 1) {
    const h = w * .72, rh = w * .5, l = x - w / 2, r = x + w / 2;
    return `<path d="M${f1(l)},${f1(y)} V${f1(y - h)} L${f1(x)},${f1(y - h - rh)} L${f1(r)},${f1(y - h)} V${f1(y)}Z" fill="${wall}" stroke="${INK}" stroke-width="${k}"/>` +
      `<path d="M${f1(x + w * .18)},${f1(y)} V${f1(y - h)} L${f1(r)},${f1(y - h)} V${f1(y)}Z" fill="#3a2a1a" opacity=".12"/>` +
      `<path d="M${f1(l - w * .12)},${f1(y - h + 1)} L${f1(x)},${f1(y - h - rh - 1)} L${f1(r + w * .12)},${f1(y - h + 1)}" fill="none" stroke="${INK}" stroke-width="${f1(w * .2)}" stroke-linecap="round" stroke-linejoin="round"/><path d="M${f1(l - w * .12)},${f1(y - h + 1)} L${f1(x)},${f1(y - h - rh - 1)} L${f1(r + w * .12)},${f1(y - h + 1)}" fill="none" stroke="${roof}" stroke-width="${f1(w * .14)}" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<rect x="${f1(x - w * .32)}" y="${f1(y - h * .62)}" width="${f1(w * .22)}" height="${f1(w * .2)}" fill="#e8d9a8" stroke="${INK}" stroke-width="${f1(k * .8)}"/><path d="M${f1(x - w * .21)},${f1(y - h * .62)} V${f1(y - h * .62 + w * .2)}" stroke="${INK}" stroke-width="${f1(k * .6)}"/>` +
      `<path d="M${f1(x + w * .04)},${f1(y)} V${f1(y - h * .5)} H${f1(x + w * .26)} V${f1(y)}" fill="#8a5a3a" stroke="${INK}" stroke-width="${f1(k * .8)}"/>` +
      `<path d="M${f1(l - 1)},${f1(y)} H${f1(r + 1)}" stroke="#4f7a45" stroke-width="${f1(k * 1.6)}" stroke-linecap="round"/>`;
  }
  // the town seen from a window, filling the box x, y, w, h (the sky drawn first by the caller): far hills with a row of
  // little trees, a field hill with furrows and a hedgerow, the near hill with two cottages and a tree on it
  function townView(x, y, w, h, seed = 1) {
    const X = (u) => f1(x + u * w), Y = (v) => f1(y + v * h), k = Math.max(.7, w / 110);
    let s = `<path d="M${X(0)},${Y(.56)} C${X(.18)},${Y(.46)} ${X(.36)},${Y(.48)} ${X(.52)},${Y(.53)} C${X(.68)},${Y(.45)} ${X(.86)},${Y(.45)} ${X(1)},${Y(.5)} V${Y(1)} H${X(0)}Z" fill="#b9cdb0"/>`;
    [[.16, .5], [.24, .49], [.74, .48], [.84, .475], [.92, .485]].forEach(([u, v], i) => { s += viewTree(x + u * w, y + v * h, h * .12, seed + i, ["#86a57c", "#93b088", "#a3bd96", "#b5cba6"], "#8a7a62", .6 * k); });
    s += `<path d="M${X(0)},${Y(.66)} C${X(.2)},${Y(.58)} ${X(.42)},${Y(.6)} ${X(.6)},${Y(.65)} C${X(.74)},${Y(.6)} ${X(.88)},${Y(.6)} ${X(1)},${Y(.62)} V${Y(1)} H${X(0)}Z" fill="#a3c08f"/>`;
    for (let i = 1; i <= 4; i++) s += `<path d="M${X(0)},${Y(.66 + i * .04)} C${X(.25)},${Y(.6 + i * .045)} ${X(.5)},${Y(.63 + i * .04)} ${X(1)},${Y(.62 + i * .042)}" fill="none" stroke="#c0d6a6" stroke-width="${f1(k)}" opacity=".7"/>`;
    for (let i = 0; i < 9; i++) { const u = .02 + i * .12, v = .655 - .04 * Math.sin(u * 3.2); s += lobe(x + u * w, y + v * h, w * .045, h * .022, i % 2 ? "#6e9a52" : "#5d8a50", seed + i, 8); }
    s += `<path d="M${X(0)},${Y(.82)} C${X(.2)},${Y(.76)} ${X(.42)},${Y(.77)} ${X(.6)},${Y(.8)} C${X(.76)},${Y(.75)} ${X(.9)},${Y(.76)} ${X(1)},${Y(.78)} V${Y(1)} H${X(0)}Z" fill="#7fa865"/>` +
      `<path d="M${X(.08)},${Y(1)} C${X(.2)},${Y(.92)} ${X(.36)},${Y(.86)} ${X(.5)},${Y(.8)}" fill="none" stroke="#d8c8a0" stroke-width="${f1(3 * k)}" stroke-linecap="round"/>`;
    s += viewHouse(x + w * .22, y + h * .9, w * .2, "#e6d8b8", "#7c8791", k) + viewHouse(x + w * .76, y + h * .88, w * .24, "#efe4cc", "#b87048", k);
    s += viewTree(x + w * .41, y + h * .86, h * .3, seed + 7, TREE_T, "#6a4630", k);
    return s;
  }
  // ---------- refined woven rugs: the shared COZY_ROOMS.refined.rug (rooms-base rooms11) ----------
  // rugW(o, cx, cy, wFar, wNear, h): o = { style: kilim | persian | runner, depth, bw, n, motif, pal }
  const rugW = (o, cx, cy, wf, wn, h) => RF.rug(Object.assign({}, o, { cx, cy, wFar: wf, wNear: wn, h }));
  // a round braided rag rug, cols = [colour, darker] pairs
  const braidRug = (cx, cy, rx, ry, cols, n = 9) => RF.rug({ style: "braided", cx, cy, rx, ry, cols, n });
  function kilim(cx, y0, y1, wTop, wBot, c) {
    const lerp = (t, side) => [cx + side * (wTop + (wBot - wTop) * t) / 2, y0 + (y1 - y0) * t];
    const quad = (t0, t1, inset, fill, extra = "") => {
      const a = lerp(t0, -1), b = lerp(t0, 1), cc = lerp(t1, 1), d = lerp(t1, -1), w0 = b[0] - a[0], w1 = cc[0] - d[0];
      return `<path d="M${f1(a[0] + w0 * inset)},${f1(a[1])} L${f1(b[0] - w0 * inset)},${f1(b[1])} L${f1(cc[0] - w1 * inset)},${f1(cc[1])} L${f1(d[0] + w1 * inset)},${f1(d[1])}Z" fill="${fill}" ${extra}/>`;
    };
    let s = quad(0, 1, 0, c.border, S(1.8)) + quad(.12, .88, .07, c.field) + quad(.2, .8, .12, "none", `stroke="${c.edge}" stroke-width="1.6"`);
    const wm = (wTop + wBot) / 2, sq = (y1 - y0) / wm * 1.3;
    const md = (t, r, fill) => { const mx = cx, my = y0 + (y1 - y0) * t, ry = r * sq;
      return `<path d="M${f1(mx)},${f1(my - ry)} L${f1(mx + r * .45)},${f1(my - ry * .5)} L${f1(mx + r * .45)},${f1(my - ry * .25)} L${f1(mx + r)},${f1(my)} L${f1(mx + r * .45)},${f1(my + ry * .25)} L${f1(mx + r * .45)},${f1(my + ry * .5)} L${f1(mx)},${f1(my + ry)} L${f1(mx - r * .45)},${f1(my + ry * .5)} L${f1(mx - r * .45)},${f1(my + ry * .25)} L${f1(mx - r)},${f1(my)} L${f1(mx - r * .45)},${f1(my - ry * .25)} L${f1(mx - r * .45)},${f1(my - ry * .5)}Z" fill="${fill}"/>`; };
    if (!c.plain) s += md(.5, wm * .2, c.mid) + md(.5, wm * .11, c.border) + md(.5, wm * .045, c.field);
    else s += md(.5, wm * .2, c.mid);
    [-.3, .3].forEach((dx) => { s += `<g transform="translate(${f1(dx * wm)} 0)">${md(.5, wm * .07, c.edge)}</g>`; });
    const L = lerp(1, -1), Rr = lerp(1, 1); for (let i = 0; i <= 14; i++) { const fx = L[0] + (Rr[0] - L[0]) * i / 14; s += `<path d="M${f1(fx)},${f1(y1)} v5" stroke="${c.edge}" stroke-width="1.4" stroke-linecap="round"/>`; }
    return s;
  }

  // a blanket pattern; k scales it (the picker tiles use a bigger k)
  function pattern(id, p, k = 1) {
    const t = (n) => n * k, open = (sz, h) => `<pattern id="${id}" width="${t(sz)}" height="${t(h || sz)}" patternUnits="userSpaceOnUse"><rect width="${t(sz)}" height="${t(h || sz)}" fill="${p.base}"/>`;
    if (p.kind === "waves") return open(24, 22) + `<path d="M0,${t(8)} C${t(4)},${t(2)} ${t(8)},${t(2)} ${t(12)},${t(8)} C${t(16)},${t(2)} ${t(20)},${t(2)} ${t(24)},${t(8)}" fill="none" stroke="${p.a}" stroke-width="${t(2.4)}" stroke-linecap="round"/>` +
      `<path d="M0,${t(13)} C${t(4)},${t(8)} ${t(8)},${t(8)} ${t(12)},${t(13)} C${t(16)},${t(8)} ${t(20)},${t(8)} ${t(24)},${t(13)}" fill="none" stroke="#7d97b5" stroke-width="${t(1.4)}" stroke-linecap="round"/>` +
      `<path d="M${t(4)},${t(17)} l${t(3)},${t(3)} M${t(7)},${t(17)} l${-t(3)},${t(3)} M${t(16)},${t(17)} l${t(3)},${t(3)} M${t(19)},${t(17)} l${-t(3)},${t(3)}" stroke="${p.a}" stroke-width="${t(1.2)}" stroke-linecap="round"/></pattern>`;
    if (p.kind === "anchors") return open(28) + anchor(t(7), t(8), k * .8, p.a) + anchor(t(21), t(22), k * .8, p.a) + `</pattern>`;
    if (p.kind === "stars") return open(28) + star(t(7), t(8), t(5), p.a) + star(t(21), t(22), t(5), p.a) + `</pattern>`;
    if (p.kind === "shells") return open(28) + scallop(t(7), t(8), k * .7, p.a, p.base) + scallop(t(21), t(22), k * .7, p.a, p.base) + `</pattern>`;
    // a coral print: little branching sprigs of sea coral in a pale blush, round tips, a scatter of deeper dots
    if (p.kind === "coral") { const sprig = (x, y, m) => `<g transform="translate(${t(x)} ${t(y)}) scale(${k * m})"><path d="M0,8 V0 L-5,-5 V-9 M0,0 L5,-4 V-10 M-5,-5 L-9,-7 M5,-4 L8,-3" fill="none" stroke="${p.a}" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>` +
        [[-5, -9], [5, -10], [-9, -7], [8, -3]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="1.6" fill="${p.a}"/>`).join("") + `</g>`;
      return open(28) + sprig(7, 10, .8) + sprig(21, 24, .8) + `<circle cx="${t(20)}" cy="${t(8)}" r="${t(1.2)}" fill="${p.b}"/><circle cx="${t(6)}" cy="${t(23)}" r="${t(1.2)}" fill="${p.b}"/><circle cx="${t(13)}" cy="${t(17)}" r="${t(.9)}" fill="${p.b}"/></pattern>`; }
    if (p.kind === "dots") return open(24) + `<circle cx="${t(6)}" cy="${t(6)}" r="${t(3.8)}" fill="${p.a}"/><circle cx="${t(18)}" cy="${t(18)}" r="${t(3.8)}" fill="${p.a}"/></pattern>`;
    return open(20) + `</pattern>`;
  }

  // ---------- the slots ----------
  const BOATS = [
    { id: "sail", name: "Sailboat" }, { id: "tug", name: "Tugboat" }, { id: "duck", name: "Duck Boat" },
    { id: "row", name: "Rowboat" }, { id: "ferry", name: "Little Ferry" }, { id: "sub", name: "Yellow Sub" },
  ];
  const SHELLS = [
    { id: "scallop", name: "Scallops" }, { id: "conch", name: "Conch" }, { id: "dollar", name: "Sand Dollars" },
    { id: "glass", name: "Sea Glass" }, { id: "snail", name: "Moon Snails" }, { id: "pebble", name: "Pebbles" },
  ];
  const BLANKETS = [
    { id: "waves", name: "Waves", kind: "waves", base: "#9fb7cc", a: "#f5ecd6", fold: "#d6e0e6" },
    { id: "anchors", name: "Anchors", kind: "anchors", base: "#f5ecd6", a: "#4f6688", fold: "#d6e0e6" },
    { id: "stars", name: "Starfish", kind: "stars", base: "#d98a6a", a: "#ecd2bf", fold: "#ecd2bf" },
    { id: "shells", name: "Seashells", kind: "shells", base: "#a3b58e", a: "#f5ecd6", fold: "#d8e0c8" },
    { id: "dots", name: "Sunny Dots", kind: "dots", base: "#e0bc63", a: "#f5ecd6", fold: "#efe4cc" },
    { id: "coral", name: "Coral", kind: "coral", base: "#c98478", a: "#f3dcd2", b: "#a9675e", fold: "#ecd2cc" },
  ];
  const FRIENDS = [
    { id: "capy", name: "Capy" }, { id: "gator", name: "Gator" }, { id: "pip", name: "Pip" },
    { id: "luigi", name: "Luigi" }, { id: "lion", name: "Lion" }, { id: "pepper", name: "Pepper" },
  ];
  const LANTERNS = [
    { id: "brass", name: "Brass", c: "#c9a050", d: "#a8823a" }, { id: "sea", name: "Sea Green", c: "#7d8f55", d: "#5d8a50" },
    { id: "coral", name: "Coral", c: "#c8644e", d: "#b8643e" }, { id: "sky", name: "Sky Blue", c: "#7d97b5", d: "#4f6688" },
    { id: "cream", name: "Cream", c: "#f5ecd6", d: "#d6c8a6" },
  ];
  // the friend in the fish tank: the sea friends made in Two by Two (the museum's aquarium list) once there are any,
  // otherwise all the everyday ones
  const FISH_NAMES = ["Starfish", "Clownfish", "Goldfish", "Pufferfish", "Betta", "Sea Turtle", "Jellyfish", "Whale", "Koi", "Golden Koi", "Rainbowfish"];
  const FISH_IDS = ["starfish", "clownfish", "goldfish", "pufferfish", "betta", "turtle", "jellyfish", "whale", "koi", "goldenkoi", "rainbowfish"];
  function fishList() {
    const D = window.MUSEUM_DATA, mine = D ? D.shown("fish").filter((c) => c.found) : [];
    const l = mine.length ? mine.map((c) => ({ id: c.id, name: c.name, art: c.tier - 1 })) : FISH_IDS.map((id, i) => ({ id, name: FISH_NAMES[i], art: i }));
    const s = 1 % l.length;   // the clownfish first, the classic fish-tank friend
    return l.slice(s).concat(l.slice(0, s));
  }
  const URLS = [];
  const fishUrl = (i) => { if (URLS[i] === undefined) { try { URLS[i] = window.FF_STICKERS.fish[i]() || ""; } catch (e) { URLS[i] = ""; } } return URLS[i]; };


  // round 2 (Jaime, 2026-12-26)
  const ORNAMENTS = [
    { id: "castle", name: "Little Castle" }, { id: "chest", name: "Treasure Chest" }, { id: "shell", name: "Shell House" },
    { id: "pot", name: "Clay Pot" }, { id: "helmet", name: "Diving Helmet" }, { id: "arch", name: "Rock Arch" },
  ];
  const GARLANDS = [
    { id: "floats", name: "Fishing Floats" }, { id: "flags", name: "Bunting Flags" }, { id: "shells", name: "Seashells" },
    { id: "stars", name: "Starfish" }, { id: "fish", name: "Paper Fish" }, { id: "lanterns", name: "Paper Lanterns" },
  ];
  const HANGINGS = [
    { id: "tiki", name: "Leafy Tiki" }, { id: "suntiki", name: "Sunny Tiki" }, { id: "wheel", name: "Ship's Wheel" },
    { id: "star", name: "Big Starfish" }, { id: "fish", name: "Carved Fish" }, { id: "anchor", name: "Rope Anchor" },
  ];
  const RUGS = [
    { id: "rag", name: "Rag Rug", kind: "rings", c: [["#8fa0b0", "#6f8296"], ["#e0d4b8", "#c4b48e"], ["#b07e70", "#946256"]] },
    { id: "sunny", name: "Sunny Rag Rug", kind: "rings", sun: 1, c: [["#c4a066", "#a8844c"], ["#e0d4b8", "#c4b48e"], ["#a8664e", "#8c523e"]] },
    { id: "rope", name: "Rope Coil", kind: "rope" },
    { id: "waves", name: "Wave Runner", kind: "woven", rug: { style: "runner", pal: { b: "#4f6080", g: "#d8c8a0", f: "#7d90a8", m: "#e0d4b8", a: "#4f6080", e: "#e8ddc4", fr: "#e0d4b8" } } },
    { id: "sea", name: "Seafoam Kilim", kind: "woven", rug: { style: "kilim", pal: { b: "#5d7055", g: "#e0d4b8", f: "#9aab8a", m: "#e8ddc4", a: "#b07e70", e: "#5d7055", fr: "#e0d4b8" } } },
    { id: "star", name: "Starfish Rug", kind: "woven", rug: { style: "persian", motif: "star", pal: { b: "#7d90a8", g: "#e0d4b8", f: "#5f7a86", m: "#b07e70", a: "#d8b878", e: "#efe4cc", fr: "#e0d4b8" } } },
  ];
  const SEATS = [
    { id: "chest", name: "Window Chest", kind: "chest", c: C.wood, d: C.woodLight }, { id: "carved", name: "Carved Bench", kind: "carved", c: "#a8743f", d: "#74482d", e: "#c48e58" },
    { id: "teal", name: "Teal Velvet Sofa", kind: "sofa", c: "#5f8f86", d: "#4a7a72", e: "#7fa3a0" }, { id: "rose", name: "Rose Velvet Sofa", kind: "sofa", c: "#c98478", d: "#ad6a5f", e: "#e2b3a8" },
    { id: "wicker", name: "Wicker Settee", kind: "wicker", c: "#c4a26e", d: "#a8834f", e: "#7d97b5" }, { id: "blue", name: "Painted Sea Chest", kind: "chest", c: "#7d97b5", d: "#b9cbd9", rope: 1 },
  ];
  const HWALLS = [
    { id: "seaglass", name: "Dusty Teal", kind: "plaster", b: "#7fa3a0", s: "#6a8e8b", l: "#94b6b2" },
    { id: "skydots", name: "Harbour Damask", kind: "damask", b: "#6d8aa0", s: "#5f7b90", l: "#829db0" },
    { id: "coral", name: "Ochre Sprig", kind: "sprig", b: "#d9b878", s: "#c4a263", l: "#e6cc96", a: "#b8643e" },
    { id: "drift", name: "Driftwood Panels", kind: "panel", b: "#b9c4a0", s: "#a3af8b", l: "#cdd5b6", p: "#a89a84", pl: "#bdb09a", ps: "#8f8270" },
    { id: "butter", name: "Linen Plaster", kind: "plaster", b: "#e6d8b8", s: "#d6c8a6", l: "#f5ecd6" },
    { id: "stone", name: "Harbour Stone", kind: "brick", b: "#9aa2a0", s: "#8d9693", l: "#aeb6b2", m: "#7c8480" },
  ];
  const HFLOORS = [
    { id: "honey", name: "Honey Oak", kind: "planks", a: "#c48e58", b: "#b8824e", l: "#d8a874", s: "#a0703e" },
    { id: "drift", name: "Weathered Boards", kind: "planks", a: "#a89a84", b: "#9c8e78", l: "#bdb09a", s: "#857864" },
    { id: "whitewash", name: "Linen Boards", kind: "planks", a: "#e6d8b8", b: "#dccfae", l: "#efe4cc", s: "#c4b48e" },
    { id: "seatile", name: "Sea Tiles", kind: "tiles", a: "#8fb0ae", b: "#85a6a4", l: "#a1c0bd", s: "#6a8e8b" },
    { id: "flags", name: "Flagstones", kind: "flags", a: "#9aa2a0", b: "#8d9693", l: "#aeb6b2", s: "#6f7774" },
    { id: "sand", name: "Terracotta", kind: "tiles", a: "#c87e5c", b: "#b86f4e", l: "#d99a78", s: "#9e5a3e" },
  ];

  // the fish tank's ornament, standing on the gravel at 0,0 (about 40 wide)
  function ornament(id) {
    // refined: the treasure chest, its domed lid thrown back, a heap of gold coins (stacked discs, their edges showing),
    // a string of pearls spilling over the front, iron-bound corners and a brass lock plate
    if (id === "chest") {
      const coin = (x, y, n = 1) => { let c = ""; for (let i = 0; i < n; i++) { const yy = y - i * 2.2; c += `<path d="M${x - 4},${yy} V${yy - 1.6} A4,1.7 0 0 1 ${x + 4},${yy - 1.6} V${yy} A4,1.7 0 0 1 ${x - 4},${yy}Z" fill="#c9a050" ${S(1)}/><ellipse cx="${x}" cy="${yy - 1.6}" rx="4" ry="1.7" fill="#e0bc63" ${S(1)}/><path d="M${x - 1.6},${yy - 1.9} H${x + 1.2}" stroke="#a8823a" stroke-width=".8" stroke-linecap="round"/>`; } return c; };
      return `<path d="M-15,-17 L-13,-31 C-8,-37 8,-37 13,-31 L15,-17Z" fill="#8a5a3a" ${S(1.6)}/><path d="M-12,-19 L-10.6,-29 C-6,-33 6,-33 10.6,-29 L12,-19Z" fill="#5a3e2a"/><path d="M-5,-34.6 V-18 M5,-34.6 V-18" stroke="#c9a050" stroke-width="2.4"/>` +
        `<path d="M-13,-16 C-12,-22 -8,-24 -5,-22 C-3,-26 3,-26 5,-22 C8,-24 12,-22 13,-16Z" fill="#e0bc63" ${S(1.2)}/><path d="M-9,-19 A2.4,1 0 0 1 -4,-19 M1,-22 A2.4,1 0 0 1 6,-22 M6,-18.6 A2.4,1 0 0 1 11,-18.6 M-4,-21.6 A2,1 0 0 1 0,-21.6" fill="none" stroke="#a8823a" stroke-width=".8"/>` +
        coin(-8, -17, 2) + coin(7, -16.6, 3) +
        `<rect x="-17" y="-17" width="34" height="17" rx="2.5" fill="#a8743f" ${S(1.7)}/><path d="M-16,-11.4 H16 M-16,-5.6 H16" stroke="#8a5a3a" stroke-width="1"/><path d="M8,-16.4 H16 V-1 H11Z" fill="#3a2a1a" opacity=".14"/>` +
        `<path d="M-17,-17 H-12 V-12 M17,-17 H12 V-12 M-17,0 H-12 V-5 M17,0 H12 V-5" fill="none" stroke="#5a5a56" stroke-width="2.2"/><path d="M-9,-17 V0 M9,-17 V0" stroke="#c9a050" stroke-width="3"/>` +
        `<path d="M-4,-15 H4 V-6 C4,-4 2,-3 0,-3 C-2,-3 -4,-4 -4,-6Z" fill="#c9a050" ${S(1.4)}/><path d="M0,-12 V-8" stroke="#5a3e2a" stroke-width="1.6" stroke-linecap="round"/>` +
        [[-11, -16.6], [-10, -14], [-8.6, -11.8], [-7, -10.2], [-5.2, -9.6]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.5" fill="#f5ecd6" stroke="${INK}" stroke-width=".7"/>`).join("");
    }
    // refined: a sea-snail shell house, a real whorled shell (not a ball) with growth ridges, a round-topped door with
    // a knocker, a framed window and a little crooked chimney
    if (id === "shell") return `<path d="M-18,0 C-21,-14 -14,-32 3,-33 C16,-33 21,-22 19,-12 C18,-5 14,0 9,0Z" fill="#e2b3a8" ${S(1.7)}/>` +
      `<path d="M8,-32 C17,-30 21,-22 19,-12 C18,-5 14,0 9,0 H4 C12,-8 14,-22 8,-32Z" fill="#3a2a1a" opacity=".12"/>` +
      `<path d="M2,-14 C-3,-14 -4,-20 0,-22 C5,-24 9,-19 7,-14 C5,-8 -4,-7 -7,-13 C-10,-20 -5,-29 3,-29 C11,-29 16,-22 15,-15" fill="none" stroke="#ad6a5f" stroke-width="2" stroke-linecap="round"/>` +
      `<path d="M-15,-20 C-12,-19 -10,-16 -10,-13 M-11,-27 C-8,-25 -7,-22 -7,-20 M14,-6 C11,-6 9,-8 9,-10" fill="none" stroke="#c98a7a" stroke-width="1.2" stroke-linecap="round"/>` +
      `<path d="M-14,0 V-7 C-14,-12 -5,-12 -5,-7 V0Z" fill="#8a5a3a" ${S(1.5)}/><path d="M-9.5,-10.4 V0" stroke="#5a3e2a" stroke-width=".8"/><circle cx="-7.4" cy="-5" r=".9" fill="#c9a050"/>` +
      `<rect x="6" y="-11" width="7" height="6" rx="1.4" fill="#9fb7cc" ${S(1.3)}/><path d="M9.5,-11 V-5 M6,-8 H13" stroke="${INK}" stroke-width=".9"/>` +
      `<path d="M10,-31 L11,-38 H15 L14.4,-30" fill="#8a5a3a" ${S(1.2)}/><rect x="10" y="-40" width="5.6" height="2.4" rx=".8" fill="#74482d" ${S(1)}/>`;
    // refined (2026-12-27): a sunken amphora: a rolled rim with a chip out of it, two handles, a painted cream wave band
    // with a rust line under it, a shade side and a sheen, barnacles and a tuft of weed at its foot
    if (id === "pot") return `<path d="M-8,0 C-19,-4 -19,-24 -8,-29 V-34 H8 V-29 C19,-24 19,-4 8,0Z" fill="#c98a62" ${S(1.7)}/>` +
      `<path d="M7,-28 C17,-23 17,-5 8,-.6 H3 C11,-6 12,-21 7,-28Z" fill="#3a2a1a" opacity=".14"/><path d="M-12,-22 C-14,-17 -14,-10 -11,-5" fill="none" stroke="#e0aa86" stroke-width="2" stroke-linecap="round"/>` +
      `<path d="M-15.6,-15 q2.6,-3 5.2,0 q2.6,-3 5.2,0 q2.6,-3 5.2,0 q2.6,-3 5.2,0 q2.6,-3 5.2,0 q2.6,-3 5.2,0" fill="none" stroke="#efe4cc" stroke-width="2.2" stroke-linecap="round"/><path d="M-15.4,-10.6 C-6,-9.6 6,-9.6 15.4,-10.6" fill="none" stroke="#9e5a3e" stroke-width="1.4"/>` +
      `<path d="M-8,-29 C-15,-31 -16,-24 -12,-21 M8,-29 C15,-31 16,-24 12,-21" fill="none" ${S(1.7)}/>` +
      `<path d="M-9.4,-35 C-9.4,-37.6 9.4,-37.6 9.4,-35 C9.4,-32.4 -9.4,-32.4 -9.4,-35Z" fill="#b87650" ${S(1.6)}/><ellipse cx="0" cy="-35" rx="6.4" ry="1.6" fill="#5a3e2a"/><path d="M3,-36.6 L5,-34 L7.6,-36" fill="#d9c9a6" ${S(.9)}/>` +
      `<circle cx="-11" cy="-2.6" r="1.8" fill="#d9cfbf" ${S(.9)}/><circle cx="-8" cy="-1.4" r="1.3" fill="#d9cfbf" ${S(.9)}/><circle cx="10.4" cy="-3.6" r="1.4" fill="#d9cfbf" ${S(.9)}/>` +
      `<path d="M14,0 C14,-4 15,-7 17,-9 M16.6,0 C17,-3 18.6,-5 20,-6" fill="none" stroke="#5d8a50" stroke-width="1.5" stroke-linecap="round"/>`;
    // refined: a brass diving helmet: a domed bonnet with a seam, a round front port with its grille and bolted rim,
    // little side ports, an air valve on top, and the bolted breastplate collar it sits on
    if (id === "helmet") return `<path d="M-17,0 L-14,-8 H14 L17,0Z" fill="#a8823a" ${S(1.6)}/>` + [-11, -4, 4, 11].map((x) => `<circle cx="${x}" cy="-3.4" r="1.2" fill="#e0bd72" stroke="${INK}" stroke-width=".7"/>`).join("") +
      `<path d="M-14,-8 C-17,-14 -17,-30 -10,-35 C-4,-39 4,-39 10,-35 C17,-30 17,-14 14,-8Z" fill="#c9a050" ${S(1.7)}/><path d="M7,-37 C15,-32 17,-16 14,-8 H9 C13,-18 12,-30 7,-37Z" fill="#3a2a1a" opacity=".14"/>` +
      `<path d="M-11,-33 C-8,-36 -4,-37 0,-37" fill="none" stroke="#e0bd72" stroke-width="2" stroke-linecap="round"/><path d="M-15,-12 C-6,-10 6,-10 15,-12" fill="none" stroke="#a8823a" stroke-width="1.4"/>` +
      `<path d="M-3,-38 V-42 H3 V-38" fill="#a8823a" ${S(1.2)}/><rect x="-4.4" y="-44" width="8.8" height="2.6" rx="1" fill="#c9a050" ${S(1)}/>` +
      `<path d="M-17.2,-26 C-19.4,-26 -19.4,-18 -17.2,-18" fill="#9fb7cc" ${S(1.3)}/><path d="M17.2,-26 C19.4,-26 19.4,-18 17.2,-18" fill="#9fb7cc" ${S(1.3)}/>` +
      `<path d="M-10,-22 A10,10 0 1 1 10,-22 A10,10 0 1 1 -10,-22Z M-6.6,-22 A6.6,6.6 0 1 0 6.6,-22 A6.6,6.6 0 1 0 -6.6,-22Z" fill="#a8823a" fill-rule="evenodd" ${S(1.4)}/>` +
      `<path d="M-6.6,-22 A6.6,6.6 0 1 1 6.6,-22 A6.6,6.6 0 1 1 -6.6,-22Z" fill="#9fb7cc" ${S(1)}/><path d="M-3.4,-27.6 V-16.4 M0,-28.6 V-15.4 M3.4,-27.6 V-16.4" stroke="#5a5a56" stroke-width="1.1"/><path d="M-4.6,-26 C-3,-27.6 -1,-28 1,-27.8" fill="none" stroke="#e8f2ee" stroke-width="1.2" stroke-linecap="round"/>` +
      [0, 60, 120, 180, 240, 300].map((a) => { const r = a * Math.PI / 180; return `<circle cx="${f1(Math.sin(r) * 8.3)}" cy="${f1(-22 - Math.cos(r) * 8.3)}" r=".9" fill="#e0bd72" stroke="${INK}" stroke-width=".5"/>`; }).join("");
    // refined: a ruined stone arch: wedge-shaped stones round the opening with a keystone, joints in the piers,
    // moss draped over the top and a tuft of weed at its foot
    // refined (2026-12-27): a ruined stone arch built of blocks in two stone tones: wedge stones round the opening with a
    // keystone, speckles of weathering, the shade side, moss draped over the top and weed at its foot
    if (id === "arch") { const T = ["#b3a690", "#9d907a", "#a89a84"]; let st = "";
      for (let i = 0; i < 7; i++) { const a0 = Math.PI * (1 - i / 7), a1 = Math.PI * (1 - (i + 1) / 7), P = (a, r) => `${f1(Math.cos(a) * r)},${f1(-Math.sin(a) * r * 1.1)}`;
        st += `<path d="M${P(a0, 11)} L${P(a0, 21)} A21,23 0 0 1 ${P(a1, 21)} L${P(a1, 11)} A11,12 0 0 0 ${P(a0, 11)}Z" fill="${i === 3 ? "#c4b69e" : T[i % 2]}" ${S(1.1)}/>`; }
      return st + `<path d="M10,-25 C17,-21 21,-12 21,0 H15 C15,-9 13,-17 9,-22Z" fill="#3a2a1a" opacity=".14"/>` +
        [[-16, -5], [-14, -18], [-6, -24], [6, -26], [15, -14], [17, -4], [-18, -11]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".8" fill="#6e6252" opacity=".6"/>`).join("") +
        `<path d="M-14,-25 C-8,-30 8,-30 14,-25 C12,-22 10,-23 9,-20 C7,-23 4,-22 3,-25 C0,-23 -3,-23 -5,-25 C-7,-21 -10,-22 -11,-21 C-12,-23 -13,-23 -14,-25Z" fill="#7d8f55" stroke="#5d7a45" stroke-width=".8"/>` +
        `<path d="M14,0 C14,-4 15,-7 16,-8 M17,0 C17,-3 18,-6 20,-7 M-17,0 C-17,-3 -18,-5 -19,-6" fill="none" stroke="#5d8a50" stroke-width="1.6" stroke-linecap="round"/>`; }
    // the little castle: warm stone with block joints, arched windows, a plank door, moss at its foot
    const tw = (a) => `<path d="M${a},0 V-34 H${a + 4} V-30 H${a + 8} V-34 H${a + 12} V0Z" fill="#c9b994" ${S(1.6)}/><path d="M${a + 8.4},-29.4 H${a + 11.4} V-.8 H${a + 8.4}Z" fill="#3a2a1a" opacity=".12"/>` +
      `<path d="M${a + 1},-21 H${a + 11} M${a + 1},-12 H${a + 11} M${a + 6},-21 V-12 M${a + 3},-12 V-3 M${a + 9},-12 V-3" stroke="#a8977a" stroke-width=".9"/><path d="M${a + 4.4},-23.5 V-26.5 C${a + 4.4},-29 ${a + 7.8},-29 ${a + 7.8},-26.5 V-23.5Z" fill="#4a3424"/>`;
    return `<path d="M-7,0 V-23 H7 V0Z" fill="#ddd0b0" ${S(1.6)}/><path d="M-6.4,-16 H6.4 M-6.4,-8 H6.4 M0,-23 V-16" stroke="#b3a27c" stroke-width=".9"/>` + tw(-18) + tw(6) +
      `<path d="M-4,0 V-7 C-4,-12 4,-12 4,-7 V0Z" fill="#8a5a3a" ${S(1.2)}/><path d="M0,-10.8 V0 M-2.4,-9.4 V0 M2.4,-9.4 V0" stroke="#5a3e2a" stroke-width=".8"/>` +
      `<path d="M-19,0 C-18,-3 -15,-4.4 -13,-2 C-12,-4.4 -8.6,-3.6 -8,0Z M8,0 C9,-3.4 12,-3.6 13.4,-1.4 C14.6,-3.6 17.6,-2.6 19,0Z" fill="#7d8f55" stroke="#5d7a45" stroke-width=".8"/>` +
      `<path d="M12,-34 V-46" ${S(1.4)}/><path d="M12,-46 L22,-42.5 L12,-39Z" fill="#c98478" ${S(1.4)}/>`;
  }
  // the rope of the garland under the beam; ropeY gives its height at x
  const ROPE = "M-4,22 Q74,50 150,30 Q226,50 300,20";
  // the rope's height at x, worked out from its two curves (so the floats and flags sit right on it)
  const ropeY = (x) => { const seg = x < 150 ? [-4, 22, 74, 50, 150, 30] : [150, 30, 226, 50, 300, 20]; let lo = 0, hi = 1;
    for (let n = 0; n < 24; n++) { const t = (lo + hi) / 2, xt = (1 - t) * (1 - t) * seg[0] + 2 * t * (1 - t) * seg[2] + t * t * seg[4]; if (xt < x) lo = t; else hi = t; }
    const t = (lo + hi) / 2; return (1 - t) * (1 - t) * seg[1] + 2 * t * (1 - t) * seg[3] + t * t * seg[5]; };
  const GC = ["#c8644e", "#e0bc63", "#7d97b5", "#7d8f55", "#c98478", "#f5ecd6"];
  function garland(id) {
    let s = `<path d="${ROPE}" fill="none" stroke="#c4a26e" stroke-width="4" stroke-linecap="round"/><path d="${ROPE}" fill="none" ${S(1)} stroke-opacity=".5"/>`;
    const at = (xs, f) => xs.forEach((x, i) => { s += f(x, f1(ropeY(x)), GC[i % GC.length], i); });
    const six = [64, 102, 140, 180, 220, 256];
    // refined (2026-12-27): cloth bunting: each pennant folded over the rope (a casing in a deeper tone), a stitched hem
    // down its sides, and a little sewn motif (a dot, a star or a cross-stitch) in cream
    if (id === "flags") at([62, 88, 114, 140, 166, 192, 218, 244, 270], (x, y, c, i) => { const yy = +y, m = i % 3;
      return `<path d="M${x - 11},${yy} L${x + 11},${yy + 1} L${x},${yy + 20}Z" fill="${c}" ${S(1.6)}/><path d="M${x - 10.4},${yy + .4} L${x + 10.4},${yy + 1.2} L${x + 9.4},${yy + 3.4} L${x - 9.6},${yy + 2.6}Z" fill="#3a2a1a" opacity=".16"/>` +
        `<path d="M${x - 7.6},${yy + 4.6} L${x - .4},${yy + 16} M${x + 7.6},${yy + 5} L${x + .4},${yy + 16}" stroke="#f5ecd6" stroke-width=".9" stroke-dasharray="1.6 1.6" opacity=".8"/>` +
        (m === 0 ? `<circle cx="${x}" cy="${yy + 8}" r="2.2" fill="#f5ecd6"/>` : m === 1 ? star(x, yy + 8.4, 3, "#f5ecd6") : `<path d="M${x - 2},${yy + 6} l4,4 M${x + 2},${yy + 6} l-4,4" stroke="#f5ecd6" stroke-width="1.3" stroke-linecap="round"/>`); });
    // refined (2026-12-27): scallop shells hung by the hinge, each outlined: the hinge's two ears, a fan with a scalloped
    // rim, ribs in a deeper tone, a light edge on the left and a shade wedge on the right; the string reaches the hinge
    else if (id === "shells") at(six, (x, y, c, i) => { const j = i % 3, f = ["#e8b49c", "#f1e3c8", "#e6aeb0"][j], rb = ["#c98a6a", "#c9a882", "#c48a86"][j];
      return `<path d="M${x},${y} V${+y + 7}" stroke="#a8834f" stroke-width="1.4"/><g transform="translate(${x} ${+y + 6}) rotate(${i % 2 ? 7 : -7}) scale(.95)">` +
        `<path d="M-3,4 L-13,16 C-14,19 -12,22 -9,22 Q-7,24.6 -4.5,23 Q-2,25 0,23.4 Q2,25 4.5,23 Q7,24.6 9,22 C12,22 14,19 13,16 L3,4Z" fill="${f}" ${S(1.4)}/>` +
        `<path d="M0,5 L-9,21 M0,5 L-4.5,22 M0,5 V23 M0,5 L4.5,22 M0,5 L9,21" fill="none" stroke="${rb}" stroke-width="1.2" stroke-linecap="round"/>` +
        `<path d="M3.5,5 L13,16 C14,19 12,22 9,22 L4.5,10Z" fill="#3a2a1a" opacity=".1"/><path d="M-4,7 L-11,16" stroke="#fff6e6" stroke-width="1.3" stroke-linecap="round" opacity=".8"/>` +
        `<path d="M-6,0.5 H6 L5,5 H-5Z" fill="${f}" ${S(1.3)}/><circle cx="0" cy="1.6" r=".9" fill="${INK}"/></g>`; });
    // refined (2026-12-27): dried starfish like the Big Starfish on the wall: a groove down each arm lined with nubs in a
    // lighter tone, and a little five-petalled middle
    else if (id === "stars") at(six, (x, y, c, i) => { const cy = +y + 15, f = ["#d98a6a", "#e0bc63", "#d89a8f"][i % 3], dk = ["#b86a50", "#b8913f", "#b8766c"][i % 3], lt = ["#f0c4a8", "#f2dc9c", "#f0cfc6"][i % 3];
      return `<path d="M${x},${y} V${+y + 5}" ${S(1.6)}/>` + star(x, cy, 10, f, 2) + [0, 72, 144, 216, 288].map((an) => { const r = an * Math.PI / 180, cc = Math.sin(r), d = -Math.cos(r);
        return `<path d="M${f1(x + cc * 2)},${f1(cy + d * 2)} L${f1(x + cc * 7.4)},${f1(cy + d * 7.4)}" stroke="${dk}" stroke-width="1" stroke-linecap="round"/><circle cx="${f1(x + cc * 4.6 - d * 1.3)}" cy="${f1(cy + d * 4.6 + cc * 1.3)}" r=".7" fill="${lt}"/><circle cx="${f1(x + cc * 4.6 + d * 1.3)}" cy="${f1(cy + d * 4.6 - cc * 1.3)}" r=".7" fill="${lt}"/>`; }).join("") + `<circle cx="${x}" cy="${cy}" r="1.6" fill="${dk}"/>`; });
    // refined: little paper fish: a forked tail, a back fin, a gill line and rows of scale scallops in a lighter tone
    else if (id === "fish") at(six, (x, y, c, i) => { const lt = ["#e0907a", "#f0d690", "#a9bdd2", "#a3b58e", "#e2b0a6", "#fffaf0"][i % 6], fy = +y + 14;
      return `<path d="M${x},${y} V${fy - 6}" ${S(1.4)}/><g transform="translate(${x} ${fy}) rotate(${i % 2 ? 6 : -6})">` +
        `<path d="M7,0 C10,-2 13,-6 16,-7 C15,-3 15,3 16,7 C13,6 10,2 7,0Z" fill="${c}" ${S(1.5)}/><path d="M-4,-6 C-1,-10 4,-10 6,-6Z" fill="${c}" ${S(1.3)}/>` +
        `<path d="M-11,0 C-9,-6 -3,-7 2,-7 C7,-7 10,-3 10,0 C10,3 7,7 2,7 C-3,7 -9,6 -11,0Z" fill="${c}" ${S(1.5)}/>` +
        `<path d="M-4,-4.6 C-2,-2 -2,2 -4,4.6" fill="none" stroke="${INK}" stroke-width="1" stroke-linecap="round"/>` +
        `<path d="M0,-3 a1.8,1.8 0 0 0 0,3.4 M3.4,-3 a1.8,1.8 0 0 0 0,3.4 M1.7,0.6 a1.8,1.8 0 0 0 0,3.4 M5.1,0.6 a1.8,1.8 0 0 0 0,3.4 M1.7,-5 a1.4,1.4 0 0 0 0,2.4" fill="none" stroke="${lt}" stroke-width="1.1" stroke-linecap="round"/>` +
        `<circle cx="-7.4" cy="-1.4" r="1.4" fill="${INK}"/></g>`; });
    // refined: paper lanterns: a ribbed paper body (curved ribs in a darker tone), wooden caps, a little tassel
    else if (id === "lanterns") at(six, (x, y, c, i) => { const t = +y + 6, b = +y + 26, m = (t + b) / 2;
      return `<path d="M${x},${y} V${t}" ${S(1.4)}/><path d="M${x - 5},${t + 1} C${x - 12},${t + 3} ${x - 12},${b - 3} ${x - 5},${b - 1} H${x + 5} C${x + 12},${b - 3} ${x + 12},${t + 3} ${x + 5},${t + 1}Z" fill="${c}" ${S(1.5)}/>` +
        `<path d="M${x - 4},${t + 2} C${x - 7},${m - 4} ${x - 7},${m + 4} ${x - 4},${b - 2} M${x + 4},${t + 2} C${x + 7},${m - 4} ${x + 7},${m + 4} ${x + 4},${b - 2} M${x},${t + 2} V${b - 2}" fill="none" stroke="#3a2a1a" stroke-opacity=".25" stroke-width="1"/>` +
        `<path d="M${x - 8.6},${m - 4} H${x + 8.6} M${x - 8.6},${m + 4} H${x + 8.6}" stroke="#3a2a1a" stroke-opacity=".15" stroke-width="1"/><path d="M${x - 6},${t + 5} C${x - 8},${m - 2} ${x - 8},${m} ${x - 7.6},${m + 1}" fill="none" stroke="#fff3d6" stroke-opacity=".5" stroke-width="1.4" stroke-linecap="round"/>` +
        `<rect x="${x - 5}" y="${t - 1}" width="10" height="3.4" rx="1.2" fill="${C.woodDark}" ${S(1.2)}/><rect x="${x - 5}" y="${b - 2.4}" width="10" height="3.4" rx="1.2" fill="${C.woodDark}" ${S(1.2)}/>` +
        `<path d="M${x},${b + 1} V${b + 4}" stroke="${INK}" stroke-width="1"/><path d="M${x - 1.6},${b + 4} H${x + 1.6} L${x + 2},${b + 9} H${x - 2}Z" fill="#e0bc63" stroke="${INK}" stroke-width=".9"/>`; });
    // refined: glass fishing floats, each held in a knotted rope net: a woven cradle of diamond mesh round the lower
    // half, cords up to a wrapped knot at the top, a shade side on the right and a sheen on the glass
    else at(six, (x, y, c, i) => { const r = [7.5, 9, 8, 6.8, 8.6, 7.2][i % 6], cy = +y + 5 + r, g = ["#8fb4bc", "#a3b58e", "#7d97b5", "#b9cfa6", "#8fa8c4", "#c4b48e"][i % 6], n = `stroke="#a8834f" stroke-width="1.2" fill="none" stroke-linecap="round"`;
      const id = R.uid("gf");
      return `<path d="M${x},${y} V${f1(cy - r - 2)}" stroke="#a8834f" stroke-width="1.4"/>` +
        `<clipPath id="${id}"><circle cx="${x}" cy="${f1(cy)}" r="${r}"/></clipPath><circle cx="${x}" cy="${f1(cy)}" r="${r}" fill="${g}" ${S(1.4)}/>` +
        `<g clip-path="url(#${id})"><path d="M${f1(x + r * .2)},${f1(cy - r)} A${r},${r} 0 0 1 ${f1(x + r * .2)},${f1(cy + r)} A${f1(r * .9)},${r} 0 0 0 ${f1(x + r * .2)},${f1(cy - r)}Z" fill="#3a2a1a" opacity=".14"/>` +
        `<path d="M${f1(x - r)},${f1(cy + r * .1)} L${f1(x - r * .5)},${f1(cy + r * .7)} L${x},${f1(cy + r * .1)} L${f1(x + r * .5)},${f1(cy + r * .7)} L${f1(x + r)},${f1(cy + r * .1)} M${f1(x - r * .5)},${f1(cy + r * .7)} L${x},${f1(cy + r * 1.2)} L${f1(x + r * .5)},${f1(cy + r * .7)}" ${n}/></g>` +
        `<path d="M${f1(x - r * .96)},${f1(cy + r * .1)} Q${x},${f1(cy + r * .3)} ${f1(x + r * .96)},${f1(cy + r * .1)}" ${n}/>` +
        `<path d="M${f1(x - r * .96)},${f1(cy + r * .1)} C${f1(x - r * .9)},${f1(cy - r * .7)} ${f1(x - 1)},${f1(cy - r)} ${x},${f1(cy - r - 1)} M${f1(x + r * .96)},${f1(cy + r * .1)} C${f1(x + r * .9)},${f1(cy - r * .7)} ${f1(x + 1)},${f1(cy - r)} ${x},${f1(cy - r - 1)}" ${n}/>` +
        `<path d="M${f1(x - r * .55)},${f1(cy - r * .25)} A${f1(r * .55)},${f1(r * .45)} 0 0 1 ${f1(x - r * .05)},${f1(cy - r * .68)}" stroke="#e8f2ee" stroke-width="1.5" fill="none" stroke-linecap="round"/>` +
        `<path d="M${x - 2},${f1(cy - r - 3)} H${x + 2} V${f1(cy - r)} H${x - 2}Z" fill="#c4a26e" stroke="${INK}" stroke-width=".9"/>`; });
    return s;
  }
  // the wall hanging, its middle at 0,0, hung from a nail at 0,-42
  function hanging(id) {
    const nail = `<circle cx="0" cy="-42" r="3" fill="${C.gold}" ${S(1.6)}/>`, str = (y) => `<path d="M-12,${y} L0,-42 L12,${y}" fill="none" stroke="${C.soft}" stroke-width="2"/>`;
    // refined (2026-12-27): a carved wooden totem head, not a person's face. A bevelled slab with grain, a carved brow
    // band, round carved eyes with a pale inlay and a spiral, a diamond for a nose, and a wide mouth with fangs and the tongue out.
    // face = the wood (walnut or copper); crown = the leafy or sunny crest carved behind it
    const tiki = (face, crown) => {
      const cut = "#4a3424", inlay = "#e6d3ae", lite = face === "#b87048" ? "#cc8a5e" : "#9e6c48";
      let g = str(-34) + crown;
      g += `<path d="M-14,-25 H14 L19,-20 V33 L14,38 H-14 L-19,33 V-20Z" fill="${face}" ${S(1.8)}/>`;                     // the slab, corners chamfered
      g += `<path d="M-14,-22 H14 M-16.5,-19.5 V32" fill="none" stroke="${lite}" stroke-width="1.8" stroke-linecap="round"/>`;  // sunlit bevel
      g += `<path d="M16.5,-19 V32.5 L13.5,35.5 H-13" fill="none" stroke="#3a2a1a" stroke-opacity=".22" stroke-width="2.2" stroke-linejoin="round"/>`;  // shade bevel
      g += `<path d="M-11,-12 c-1,6 1,10 0,14 M10,-4 c1,7 -1,14 0,20 M-12,22 c1,3 0,7 0,10 M12,22 c-1,3 0,6 0,9" fill="none" stroke="${cut}" stroke-opacity=".35" stroke-width="1" stroke-linecap="round"/>`;  // grain
      g += `<path d="M-17,-18 L0,-12.5 L17,-18 V-13.5 L0,-8 L-17,-13.5Z" fill="${cut}" opacity=".85"/>`;                       // carved brow band
      for (const x of [-8.5, 8.5]) {
        g += `<circle cx="${x}" cy="-3" r="6.6" fill="${cut}"/><circle cx="${x}" cy="-3" r="4.6" fill="${inlay}"/>`;
        g += `<path d="M${x},-3 m0,-.1 a1.2,1.2 0 1 1 -1.2,1.2 a2.6,2.6 0 0 1 2.6,-2.6 a3.6,3.6 0 0 1 3.4,3.6" fill="none" stroke="${cut}" stroke-width="1.3" stroke-linecap="round"/>`;
      }
      g += `<path d="M0,2 L3.6,7.5 L0,13 L-3.6,7.5Z" fill="${cut}"/><path d="M0,4.6 L1.6,7.5 L0,10.4 L-1.6,7.5Z" fill="${lite}"/>`;  // diamond nose
      g += `<path d="M-15,6 l3,3 l-3,3 M15,6 l-3,3 l3,3" fill="none" stroke="${cut}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`;  // cheek chevrons
      // a wide carved tiki mouth: a figure-of-eight opening with zigzag fangs and the tongue out
      g += `<path d="M-14,17 C-10,14 -5,16 0,17 C5,16 10,14 14,17 C14,24 9,29 0,29 C-9,29 -14,24 -14,17Z" fill="${cut}"/>`;
      let z = "M-11.5,18.2"; for (let i = 0; i < 6; i++) z += ` L${f1(-11.5 + i * 3.83 + 1.9)},21.6 L${f1(-11.5 + (i + 1) * 3.83)},18.2`;
      g += `<path d="${z}Z" fill="${inlay}"/>`;
      g += `<path d="M-4,24 C-4,30 4,30 4,24Z" fill="#b8643e"/><path d="M0,25 V27.4" stroke="${cut}" stroke-width="1" stroke-linecap="round"/>`;
      g += `<path d="M-14,32.5 H14" stroke="${cut}" stroke-opacity=".5" stroke-width="1.4" stroke-linecap="round"/>`;
      return g + nail;
    };
    if (id === "suntiki") {
      let rays = ""; for (let i = 0; i < 7; i++) { const a = Math.PI + i * Math.PI / 6, c = Math.cos(a), sn = Math.sin(a); rays += `<path d="M${f1(16 * c - 5 * sn)},${f1(-20 + 16 * sn + 5 * c)} L${f1(32 * c)},${f1(-20 + 32 * sn)} L${f1(16 * c + 5 * sn)},${f1(-20 + 16 * sn - 5 * c)}Z" fill="#e0bc63" ${S(1.6)}/>`; }
      // a sun disc behind the rays, so no wall shows between them and the slab top
      return tiki("#b87048", `<circle cx="0" cy="-20" r="17" fill="#e0bc63" ${S(1.6)}/>` + rays);
    }
    if (id === "wheel") {
      let sp = ""; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, c = Math.cos(a), sn = Math.sin(a);
        sp += `<path d="M${f1(8 * c)},${f1(8 * sn)} L${f1(38 * c)},${f1(38 * sn)}" stroke="${INK}" stroke-width="7.4" stroke-linecap="round"/><path d="M${f1(8 * c)},${f1(8 * sn)} L${f1(37 * c)},${f1(37 * sn)}" stroke="${C.wood}" stroke-width="3.2" stroke-linecap="round"/>`; }
      return str(-26) + sp + `<circle r="26" fill="none" stroke="${INK}" stroke-width="9.6"/><circle r="26" fill="none" stroke="${C.woodDark}" stroke-width="5"/><circle r="9" fill="${C.gold}" ${S(1.7)}/><circle r="3.4" fill="${C.woodDark}"/>` + nail;
    }
    // refined: a dried starfish: a groove down each arm lined with two rows of tiny raised nubs (a lighter tone, no
    // outline) and a five-petalled pattern at its middle
    if (id === "star") return str(-24) + star(0, 2, 32, "#d98a6a", 2.6) +
      [0, 72, 144, 216, 288].map((a) => { const r = a * Math.PI / 180, c = Math.sin(r), d = -Math.cos(r), px = -d, py = c; let n = `<path d="M${f1(c * 5)},${f1(2 + d * 5)} L${f1(c * 24)},${f1(2 + d * 24)}" stroke="#b86a50" stroke-width="1.6" stroke-linecap="round"/>`;
        for (let i = 0; i < 4; i++) { const t = 8 + i * 4.6, w = 2.6 - i * .4; n += [-1, 1].map((sd) => `<circle cx="${f1(c * t + px * w * sd)}" cy="${f1(2 + d * t + py * w * sd)}" r="1.1" fill="#f0c4a8"/>`).join(""); }
        return n; }).join("") +
      [0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-1.4" rx="1.6" ry="3" fill="#b86a50" transform="rotate(${a} 0 2)"/>`).join("") + nail;
    // refined (2026-12-27): a carved driftwood fish in two woods: a darker tail and fins, rows of carved scales (little
    // arcs in a lighter tone), a gill curve, a painted teal stripe along its side, an eye ring, the shade along its belly
    if (id === "fish") { let sc = ""; for (let c = 0; c < 4; c++) for (let r2 = 0; r2 < 3; r2++) { const sx = -4 + c * 7, sy = -9 + r2 * 7 + (c % 2) * 3.5; if (sy > 11) continue; sc += `M${sx - 3},${sy} a3,3 0 0 0 6,0 `; }
      return str(-14) + `<g transform="rotate(-6)"><path d="M22,0 L40,-16 C37,-6 37,6 40,16Z" fill="${C.woodDark}" ${S(1.8)}/><path d="M27,-4 L36,-11 M27,4 L36,11 M28,0 H37" stroke="#5a3826" stroke-width="1.2" stroke-linecap="round"/>` +
        `<path d="M-4,-20 C2,-30 12,-28 16,-16Z" fill="${C.woodDark}" ${S(1.5)}/><path d="M-2,18 C4,26 10,24 12,16Z" fill="${C.woodDark}" ${S(1.5)}/>` +
        `<path d="M-36,0 C-30,-18 -6,-24 10,-18 C20,-14 26,-6 26,0 C26,6 20,14 10,18 C-6,24 -30,18 -36,0Z" fill="${C.wood}" ${S(1.6)}/>` +
        `<path d="M-30,8 C-16,18 8,20 22,8 C20,14 12,18 2,19 C-12,20 -26,16 -30,8Z" fill="#3a2a1a" opacity=".14"/>` +
        `<path d="M-14,1 C-4,4 10,3 24,-1" fill="none" stroke="#5f8f86" stroke-width="3" stroke-linecap="round"/>` +
        `<path d="${sc}" fill="none" stroke="${C.woodLight}" stroke-width="1.3" stroke-linecap="round"/>` +
        `<path d="M-13,-14 C-8,-6 -8,6 -13,14" fill="none" stroke="${C.woodDark}" stroke-width="2" stroke-linecap="round"/><path d="M-28,-8 C-22,-14 -14,-16 -6,-16" fill="none" stroke="${C.woodLight}" stroke-width="1.8" stroke-linecap="round"/>` +
        `<circle cx="-22" cy="-4" r="5.4" fill="${C.woodDark}" ${S(1.3)}/><circle cx="-22" cy="-4" r="3.6" fill="#f5ecd6"/><circle cx="-22" cy="-4" r="1.8" fill="${INK}"/><path d="M-32,6 C-28,8 -24,8 -21,6" fill="none" ${S(1.8)}/></g>` + nail; }
    // refined (2026-12-27): an iron anchor with a light side and a shade side, a stock with ball ends, a crown and
    // broad flukes; a twisted rope (outlined, its lay drawn in) runs from the ring, wraps the shank and hangs free
    if (id === "anchor") { const IR = "#8d98a2", IL = "#b4bec6", ID = "#6c7680", body = "M0,-21 V27 M-26,10 C-24,30 24,30 26,10";
      const rope = (d, w = 2.9) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w + 3}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#c9a874" stroke-width="${w}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#9a7a50" stroke-width="${w}" stroke-dasharray="1.3 2.4"/>`;
      return str(-30) + `<g transform="translate(0 4)">` +
        `<circle cx="0" cy="-28" r="7" fill="none" stroke="${INK}" stroke-width="7"/><circle cx="0" cy="-28" r="7" fill="none" stroke="${IR}" stroke-width="3.2"/><path d="M-5,-32 A6,6 0 0 1 2,-34.6" fill="none" stroke="${IL}" stroke-width="1.3" stroke-linecap="round"/>` +
        `<path d="${body}" fill="none" stroke="${INK}" stroke-width="9.4" stroke-linecap="round"/><path d="${body}" fill="none" stroke="${IR}" stroke-width="5" stroke-linecap="round"/>` +
        `<path d="M1.6,-19 V25 M8,24.4 C16,22.6 22,18 24.4,11" fill="none" stroke="${ID}" stroke-width="1.6" stroke-linecap="round"/><path d="M-1.4,-19 V22 M-24,12 C-22,19 -16,23 -9,24.6" fill="none" stroke="${IL}" stroke-width="1.2" stroke-linecap="round"/>` +
        `<path d="M-33,4 L-22,1 L-20,17 C-24,14 -29,9 -33,4Z M33,4 L22,1 L20,17 C24,14 29,9 33,4Z" fill="${IR}" ${S(1.6)}/><path d="M-29,5.6 L-22.6,4 M29,5.6 L22.6,4" stroke="${IL}" stroke-width="1.2" stroke-linecap="round"/>` +
        `<path d="M-5,25 L0,31 L5,25 L0,22Z" fill="${IR}" ${S(1.4)}/>` +
        `<rect x="-17" y="-13" width="34" height="6" rx="3" fill="${IR}" ${S(1.6)}/><path d="M-14,-11.4 H14" stroke="${IL}" stroke-width="1.1" stroke-linecap="round"/><circle cx="-18" cy="-10" r="3.6" fill="${IR}" ${S(1.5)}/><circle cx="18" cy="-10" r="3.6" fill="${IR}" ${S(1.5)}/>` +
        rope("M5,-25 C17,-21 15,-5 5,-1") + rope("M-6,-1 L6,3 M-6,5 L6,9 M-6,11 L6,15", 2.7) + rope("M-5,15 C-15,17 -18,24 -14,29 C-12,31 -12,33 -14,35") +
        `<path d="M-14,35 l-2,3 M-14,35 l0.6,3.4 M-14,35 l2.2,2.4" stroke="#c9a874" stroke-width="1.3" stroke-linecap="round"/></g>` + nail; }
    // refined (2026-12-27): the leafy crest fans up well above the slab: five broad leaves with midribs, two tones
    const leaf = (an, L, c) => `<g transform="translate(0 -22) rotate(${an})"><path d="M0,0 C-6,-${L * .35} -5,-${L * .8} 0,-${L} C5,-${L * .8} 6,-${L * .35} 0,0Z" fill="${c}" ${S(1.5)}/><path d="M0,-2 V-${L * .85}" stroke="#4f6a3a" stroke-width="1.1" stroke-linecap="round"/></g>`;
    return tiki("#8a5a3a", leaf(-58, 20, "#6e8a4a") + leaf(58, 20, "#6e8a4a") + leaf(-28, 24, "#7d8f55") + leaf(28, 24, "#7d8f55") + leaf(0, 27, "#8fa062"));
  }
  // the rug on the floor, its middle at x, y
  function rug(o, x, y, flat) {
    // refined (2026-12-27): the Sunny Rag Rug has a braided sun in its middle (a gold disc and its rays), so it is more
    // than the Rag Rug recoloured
    if (o.kind === "rings") { const rx = flat ? 32 : 124, ry = 30, base = braidRug(x, y, rx, ry, o.c, flat ? 7 : 9);
      if (!o.sun) return base;
      const r = rx * .3; let rays = ""; for (let i = 0; i < 12; i++) { const an = i * Math.PI / 6, c = Math.cos(an), sn = Math.sin(an);
        rays += `<path d="M${f1(c * r * .8 - sn * r * .18)},${f1(sn * r * .8 + c * r * .18)} L${f1(c * r * 1.45)},${f1(sn * r * 1.45)} L${f1(c * r * .8 + sn * r * .18)},${f1(sn * r * .8 - c * r * .18)}Z" fill="#e0b85a" stroke="#8c523e" stroke-width="${flat ? .8 : 1.2}" stroke-linejoin="round"/>`; }
      return base + `<g transform="translate(${x} ${y}) scale(1 ${(ry / rx).toFixed(3)})">${rays}<circle r="${f1(r)}" fill="#e0b85a" stroke="#8c523e" stroke-width="${flat ? .8 : 1.2}"/><circle r="${f1(r * .62)}" fill="none" stroke="#c4a066" stroke-width="${f1(r * .12)}"/></g>`; }
    // refined: a coiled rope mat: one rope wound round and round in a flat spiral, its twist drawn as little slanted
    // ticks along the strand (a darker tone), a lighter top edge to each round, the loose end tucked in
    if (o.kind === "rope") { const RX = flat ? 32 : 122, RY = 30, rounds = flat ? 4 : 6;
      let s = shadowE(x, y + 6, flat ? 32 : 120, 26, .14) + `<ellipse cx="${x}" cy="${y}" rx="${RX}" ry="${RY}" fill="#b48d58" ${S(1.6)}/><ellipse cx="${x}" cy="${y}" rx="${RX - (flat ? 2 : 3)}" ry="${RY - (flat ? 2 : 2.4)}" fill="none" stroke="#7a5632" stroke-width="${flat ? 1.6 : 2.4}"/>`;
      let d = "", ticks = "";
      const N = rounds * 48; for (let i = 0; i <= N; i++) { const t = i / N, a = t * rounds * Math.PI * 2, k = 1 - t * .94, px = x + Math.cos(a) * RX * k * .97, py = y + Math.sin(a) * RY * k * .97;
        d += (i ? " L" : "M") + f1(px) + "," + f1(py);
        if (i % 2 === 0 && i < N - 2) { const tx = -Math.sin(a) * RX, ty = Math.cos(a) * RY, tl = Math.hypot(tx, ty) || 1, nx = Math.cos(a), ny = Math.sin(a), L = flat ? 1.8 : 3.4;
          ticks += `M${f1(px - nx * L + tx / tl * L * .7)},${f1(py - ny * L * .5 + ty / tl * L * .7)} L${f1(px + nx * L - tx / tl * L * .7)},${f1(py + ny * L * .5 - ty / tl * L * .7)} `; } }
      s += `<path d="${d}" fill="none" stroke="#7a5632" stroke-width="${flat ? 1.4 : 2.2}"/><path d="${ticks}" fill="none" stroke="#94703f" stroke-width="${flat ? .8 : 1.1}" stroke-linecap="round" opacity=".7"/>` +
        `<path d="M${f1(x - RX * .55)},${f1(y - RY * .55)} C${f1(x - RX * .2)},${f1(y - RY * .82)} ${f1(x + RX * .3)},${f1(y - RY * .8)} ${f1(x + RX * .55)},${f1(y - RY * .55)}" fill="none" stroke="#e0c690" stroke-width="${flat ? 1.4 : 2.4}" stroke-linecap="round" opacity=".7"/>` +
        `<path d="M${f1(x + RX * .05)},${f1(y)} c${flat ? 2 : 5},-1 ${flat ? 3 : 8},1 ${flat ? 3 : 8},3" fill="none" stroke="#6a4a2a" stroke-width="${flat ? 1.6 : 2.6}" stroke-linecap="round"/>`;
      return s; }
    return flat ? rugW(Object.assign({ bw: 8, depth: 54 }, o.rug), x, y, 66, 66, 54) : rugW(Object.assign({ depth: 150 }, o.rug), x, y, 230, 262, 60);
  }
  // the seat against the wall: its top (where the friend sits) is at y 372, x from about 176 to 380
  function seat(o, api) {
    // the velvet sofa, built like the Reading Corner armchair: a camel back with two loose back cushions, two box seat
    // cushions piped along their edges, rolled arms with their round caps, a piped base and four turned walnut legs;
    // the right side in shade, a soft sheen on the velvet
    if (o.kind === "sofa") {
      const pipe = o.d, sheen = o.e, legs = [186, 214, 342, 370].map((x) => `<path d="M${x - 4.4},428 H${x + 4.4} L${x + 2.6},444 C${x + 2.6},447 ${x - 2.6},447 ${x - 2.6},444Z" fill="${C.woodDark}" ${S(1.6)}/><path d="M${x - 3.4},432 H${x + 3.4}" stroke="${C.woodLight}" stroke-width="1.2"/>`).join("");
      const backP = "M186,372 V320 C186,300 200,292 218,294 C246,290 260,300 278,298 C296,300 310,290 338,294 C356,292 370,300 370,320 V372Z";
      // the back is one upholstered piece: the two back cushions are soft panels in it (a seam and a little shade
      // between them, a channel of piping round each), with no hard outline of their own
      const bc = (x0, x1) => `<path d="M${x0 + 4},366 V322 C${x0 + 4},312 ${x0 + 10},306 ${x0 + 20},305 C${(x0 + x1) / 2 - 8},302 ${(x0 + x1) / 2 + 8},302 ${x1 - 20},305 C${x1 - 10},306 ${x1 - 4},312 ${x1 - 4},322 V366" fill="none" stroke="${pipe}" stroke-width="1.6" stroke-linecap="round"/>` +
        `<path d="M${x0 + 12},320 C${x0 + 20},314 ${x0 + 30},312 ${x0 + 42},313" fill="none" stroke="${sheen}" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>` +
        // refined (2026-12-27): deep buttoning: two rows of covered buttons, each with its little pleats
        (() => { const m = (x0 + x1) / 2, B = [[m - 22, 324], [m + 22, 324], [m, 340], [m - 22, 356], [m + 22, 356]];
          return B.map(([bx, by]) => `<path d="M${bx - 4},${by - 3} L${bx},${by} L${bx + 4},${by - 3} M${bx - 4},${by + 3} L${bx},${by} L${bx + 4},${by + 3}" fill="none" stroke="${pipe}" stroke-width="1" stroke-linecap="round" opacity=".7"/><circle cx="${bx}" cy="${by}" r="2.4" fill="${pipe}" ${S(.9)}/><circle cx="${bx - .7}" cy="${by - .7}" r=".8" fill="${sheen}"/>`).join(""); })();
      const sc = (x0, x1) => `<path d="M${x0},372 C${x0},366 ${x0 + 4},362 ${x0 + 10},362 H${x1 - 10} C${x1 - 4},362 ${x1},366 ${x1},372 V394 C${x1},398 ${x1 - 3},400 ${x1 - 7},400 H${x0 + 7} C${x0 + 3},400 ${x0},398 ${x0},394Z" fill="${o.c}" ${S(1.8)}/>` +
        `<path d="M${x0 + 1},374 H${x1 - 1}" stroke="${pipe}" stroke-width="2.2"/><path d="M${x0 + 10},367 C${x0 + 24},365 ${x0 + 44},365 ${x0 + 58},367" fill="none" stroke="${sheen}" stroke-width="2.2" stroke-linecap="round" opacity=".8"/>`;
      const arm = (x, dir) => { const a = x, b = x + 30 * dir; const lo = Math.min(a, b), hi = Math.max(a, b);
        return `<path d="M${lo},430 V352 C${lo},340 ${lo + 6},334 ${(lo + hi) / 2},334 C${hi - 6},334 ${hi},340 ${hi},352 V430Z" fill="${o.c}" ${S(2)}/>` +
          `<ellipse cx="${(lo + hi) / 2}" cy="350" rx="13" ry="14" fill="${o.c}" ${S(1.7)}/><path d="M${(lo + hi) / 2 - 6},346 C${(lo + hi) / 2 - 6},340 ${(lo + hi) / 2 + 6},340 ${(lo + hi) / 2 + 6},348 C${(lo + hi) / 2 + 6},354 ${(lo + hi) / 2 - 2},356 ${(lo + hi) / 2 - 3},350" fill="none" stroke="${pipe}" stroke-width="1.5" stroke-linecap="round"/>` +
          `<path d="M${lo + 2},366 H${hi - 2}" stroke="${pipe}" stroke-width="1.6"/>` + (dir > 0 ? `<path d="M${lo + 5},370 V424" stroke="${sheen}" stroke-width="2.2" stroke-linecap="round" opacity=".7"/>` : `<path d="M${hi - 12},334 C${hi - 4},338 ${hi},344 ${hi},352 V430 H${hi - 10}Z" fill="#3a2a1a" opacity=".14"/>`); };
      return legs + `<path d="${backP}" fill="${o.c}" ${S(2.2)}/><path d="M330,296 C352,292 370,300 370,320 V372 H346 C350,330 344,306 330,296Z" fill="#3a2a1a" opacity=".12"/>` +
        bc(192, 278) + bc(278, 364) + `<path d="M278,304 C276,330 276,350 278,368" fill="none" stroke="#3a2a1a" stroke-opacity=".22" stroke-width="2.4" stroke-linecap="round"/>` +
        `<path d="M180,396 H376 V428 H180Z" fill="${o.c}" ${S(2)}/><path d="M181,424 H375" stroke="${pipe}" stroke-width="2"/><path d="M340,397 H375 V427 H344Z" fill="#3a2a1a" opacity=".12"/>` +
        sc(196, 278) + sc(278, 360) + arm(170, 1) + arm(386, -1);
    }
    if (o.kind === "carved") {
      // refined (2026-12-27): grain in the boards, the arches carved right through the back (dark recesses with a lit lower
      // edge and a carved shell fan in each), a sheen along the top rail and seat, the shade side on the right
      let back = `<rect x="178" y="292" width="200" height="14" rx="6" fill="${o.c}" ${S(1.6)}/><path d="M186,296 H368" stroke="${o.e}" stroke-width="2" stroke-linecap="round"/>`;
      back += `<rect x="190" y="306" width="176" height="58" fill="${o.e}" ${S(1.8)}/><path d="M194,312 C230,309 270,315 300,311 C330,308 350,312 362,310 M194,356 C222,358 262,353 300,357 C330,360 352,355 362,357" fill="none" stroke="${o.c}" stroke-width="1.1" stroke-linecap="round"/>`;
      for (let i = 0; i < 4; i++) { const cx = 212 + i * 44; back += `<path d="M${cx - 14},346 C${cx - 14},322 ${cx + 14},322 ${cx + 14},346Z" fill="${o.d}" ${S(1.4)}/><path d="M${cx - 12},345 H${cx + 12}" stroke="${o.c}" stroke-width="1.6"/>` +
        `<path d="M${cx},343 L${cx - 8},335 C${cx - 8},330 ${cx + 8},330 ${cx + 8},335Z" fill="${o.c}" ${S(1)}/><path d="M${cx},342 L${cx - 4},333 M${cx},342 V331.4 M${cx},342 L${cx + 4},333" stroke="${o.d}" stroke-width=".9" stroke-linecap="round"/>`; }
      back += `<path d="M350,307 H365 V363 H350Z" fill="#3a2a1a" opacity=".12"/>`;
      const leg = (lx) => `<path d="M${lx - 6},300 H${lx + 6} V440 C${lx + 6},446 ${lx - 6},446 ${lx - 6},440Z" fill="${o.c}" ${S(1.8)}/><circle cx="${lx}" cy="298" r="8" fill="${o.c}" ${S(1.8)}/>`;
      let apron = `<path d="M184,378 H372 V398 C356,410 340,398 324,408 C308,416 292,400 278,410 C264,400 248,416 232,408 C216,398 200,410 184,398Z" fill="${o.e}" ${S(1.8)}/>`;
      apron += `<path d="M206,388 c6,-6 12,6 18,0 M262,388 c6,-6 12,6 18,0 M318,388 c6,-6 12,6 18,0" fill="none" stroke="${o.d}" stroke-width="2.4" stroke-linecap="round"/>`;
      const turned = (lx) => `<path d="M${lx - 5},398 C${lx - 9},410 ${lx - 3},414 ${lx - 6},424 C${lx - 8},432 ${lx - 4},440 ${lx - 5},446 H${lx + 5} C${lx + 4},440 ${lx + 8},432 ${lx + 6},424 C${lx + 3},414 ${lx + 9},410 ${lx + 5},398Z" fill="${o.c}" ${S(1.7)}/>`;
      return leg(184) + leg(372) + back + turned(204) + turned(352) + apron + `<rect x="170" y="364" width="216" height="15" rx="5" fill="${o.c}" ${S(1.6)}/><path d="M176,374 H380" stroke="${o.d}" stroke-width="2" opacity=".6"/><path d="M178,367.6 C230,366.4 300,368.4 378,367" fill="none" stroke="${o.e}" stroke-width="1.6" stroke-linecap="round"/>`;
    }
    // the wicker settee, woven like the Conservatory's rattan chairs: a cane weave fill (its own pattern), cane-wrapped
    // rims round the arched back and the rolled arms, a box seat cushion piped in its colour, cane-wrapped legs
    if (o.kind === "wicker") {
      const id = api.uid("wk"), WV = `url(#${id})`;
      const defs = `<defs><pattern id="${id}" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="${o.c}"/>` +
        `<path d="M0,2.5 H5 M5,7.5 H10" stroke="#dcbc84" stroke-width="3.2" stroke-linecap="round"/><path d="M7.5,0 V5 M2.5,5 V10" stroke="${o.d}" stroke-width="3.2" stroke-linecap="round"/>` +
        `<path d="M0,2.5 H5 M5,7.5 H10 M7.5,0 V5 M2.5,5 V10" stroke="#6a4a2a" stroke-opacity=".35" stroke-width=".6"/></pattern></defs>`;
      const cane = (d, w = 6) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w + 2.4}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#dcbc84" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>` +
        `<path d="${d}" fill="none" stroke="${o.d}" stroke-width="${w}" stroke-dasharray="1.6 3.4" stroke-linejoin="round"/>`;
      const back = "M188,376 V322 C188,302 214,288 248,292 C262,282 294,282 308,292 C342,288 368,302 368,322 V376Z";
      const leg = (x) => cane(`M${x},428 L${x + (x < 278 ? -2 : 2)},444`, 5);
      const armP = (lo, hi) => `M${lo},430 V350 C${lo},338 ${lo + 6},332 ${(lo + hi) / 2},332 C${hi - 6},332 ${hi},338 ${hi},350 V430Z`;
      const cush = `<path d="M192,372 C192,366 196,362 202,362 H354 C360,362 364,366 364,372 V392 C364,396 361,398 357,398 H199 C195,398 192,396 192,392Z" fill="${o.e}" ${S(1.8)}/>` +
        `<path d="M193,374 H363" stroke="#3a2a1a" stroke-opacity=".25" stroke-width="2"/><path d="M204,367 C230,365 270,365 296,367" fill="none" stroke="#fff3d6" stroke-opacity=".45" stroke-width="2.2" stroke-linecap="round"/>` +
        `<path d="M340,363 H354 C360,363 363,366 363,372 V392 C363,396 360,397 356,397 H344Z" fill="#3a2a1a" opacity=".12"/>`;
      return defs + leg(186) + leg(214) + leg(342) + leg(370) +
        `<path d="${back}" fill="${WV}" ${S(2)}/><path d="${back}" fill="#3a2a1a" opacity=".08"/>` + cane("M188,322 C188,302 214,288 248,292 C262,282 294,282 308,292 C342,288 368,302 368,322", 6) +
        `<path d="M182,396 H374 V428 H182Z" fill="${WV}" ${S(2)}/><path d="M182,396 H374 V428 H182Z" fill="#3a2a1a" opacity=".14"/>` + cane("M182,428 H374", 5) +
        cush +
        `<path d="${armP(170, 200)}" fill="${WV}" ${S(2)}/>` + cane("M172,352 C172,340 178,334 185,334 C192,334 198,340 198,352", 6) +
        `<path d="${armP(356, 386)}" fill="${WV}" ${S(2)}/><path d="${armP(356, 386)}" fill="#3a2a1a" opacity=".14"/>` + cane("M358,352 C358,340 364,334 371,334 C378,334 384,340 384,352", 6) +
        cane("M171,428 H199 M357,428 H385", 4);
    }
    // the window chest (refined 2026-12-27): a framed box on a plinth, two sunk panels (a shade along their top and
    // left inside edge), brass corner brackets with rivets, a brass keyhole plate on the middle stile, the shade side on
    // the right. Plain wood: grain in the panels and brass ring pulls. Painted (the sea chest): pale blue panels painted
    // with a cream border, a little sailboat on the waves and a starfish, and rope beckets at the two ends.
    const painted = !!o.rope, sh = `fill="#3a2a1a" opacity=".16"`;
    let ch = `<rect x="176" y="372" width="204" height="74" rx="6" fill="${o.c}" ${S(1.7)}/>`;
    if (painted) ch += [176, 380].map((ex) => { const d = ex < 278 ? -1 : 1, rp = `M${ex},394 C${ex + d * 12},396 ${ex + d * 12},414 ${ex},416`;
      return `<path d="${rp}" fill="none" stroke="${INK}" stroke-width="6.4" stroke-linecap="round"/><path d="${rp}" fill="none" stroke="#c4a26e" stroke-width="3.4" stroke-linecap="round"/><path d="${rp}" fill="none" stroke="#9a7a50" stroke-width="3.4" stroke-dasharray="1.4 2.6"/>` +
        `<rect x="${ex - 3}" y="390" width="6" height="8" rx="1.6" fill="${C.gold}" ${S(1.2)}/><rect x="${ex - 3}" y="412" width="6" height="8" rx="1.6" fill="${C.gold}" ${S(1.2)}/>`; }).join("");
    ch += `<path d="M177,434 H379 V440 C379,443 377,445 374,445 H182 C179,445 177,443 177,440Z" ${sh}/><path d="M177,434 H379" ${S(1.3)}/>`;
    for (const px of [188, 284]) {
      ch += `<rect x="${px}" y="382" width="84" height="46" rx="4" fill="${o.d}" ${S(1.6)}/><path d="M${px + 1},387 C${px + 1},384 ${px + 2},383 ${px + 5},383 H${px + 83} V387 H${px + 5} V427 H${px + 1}Z" ${sh}/>` +
        `<path d="M${px + 6},426.6 H${px + 81} V389" fill="none" stroke="#fff3d6" stroke-opacity=".35" stroke-width="1.3"/>`;
      if (painted) {
        ch += `<rect x="${px + 8}" y="389" width="70" height="33" rx="3" fill="none" stroke="#f5ecd6" stroke-width="1.3"/>` +
          `<path d="M${px + 10},418 q5,-4 10,0 q5,-4 10,0 q5,-4 10,0 q5,-4 10,0 q5,-4 10,0 q5,-4 10,0 q2,-2 4,-1" fill="none" stroke="#4f6688" stroke-width="1.8" stroke-linecap="round"/>`;
        if (px === 188) ch += `<path d="M228,393 V412" stroke="#5a4636" stroke-width="1.4"/><path d="M229.5,394 C237,399 239,405 240,410 H229.5Z" fill="#f5ecd6" stroke="#5a4636" stroke-width="1"/><path d="M226.5,397 C221,401 219,406 218.6,410 H226.5Z" fill="#c98478" stroke="#5a4636" stroke-width="1"/>` +
          `<path d="M213,411.5 H243 C241,416 237,417.5 233,417.5 H222 C217,417.5 214.5,415 213,411.5Z" fill="#4f6688" stroke="#5a4636" stroke-width="1"/><path d="M228,393 L234,395 L228,397Z" fill="#e0bc63"/>`;
        else ch += star(326, 403, 9, "#c98478") + `<circle cx="326" cy="403" r="1.6" fill="#f5ecd6"/>`;
      } else {
        ch += `<path d="M${px + 12},390 C${px + 30},387 ${px + 50},393 ${px + 72},389 M${px + 10},404 C${px + 26},400 ${px + 40},407 ${px + 58},402 C${px + 66},400 ${px + 72},403 ${px + 76},402 M${px + 14},418 C${px + 32},415 ${px + 52},421 ${px + 74},417" fill="none" stroke="${C.wood}" stroke-width="1.3" stroke-linecap="round"/>` +
          `<path d="M${px + 36},410 c3,-3 7,-3 9,0 c-2,3 -6,3 -9,0Z" fill="none" stroke="${C.wood}" stroke-width="1.1"/>` +
          `<rect x="${px + 38}" y="391" width="8" height="5" rx="1.4" fill="${C.gold}" ${S(1.2)}/><circle cx="${px + 42}" cy="402" r="6" fill="none" stroke="${INK}" stroke-width="4.2"/><circle cx="${px + 42}" cy="402" r="6" fill="none" stroke="#e0bc63" stroke-width="2"/>`;
      }
    }
    ch += `<path d="M272.5,396 H283.5 V414 H272.5Z" fill="${C.gold}" ${S(1.3)}/><circle cx="278" cy="403" r="1.8" fill="${INK}"/><path d="M277.2,404 H278.8 L279.4,409 H276.6Z" fill="${INK}"/>`;
    const brk = (bx, by, sx, sy) => `<path d="M${bx},${by} h${sx * 14} v${sy * 5} h${-sx * 9} v${sy * 9} h${-sx * 5}Z" fill="${C.gold}" ${S(1.3)}/><circle cx="${bx + sx * 2.6}" cy="${by + sy * 2.6}" r="1" fill="#8a6a2e"/><circle cx="${bx + sx * 10}" cy="${by + sy * 2.6}" r="1" fill="#8a6a2e"/>`;
    ch += brk(176, 446, 1, -1) + brk(380, 446, -1, -1) + brk(176, 376, 1, 1) + brk(380, 376, -1, 1);
    ch += `<path d="M360,373 H374 C377,373 379,375 379,378 V433 H360Z" fill="#3a2a1a" opacity=".12"/>`;
    return ch +
      `<path d="M172,372 C172,356 384,356 384,372 C384,378 172,378 172,372Z" fill="#efe4cc" ${S(1.6)}/><path d="M176,372.4 C220,377 336,377 380,372.4" fill="none" stroke="#c9b994" stroke-width="2"/>` +
      [222, 278, 334].map((tx) => `<path d="M${tx - 5},367 Q${tx},364.6 ${tx + 5},367" fill="none" stroke="#c9b994" stroke-width="1.2" stroke-linecap="round"/><circle cx="${tx}" cy="366.4" r="2.2" fill="#d6c8a6" stroke="#a89a7c" stroke-width=".9"/>`).join("") + `<path d="M174,371 C220,366 336,366 382,371" fill="none" stroke="#d6c8a6" stroke-width="1.3"/>`;
  }

  // ---------- drawing bits ----------
  // a boat floating with its waterline at y, its middle at x
  function boat(id, x, y, k = 1) {
    const g = (s) => `<g transform="translate(${x} ${y}) scale(${k})">${s}</g>`;
    if (id === "tug") return g(`<path d="M-4,-30 V-44 H6 V-30" fill="#c8453c" ${S(1.7)}/><path d="M-4,-40 H6" stroke="#f5ecd6" stroke-width="3"/>` +
      `<rect x="-14" y="-30" width="26" height="16" rx="3" fill="#f5ecd6" ${S(1.7)}/><rect x="-9" y="-26" width="7" height="7" rx="2" fill="#9fb7cc" ${S(1.6)}/><rect x="2" y="-26" width="7" height="7" rx="2" fill="#9fb7cc" ${S(1.6)}/>` +
      `<path d="M-30,-14 H32 C30,-4 24,2 14,2 H-22 C-28,0 -30,-6 -30,-14Z" fill="#c8453c" ${S(1.8)}/><path d="M-29,-9 H31" stroke="#e0bc63" stroke-width="3.2"/>` +
      `<circle cx="20" cy="-6" r="3" fill="#f5ecd6" ${S(1.4)}/>`);
    if (id === "duck") return g(`<path d="M-26,-12 C-30,-22 -24,-30 -16,-26 C-10,-34 14,-34 20,-22 C26,-22 30,-16 28,-10 C26,0 -22,2 -26,-12Z" fill="#d4a843" ${S(1.8)}/>` +
      `<circle cx="14" cy="-34" r="12" fill="#d4a843" ${S(1.8)}/><path d="M24,-34 C32,-36 34,-30 26,-28Z" fill="#d99a4a" ${S(1.6)}/><circle cx="17" cy="-37" r="2.2" fill="${INK}"/><ellipse cx="12" cy="-31" rx="3.4" ry="2.2" fill="#d89a8f"/>` +
      `<path d="M-14,-18 C-8,-24 2,-22 6,-16 C0,-12 -8,-12 -14,-18Z" fill="#d4a843" ${S(1.6)}/><path d="M-12,-30 C-14,-36 -10,-40 -6,-38" fill="none" ${S(1.7)}/>`);
    // refined: the rowboat: clinker planks, a gunwale, a seat (thwart) inside, and its two oars resting out to the sides
    // in their rowlocks, blades in the water (no crossed X)
    // refined (2026-12-27): oars drawn over the gunwale from their rowlocks (not from under the hull), the blades in the
    // water inside the picture; a cream band under the gunwale
    if (id === "row") { const oar = (d) => `<path d="${d}" stroke="${INK}" stroke-width="4.2" stroke-linecap="round"/><path d="${d}" stroke="#d8a874" stroke-width="1.9" stroke-linecap="round"/>`;
      return g(`<path d="M-30,-14 H30 C28,-2 20,2 10,2 H-12 C-22,2 -28,-4 -30,-14Z" fill="#b87048" ${S(1.8)}/><path d="M-29,-10.6 C-14,-8.6 12,-8.6 29.4,-10.6" fill="none" stroke="#efe4cc" stroke-width="2.6"/><path d="M-24,-3 C-10,-1 8,-1 22,-3" fill="none" stroke="#8a5a38" stroke-width="1.4"/><path d="M14,1.6 C22,0 27,-5 29,-13 H23 C21,-6 18,-2 12,1.6Z" fill="#3a2a1a" opacity=".14"/>` +
        `<path d="M-31,-16 H31 V-13 H-31Z" fill="#8a5a3a" ${S(1.4)}/><path d="M-6,-19 H6 V-16 H-6Z" fill="#d8a874" ${S(1.2)}/>` +
        oar("M-16,-18 L-31,1") + oar("M16,-18 L31,1") + `<path d="M-33.4,-1 C-37,3 -34,7 -30,4.6 L-29.4,2.4Z M33.4,-1 C37,3 34,7 30,4.6 L29.4,2.4Z" fill="#d8a874" ${S(1.2)}/>` +
        `<path d="M-18,-19 V-15 M18,-19 V-15" stroke="#5a5a56" stroke-width="2" stroke-linecap="round"/>`); }
    // refined: the little ferry: a cabin with a row of square windows and a roof deck rail, a funnel with a band,
    // a lifebuoy on the cabin side, a rail round the deck, a waterline under the hull
    if (id === "ferry") return g(`<path d="M-1,-44 V-38 H8 V-44 C8,-46 -1,-46 -1,-44Z" fill="#e0bc63" ${S(1.5)}/><path d="M-1,-41.6 H8" stroke="#c8453c" stroke-width="2"/>` +
      `<path d="M-20,-38 H20" ${S(1.4)}/><path d="M-18,-38 V-34 M-10,-38 V-34 M-2,-38 V-34 M14,-38 V-34" stroke="${INK}" stroke-width="1.2"/>` +
      `<rect x="-20" y="-34" width="40" height="20" rx="3" fill="#f5ecd6" ${S(1.7)}/><path d="M10,-33.4 H19 V-14.6 H13Z" fill="#3a2a1a" opacity=".1"/>` +
      [-16, -8, 0].map((wx) => `<rect x="${wx}" y="-29" width="6" height="6" rx="1.2" fill="#9fb7cc" ${S(1.3)}/>`).join("") +
      `<circle cx="13" cy="-24" r="4.4" fill="#c8453c" ${S(1.4)}/><circle cx="13" cy="-24" r="2" fill="#f5ecd6" ${S(1.1)}/><path d="M9.2,-26 L11,-25.2 M15,-22.8 L16.8,-22" stroke="#f5ecd6" stroke-width="1.6"/>` +
      `<path d="M-34,-17 H34" ${S(1.2)}/><path d="M-30,-17 V-14 M-24,-17 V-14 M24,-17 V-14 M30,-17 V-14" stroke="${INK}" stroke-width="1.1"/>` +
      `<path d="M-34,-14 H34 C32,-2 24,2 14,2 H-24 C-30,0 -34,-6 -34,-14Z" fill="#4f6688" ${S(1.8)}/><path d="M-33,-9 H33" stroke="#f5ecd6" stroke-width="3"/><path d="M-29,-3 H29" stroke="#c8453c" stroke-width="1.6"/>`);
    // refined: the little yellow submarine: a conning tower with a rail and a periscope, brass-rimmed portholes, a seam
    // of rivets, a tail fin and a propeller at the stern, a shade along its belly
    if (id === "sub") return g(`<path d="M-30,-10 L-37,-17 L-39,-15 L-34,-10 L-39,-5 L-37,-3Z" fill="#c9952f" ${S(1.4)}/><path d="M-30,-14 C-34,-14 -34,-6 -30,-6" fill="#a8823a" ${S(1.3)}/>` +
      `<path d="M-8,-26 L-6,-35 H10 L12,-26Z" fill="#d4a843" ${S(1.7)}/><path d="M-6,-35 H10" stroke="#a8823a" stroke-width="2"/><path d="M4,-35 V-44 H11 V-41" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/><path d="M4,-35 V-44 H11 V-41" fill="none" stroke="#8d98a2" stroke-width="1.6" stroke-linejoin="round"/>` +
      `<path d="M-30,-10 C-30,-24 -16,-26 0,-26 C16,-26 30,-24 30,-10 C30,2 16,4 0,4 C-16,4 -30,2 -30,-10Z" fill="#d4a843" ${S(1.8)}/><path d="M-28,-4 C-18,2 18,2 29,-6 C28,0 16,4 0,4 C-16,4 -26,1 -28,-4Z" fill="#3a2a1a" opacity=".14"/>` +
      `<path d="M-26,-20 C-20,-24 -12,-25 -4,-25" fill="none" stroke="#f0d690" stroke-width="2" stroke-linecap="round"/>` +
      [-14, 0, 14].map((wx) => `<circle cx="${wx}" cy="-12" r="4.6" fill="#a8823a" ${S(1.5)}/><circle cx="${wx}" cy="-12" r="2.9" fill="#9fb7cc" ${S(1)}/><path d="M${wx - 1.6},-13.4 l1.4,-1" stroke="#e8f2ee" stroke-width="1" stroke-linecap="round"/>`).join("") +
      [-24, -20, 20, 24].map((rx) => `<circle cx="${rx}" cy="-14" r=".8" fill="#a8823a"/>`).join("") + `<path d="M22,-21 L26,-18" stroke="#a8823a" stroke-width="1"/>`);
    // sailboat
    return g(`<path d="M-1,-16 V-58" ${S(1.6)}/><path d="M2,-56 C16,-46 22,-32 24,-20 H2Z" fill="#f5ecd6" ${S(1.7)}/><path d="M-4,-50 C-14,-40 -18,-30 -20,-20 H-4Z" fill="#c98478" ${S(1.7)}/>` +
      `<path d="M-1,-58 L10,-55 L-1,-52Z" fill="#e0bc63" ${S(1.6)}/><path d="M-30,-16 H32 C30,-4 22,2 12,2 H-20 C-26,0 -30,-6 -30,-16Z" fill="#4f6688" ${S(1.8)}/><path d="M-29,-10 H31" stroke="#f5ecd6" stroke-width="3"/>`);
  }
  // three of a kind of shell on a shelf at y, middle x
  function shells(id, x, y, k = 1) {
    const g = (s) => `<g transform="translate(${x} ${y}) scale(${k})">${s}</g>`;
    const at = [[-34, 0, .9], [0, 0, 1.15], [34, 0, .85]];
    const one = (cx, s) => {
      // refined (2026-12-27): a conch with a knobbed spire, growth bands, the shade side and its flared pink lip
      if (id === "conch") return `<g transform="translate(${cx} 0) scale(${s})"><path d="M-17,0 C-19,-10 -12,-18 -3,-19.6 C3,-21 9,-19.6 12,-17 L19,-21 L17.6,-12.6 C19,-8.4 18,-2.8 15,0Z" fill="#e8c0ae" ${S(1.6)}/>` +
        `<path d="M12.6,-16.4 L17.6,-18.6 L16.8,-13.2Z" fill="#e8c0ae" ${S(1.1)}/><path d="M13,-14.6 L16.6,-16 M11,-8.4 C13,-7 15,-5.6 18,-5.6" fill="none" stroke="#c98a7a" stroke-width="1.1" stroke-linecap="round"/>` +
        [[-7.4, -18.6], [-.4, -20.2], [6.4, -19.8]].map(([kx, ky]) => `<path d="M${kx - 1.5},${ky + .6} L${kx},${ky - 1.8} L${kx + 1.5},${ky + .6}Z" fill="#e8c0ae" ${S(1)}/>`).join("") +
        `<path d="M-4,-14 C2,-15.4 8,-14 12,-11.2 M-6,-7 C1,-8.4 8,-7 14,-4.2" fill="none" stroke="#d4a494" stroke-width="1.1" stroke-linecap="round"/><path d="M6,-1.4 C11,-2.8 14,-5.6 15,-9.8 L18,-5.6 C18,-2.8 17,0 15,0Z" fill="#3a2a1a" opacity=".12"/>` +
        `<path d="M-17,0 C-19,-5 -16,-10 -10,-11 C-4,-7 0,-3 2,0Z" fill="#dc9a92" ${S(1.4)}/><path d="M-14,-2.4 C-14,-5 -12,-7.4 -9.6,-8" fill="none" stroke="#f2cfc6" stroke-width="1.3" stroke-linecap="round"/></g>`;
      // refined: sand dollars stood up on the shelf: a round test with a raised rim, the five-petal flower, a tiny
      // pore ring and speckles
      if (id === "dollar") return `<g transform="translate(${cx} 0) scale(${s})"><circle cx="0" cy="-11" r="11" fill="#e6d8b8" ${S(1.6)}/><circle cx="0" cy="-11" r="8.6" fill="none" stroke="#d2c29c" stroke-width="1.4"/>` +
        [0, 72, 144, 216, 288].map((an) => `<ellipse cx="0" cy="-15.4" rx="1.5" ry="3.4" fill="#c4ae84" transform="rotate(${an} 0 -11)"/>`).join("") + `<circle cx="0" cy="-11" r="1.2" fill="#b39c70"/>` +
        [[-6, -5], [6, -6], [-7.6, -13], [7, -15], [0, -3.6]].map(([dx, dy]) => `<circle cx="${dx}" cy="${dy}" r=".7" fill="#c4ae84"/>`).join("") + `<path d="M5,-18.4 A9,9 0 0 1 9,-12" fill="none" stroke="#3a2a1a" stroke-width="2" opacity=".1" stroke-linecap="round"/></g>`;
      // refined: sea glass: frosted chips with worn flat facets, a lighter top facet and a glint, each its own shape
      if (id === "glass") { const j = cx < 0 ? 0 : cx > 0 ? 2 : 1, g = ["#a3b58e", "#9fb7cc", "#b9c9a6"][j], lt = ["#c3d1b2", "#c3d4e2", "#d6e0c8"][j];
        const sh = [["M-12,0 L-13,-6 L-6,-12 L5,-11 L12,-5 L11,0Z", "M-13,-6 L-6,-12 L5,-11 L1,-7 L-7,-6Z"], ["M-13,0 L-11,-8 L-2,-13 L9,-10 L13,-3 L10,0Z", "M-11,-8 L-2,-13 L9,-10 L3,-7 L-6,-6Z"], ["M-11,0 L-12,-5 L-4,-11 L8,-9 L12,-2 L9,0Z", "M-12,-5 L-4,-11 L8,-9 L2,-6Z"]][j];
        return `<g transform="translate(${cx} 0) scale(${s})"><path d="${sh[0]}" fill="${g}" ${S(1.5)}/><path d="${sh[1]}" fill="${lt}"/><path d="M6,-1 L11,-4 L12,-1Z" fill="#3a2a1a" opacity=".12"/><path d="M-5,-9 L-2,-10.4" stroke="#f5f8f2" stroke-width="1.6" stroke-linecap="round"/></g>`; }
      // refined: moon-snail shells: a whorl winding in to its tip, growth lines, a shade side and the shell's lip
      if (id === "snail") return `<g transform="translate(${cx} 0) scale(${s})"><path d="M-14,0 C-16,-12 -6,-20 2,-18 C12,-16 16,-6 12,0Z" fill="#c4ccd0" ${S(1.7)}/><path d="M6,-17 C13,-14 16,-6 12,0 H6 C10,-6 10,-12 6,-17Z" fill="#3a2a1a" opacity=".12"/>` +
        `<path d="M2,-6 C-2,-6 -4,-10 -1,-12 C3,-14 7,-10 5,-6 C3,-2 -6,-2 -8,-8 C-10,-14 -4,-18 2,-17" fill="none" stroke="#7c8791" stroke-width="1.8" stroke-linecap="round"/>` +
        `<path d="M-12,-6 C-10,-5 -9,-3 -9,-1 M10,-10 C8,-9 7,-7 7,-5" fill="none" stroke="#a3acb4" stroke-width="1.1" stroke-linecap="round"/><path d="M-11,-1 C-6,-3 4,-3 10,-1" fill="none" stroke="#e8ecee" stroke-width="1.6" stroke-linecap="round"/><path d="M-8,-13 C-5,-16 -2,-17 1,-17" fill="none" stroke="#e8ecee" stroke-width="1.6" stroke-linecap="round"/></g>`;
      // refined: beach pebbles, each its own shape (the house pebble), one with a quartz band, one speckled
      if (id === "pebble") { const j = (cx > 0) + (cx > 20), c = ["#b3a690", "#8d98a2", "#cfc2aa"][j];
        return `<g transform="translate(${cx} 0) scale(${s})">${pebbleR(0, -7, 14, c, 11 + j * 7)}` +
          (j === 1 ? `<path d="M-12,-4 C-6,-8 4,-9 12,-6" fill="none" stroke="#e6dcc4" stroke-width="2" stroke-linecap="round"/>` : [[-6, -5], [-2, -9], [3, -4], [7, -8], [-8, -9], [9, -5]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".8" fill="#7a6a58" opacity=".6"/>`).join("")) + `</g>`; }
      return `<g transform="translate(${cx} 0) scale(${s})">${scallop(0, -9, 1.6, "#e2b39a", "#c98a6a")}<path d="M0,-1 L-11,-12 C-11,-21 11,-21 11,-12Z" fill="none" ${S(1.7)}/><path d="M-4,0 H4 L2,-3 H-2Z" fill="#e2b39a" ${S(1.6)}/></g>`;
    };
    return g(at.map(([cx, , s]) => one(cx, s)).join(""));
  }
  // the lantern hanging from y0 to its bottom near y0 + 66, middle x
  // (picky run2: "one template with a leaf flame in five colours") the house hanging candle lantern (props:lantern v2:
  // ring, pyramid roof, glazed panes with a lit candle, base tray and drop), its brass painted in the pick's colour
  const mixHex = (a, b, t) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, "0")).join("");
  function lantern(o, x, y0, k = 1) {
    let l = window.HOUSE_PROPS.svg("lantern", { y: 62, size: 56, variant: 2 });
    if (o.id !== "brass") l = l.replace(/#c9a050/g, o.c).replace(/#a8823a/g, o.d).replace(/#e0bd72/g, mixHex(o.c, "#fff3d6", .35));
    return `<g transform="translate(${x} ${y0}) scale(${k})"><path d="M0,0 V7" ${S(1.8)}/>${l}</g>`;
  }

  // the little boathouse for the top bar
  const MARK = `<svg viewBox="0 0 60 46" width="56" height="43" aria-hidden="true"><path d="M2,38 C10,34 16,42 24,38 C32,34 38,42 46,38 C52,35 56,38 58,38" fill="none" stroke="#4f6688" stroke-width="3" stroke-linecap="round"/>` +
    `<path d="M8,20 L30,6 L52,20Z" fill="#4f6688" ${S(1.7)}/><rect x="12" y="19" width="36" height="17" rx="2" fill="#f5ecd6" ${S(1.7)}/><circle cx="30" cy="27" r="5" fill="#9fb7cc" ${S(1.8)}/><circle cx="30" cy="27" r="7" fill="none" stroke="#c9a050" stroke-width="2"/></svg>`;

  function draw(api) {
    const bt = api.pick("boat"), sh = api.pick("shells"), fi = api.pick("tank"), bl = api.pick("blanket"), fr = api.pick("friend"), la = api.pick("lantern");
    const orn = api.pick("ornament"), ga = api.pick("garland"), hg = api.pick("hanging"), rg = api.pick("rug"), st = api.pick("seat"), wl = api.pick("wall"), fl = api.pick("floor");
    const pB = api.uid("blank"), cw = api.uid("port"), ct = api.uid("tank"), anim = api.reduced ? "" : "rm-anim ";
    let s = `<defs>${pattern(pB, bl)}<clipPath id="${cw}"><circle cx="98" cy="150" r="60"/></clipPath><clipPath id="${ct}"><rect x="228" y="158" width="140" height="90" rx="4"/></clipPath>` +
      `<style>.rm-anim.rm-bob{animation:rm-hbob 3.4s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}` +
      `.rm-anim.rm-swing{animation:rm-hswing 4.4s ease-in-out infinite;transform-origin:36px 18px}` +
      `.rm-anim.rm-swim{animation:rm-hswim 7s ease-in-out infinite}.rm-anim.rm-ducky{animation:rm-hbob 2.6s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}` +
      `.rm-anim.rm-bub{animation:rm-hbub 3s linear infinite}.rm-anim.rm-bub.b{animation-delay:-1s}.rm-anim.rm-bub.c{animation-delay:-2s}` +
      `.rm-anim.rm-peek{animation:rm-hpeek 5.5s ease-in-out infinite}.rm-anim.rm-gull{animation:rm-hgull 14s linear infinite}` +
      `@keyframes rm-hbob{0%,100%{transform:translateY(0) rotate(-2deg)}50%{transform:translateY(-3px) rotate(2deg)}}@keyframes rm-hswing{0%,100%{transform:rotate(-3deg)}50%{transform:rotate(3deg)}}` +
      `@keyframes rm-hswim{0%,100%{transform:translate(-14px,0)}25%{transform:translate(0,-5px)}50%{transform:translate(14px,0)}75%{transform:translate(0,4px)}}` +
      `@keyframes rm-hbub{0%{transform:translateY(0);opacity:0}15%{opacity:1}90%{opacity:1}100%{transform:translateY(-64px);opacity:0}}` +
      `@keyframes rm-hpeek{0%,40%,100%{transform:translateY(10px)}50%,85%{transform:translateY(0)}}@keyframes rm-hgull{from{transform:translateX(-140px)}to{transform:translateX(140px)}}</style></defs>`;

    let PORT = "", TANK = "", BLANKET = "", TUB = "", BUCKET = "";
    // the porthole: brass ring with bolts, the harbour outside, the boat bobbing, Wobble Rock's stone head, a gull
    PORT += `<circle cx="98" cy="150" r="74" fill="#c9a050" ${S(1.7)}/><circle cx="98" cy="150" r="64" fill="#a8823a" ${S(1.7)}/>`;
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + Math.PI / 8; PORT += `<circle cx="${f1(98 + 69 * Math.cos(a))}" cy="${f1(150 + 69 * Math.sin(a))}" r="3" fill="#f5ecd6" ${S(1.6)}/>`; }
    PORT += `<g clip-path="url(#${cw})"><rect x="30" y="80" width="140" height="140" fill="#cfe3e6"/>` +
      `<path d="M30,80 H170 V122 C130,118 70,118 30,122Z" fill="#bcd6da"/>` +
      `<path d="M40,112 c0,-8 10,-10 14,-5 c3,-8 16,-6 16,2 c6,0 7,8 1,8 h-28 c-6,0 -7,-5 -3,-5z" fill="#f5ecd6" ${S(1.6)}/><path d="M39,113.4 h30 c2,0 2.6,1.8 1.4,2.6 h-28 c-2.6,0 -4,-1.2 -3.4,-2.6z" fill="#dccfb4"/>` +
      // the far headland: a grassy top over a cliff face, a white cottage and two trees standing on it
      `<path d="M30,168 V156 C46,152 60,151 76,154 C96,157 116,153 134,155 C150,157 162,154 170,156 V168Z" fill="#a89a84" stroke="${INK}" stroke-width="1.1"/><path d="M30,157 C46,153 60,152 76,155 C96,158 116,154 134,156 C150,158 162,155 170,157 V160 C150,161 120,158 96,161 C70,158 50,158 30,161Z" fill="#7fa865"/>` +
      `<path d="M40,165 l4,-2.6 M62,166 l4,-3 M128,165 l4,-2.6 M150,166 l4,-2.6" stroke="#8a7c66" stroke-width="1" stroke-linecap="round"/>` +
      viewHouse(47, 155.6, 9, "#efe4cc", "#b85a4a", .8) + viewTree(39, 156.4, 13, 2, TREE_T, "#6a4630", .8) + viewTree(154, 157, 13, 5, TREE_T, "#6a4630", .8) + viewTree(113, 157, 10, 8, TREE_T, "#6a4630", .7) +
      `<g class="${anim}rm-gull"><path d="M110,110 q5,-6 10,0 q5,-6 10,0" fill="none" ${S(1.7)}/></g>` +
      `<path d="M30,168 H170 V220 H30Z" fill="#7aa8b8"/><path d="M30,180 C70,177 120,182 170,179 V220 H30Z" fill="#6f9fb0"/><path d="M30,198 C70,194 120,200 170,196 V220 H30Z" fill="#62909f"/><path d="M30,168 H170" ${S(1.7)}/>` +
      `<path d="M96,173 c3,-1.6 6,-1.6 9,0 M140,175 c3,-1.6 6,-1.6 9,0 M44,188 c6,-4 12,-4 18,0 M120,190 c5,-3 10,-3 15,0 M56,206 c6,-4 12,-4 18,0 M104,210 c6,-4 12,-4 18,0" fill="none" stroke="#cfe3e6" stroke-width="2.2" stroke-linecap="round"/>` +
      // Wobble Rock: a stone head in the water, stones stacked on it
      `<g transform="translate(-16 4)"><path d="M126,172 L130,165 L138,163 L144,166 L152,162 L160,165 L166,171 Z" fill="#8a7c66" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/><path d="M138,163 L142,170 M152,162 L150,170" stroke="#6e6250" stroke-width="1"/>` +
      `<path d="M122,173 c5,-2.4 10,-2.4 15,0 c5,-2.4 10,-2.4 15,0 c5,-2.4 10,-2.4 15,0" fill="none" stroke="#f5ecd6" stroke-width="2" stroke-linecap="round"/>` +
      `<path d="M134,166 V146 C134,134 160,134 160,146 V166Z" fill="#a89a84" ${S(1.7)}/><path d="M152,140 C158,142 160,146 160,150 V166 H152Z" fill="#3a2a1a" opacity=".14"/><circle cx="142" cy="152" r="2.2" fill="${INK}"/><circle cx="153" cy="152" r="2.2" fill="${INK}"/><path d="M143,160 H152" ${S(1.6)}/>` +
      `<path d="M136,134 C136,129 141,128 147,128 C154,128 158,129 158,133 C158,137 152,138 147,138 C141,138 136,137 136,134Z" fill="#bdb09a" ${S(1.5)}/><path d="M140,125 C140,121 144,120 148,120.4 C153,120.6 155,122 155,125 C155,128 151,128.6 147.6,128.6 C143,128.6 140,128 140,125Z" fill="#b3a690" ${S(1.5)}/><path d="M142,117 C142,114 145,113 147,113 C150,113 151,114.6 151,117 C151,119.4 148,120.2 146.4,120.2 C143.6,120.2 142,119.4 142,117Z" fill="#cfc2aa" ${S(1.5)}/>` +
      `<path d="M139,132 H155 M143,124 H153" stroke="#9a8e78" stroke-width="1" stroke-linecap="round" opacity=".8"/></g>` +
      `<g data-slot="boat" data-hop="boat"><g class="${anim}rm-bob">${boat(bt.id, 76, 174, .95)}</g></g></g>` +
      `<circle cx="98" cy="150" r="60" fill="none" ${S(1.6)}/>`;

    // the fish tank on its cabinet, a proper home: the water deepening in three bands, coloured gravel, kelp and a round
    // leafy plant, a pink coral, the ornament you picked with bubbles rising from it, and the friend you picked swimming about
    const fu = fishUrl(fi.art);
    TANK += `<rect x="220" y="150" width="156" height="106" rx="8" fill="#e8f2ee" ${S(1.7)}/><g clip-path="url(#${ct})">` +
      `<rect x="228" y="158" width="140" height="90" fill="#a9cfd2"/><path d="M228,188 C260,182 300,194 368,186 V248 H228Z" fill="#9cc5ca"/><path d="M228,216 C262,212 310,222 368,214 V248 H228Z" fill="#8fb8be"/>` +
      `<path d="M236,240 C232,222 242,210 236,190 C233,180 239,172 242,164 C245,172 241,180 244,190 C250,210 240,222 244,240Z" fill="#5d8a50" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/><path d="M240,238 C238,222 244,206 240,180" fill="none" stroke="#7d9a5a" stroke-width="1"/><path d="M245,240 C249,226 241,212 247,198 C251,206 249,214 253,222 C255,230 251,236 253,240Z" fill="#5d8a50" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/>` +
      `<path d="M350,240 V206" ${S(1.8)}/>` + [[343, 228, -30], [357, 220, 30], [343, 212, -30], [357, 206, 30]].map(([x, y, r], i) => leafR(350, y, r < 0 ? 208 : -28, .95, i % 2 ? "#7d8f55" : "#687a44")).join("") +
      (() => { const arms = [[0, 0, 0, -7, 3.2], [0, -4, -5, -11, 2.6], [-5, -11, -7, -16, 2], [-5, -11, -2, -17, 1.8], [0, -6, 5, -13, 2.6], [5, -13, 3, -19, 2], [5, -13, 9, -17, 1.8], [0, -7, 1, -15, 2]];
        const ln = (w, c) => arms.map(([x0, y0, x1, y1, ww]) => `<path d="M${330 + x0},${240 + y0} L${330 + x1},${240 + y1}" fill="none" stroke="${c}" stroke-width="${f1(ww + w)}" stroke-linecap="round"/>`).join("");
        return ln(2.6, INK) + ln(0, "#c98478"); })() +
      `<path d="M228,238 C260,233 320,236 368,233 V248 H228Z" fill="#e0cfa8" ${S(1.6)}/>` +
      [[236, 243, "#c98478"], [247, 245, "#7d97b5"], [258, 242, "#e0bc63"], [270, 245, "#a3b58e"], [282, 243, "#f5ecd6"], [294, 245, "#c98478"], [306, 242, "#7d97b5"], [318, 245, "#e0bc63"], [330, 243, "#a3b58e"], [342, 245, "#f5ecd6"], [354, 242, "#c98478"], [364, 245, "#7d97b5"]]
        .map(([x, y, c], i) => pebbleR(x, y, 5.6, ["#b88070", "#6f8aa4", "#c9a457", "#8a9c76", "#e6dcc4"][i % 5], i + 3, i % 3 === 1 ? "#e0cfa8" : "")).join("") +
      `<g data-slot="ornament" data-hop="ornament"><g transform="translate(268 241)">${ornament(orn.id)}</g></g>` +
      [["", 268, 208, 2.6], ["b", 271, 197, 2.1], ["c", 267, 187, 1.7]].map(([k, x, y, r]) => `<circle class="${anim}rm-bub ${k}" cx="${x}" cy="${y}" r="${r}" fill="#f5ecd6" fill-opacity=".8" stroke="${INK}" stroke-width="1"/>`).join("") +
      `<g data-slot="tank" data-hop="tank"><g class="${anim}rm-swim">${fu ? `<image href="${fu}" x="282" y="164" width="60" height="60"/>` : ""}</g></g></g>` +
      `<path d="M234,166 L248,162" stroke="#f5ecd6" stroke-width="3" stroke-linecap="round"/><rect x="216" y="144" width="164" height="10" rx="4" fill="#74482d" ${S(1.6)}/><path d="M220,147.6 H376" stroke="#8a5a3a" stroke-width="2" stroke-linecap="round"/><rect x="286" y="140" width="24" height="5" rx="2.5" fill="#c9a050" ${S(1.1)}/>`;


    BLANKET += `<g data-slot="blanket" data-hop="blanket"><path d="M292,366 C310,360 350,360 372,364 C376,380 376,410 372,428 C362,432 354,424 344,430 C334,436 326,426 316,430 C306,434 298,426 294,428 C290,410 290,382 292,366Z" fill="url(#${pB})" ${S(1.6)}/>` +
      `<path d="M294,414 C298,416 304,416 308,414 C316,418 326,412 336,416 C346,420 356,412 366,414 C369,414 371,413 373,412" fill="none" stroke="${bl.fold}" stroke-width="4" opacity=".9"/>` +
      `<path d="M296,421 C300,423 306,423 312,420 C320,424 330,418 340,422 C350,426 360,418 371,420" fill="none" stroke="${bl.fold}" stroke-width="1.6" stroke-dasharray="3 2.4"/>` +
      [298, 306, 314, 322, 330, 338, 346, 354, 362, 369].map((fx, i) => `<path d="M${fx},${428 + (i % 3)} l${i % 2 ? 1 : -1},7" stroke="${bl.fold}" stroke-width="2" stroke-linecap="round"/><path d="M${fx},${428 + (i % 3)} l${i % 2 ? 1 : -1},7" stroke="#3a2a1a" stroke-width="2" stroke-linecap="round" opacity=".15"/>`).join("") +
      `<path d="M292,366 C310,360 350,360 372,364 L373,376 C350,372 312,372 291,378Z" fill="${bl.fold}" ${S(1.7)}/><path d="M296,370 C318,366 348,366 370,368" fill="none" stroke="#3a2a1a" stroke-width="1.2" opacity=".18"/></g>`;
    // Ducks Ahoy!: the cream enamel washtub with its handles; the rubber duck floats IN the water, the waterline across him
    const tx = 330, ty = 502, WTR = "#8fb4bc", dk = 7;
    TUB += `<path d="M${tx - 44},${ty - 20} c-8,0 -8,10 -1,10 M${tx + 44},${ty - 20} c8,0 8,10 1,10" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><path d="M${tx - 44},${ty - 20} c-8,0 -8,10 -1,10 M${tx + 44},${ty - 20} c8,0 8,10 1,10" fill="none" stroke="#c9b994" stroke-width="1.8" stroke-linecap="round"/>` +
      `<path d="M${tx - 44},${ty - 26} H${tx + 44} L${tx + 36},${ty + 10} C${tx + 20},${ty + 16} ${tx - 20},${ty + 16} ${tx - 36},${ty + 10}Z" fill="#efe4cc" ${S(1.9)}/>` +
      `<path d="M${tx + 22},${ty - 24} H${tx + 42} L${tx + 35},${ty + 9} C${tx + 30},${ty + 12} ${tx + 24},${ty + 13} ${tx + 18},${ty + 14}Z" fill="#3a2a1a" opacity=".1"/>` +
      `<path d="M${tx - 41},${ty - 12} C${tx - 20},${ty - 8} ${tx + 20},${ty - 8} ${tx + 41},${ty - 12}" fill="none" stroke="#4f6688" stroke-width="2.6"/>` +
      `<path d="M${tx - 31},${ty - 18} l3.4,-1.2 l1.2,2.6 l-3,1Z" fill="#7c8791" opacity=".5"/>` +
      `<ellipse cx="${tx}" cy="${ty - 26}" rx="44" ry="7" fill="#d6c8a6" ${S(1.9)}/><ellipse cx="${tx}" cy="${ty - 25}" rx="40" ry="5.2" fill="${WTR}"/>` +
      `<g class="${anim}rm-ducky"><path d="M${tx - 14},${ty - 26 + dk} C${tx - 18},${ty - 34 + dk} ${tx - 12},${ty - 40 + dk} ${tx - 4},${ty - 36 + dk} C${tx},${ty - 42 + dk} ${tx + 10},${ty - 40 + dk} ${tx + 12},${ty - 32 + dk} C${tx + 16},${ty - 30 + dk} ${tx + 16},${ty - 26 + dk} ${tx + 14},${ty - 26 + dk}Z" fill="#e8bd52" ${S(1.8)}/>` +
      `<path d="M${tx - 9},${ty - 31 + dk} C${tx - 4},${ty - 28 + dk} ${tx + 2},${ty - 29 + dk} ${tx + 5},${ty - 33 + dk}" fill="none" stroke="#c99a38" stroke-width="1.6" stroke-linecap="round"/>` +
      `<circle cx="${tx + 6}" cy="${ty - 44 + dk}" r="8" fill="#e8bd52" ${S(1.8)}/><path d="M${tx + 13},${ty - 45 + dk} C${tx + 19},${ty - 46 + dk} ${tx + 20},${ty - 41 + dk} ${tx + 14},${ty - 40 + dk}Z" fill="#d8843e" ${S(1.4)}/>` +
      `<circle cx="${tx + 8}" cy="${ty - 46 + dk}" r="1.6" fill="${INK}"/><ellipse cx="${tx + 4}" cy="${ty - 41 + dk}" rx="2.2" ry="1.4" fill="#d89a8f"/></g>` +
      `<path d="M${tx - 40},${ty - 25} A40,5.2 0 0 0 ${tx + 40},${ty - 25}Z" fill="${WTR}"/>` +
      `<path d="M${tx - 17},${ty - 24.6} C${tx - 6},${ty - 23} ${tx + 8},${ty - 23} ${tx + 18},${ty - 24.6}" fill="none" stroke="#b9d6d3" stroke-width="1.5" stroke-linecap="round"/>` +
      `<path d="M${tx - 30},${ty - 23.5} q4,-1.6 8,0 M${tx + 22},${ty - 23} q4,-1.6 8,0" fill="none" stroke="#b9d6d3" stroke-width="1.3" stroke-linecap="round"/>` +
      `<path d="M${tx - 44},${ty - 26} A44,7 0 0 0 ${tx + 44},${ty - 26}" fill="none" ${S(1.9)}/>`;

    // Little Lagoons: a sand bucket and spade, a starfish peeking over the rim now and then
    const bx = 352, by = 598, bk = api.uid("bucket");
    BUCKET += `<defs><clipPath id="${bk}"><rect x="${bx - 30}" y="${by - 80}" width="60" height="48"/></clipPath></defs>` +
      `<g clip-path="url(#${bk})"><g class="${anim}rm-peek"><g transform="translate(${bx} ${by - 52})">${star(0, 0, 15, "#d98a6a", 2.2)}<circle cx="-4" cy="-1.5" r="1.8" fill="${INK}"/><circle cx="4" cy="-1.5" r="1.8" fill="${INK}"/><path d="M-2.6,2 Q0,4.4 2.6,2" fill="none" stroke="${INK}" stroke-width="1.3" stroke-linecap="round"/><ellipse cx="-7" cy="1.6" rx="2" ry="1.2" fill="#e8746a" opacity=".45"/><ellipse cx="7" cy="1.6" rx="2" ry="1.2" fill="#e8746a" opacity=".45"/></g></g></g>` +
      `<path d="M${bx - 26},${by - 34} C${bx - 34},${by - 66} ${bx + 34},${by - 66} ${bx + 26},${by - 34}" fill="none" stroke="${INK}" stroke-width="3.4"/><path d="M${bx - 26},${by - 34} C${bx - 34},${by - 66} ${bx + 34},${by - 66} ${bx + 26},${by - 34}" fill="none" stroke="#8d98a2" stroke-width="1.6"/>` +
      `<path d="M${bx - 26},${by - 34} H${bx + 26} L${bx + 20},${by} H${bx - 20}Z" fill="#c8644e" ${S(1.6)}/>` +
      `<path d="M${bx + 10},${by - 33} H${bx + 25} L${bx + 19.4},${by - 1} H${bx + 7}Z" fill="#3a2a1a" opacity=".14"/>` +
      [-14, -5, 4, 13].map((dx) => `<path d="M${bx + dx},${by - 24} L${bx + dx * .86},${by - 3}" stroke="#a8523e" stroke-width="1.4" stroke-linecap="round"/>`).join("") +
      `<path d="M${bx - 24.6},${by - 24} H${bx + 24.6} L${bx + 23.8},${by - 19} H${bx - 23.8}Z" fill="#e0bc63" stroke="${INK}" stroke-width="1"/>` +
      [-16, -6, 4, 14].map((dx) => `<path d="M${bx + dx},${by - 19} V${by - 24} h3 V${by - 19}" fill="none" stroke="#b8902f" stroke-width="1"/>`).join("") +
      `<rect x="${bx - 28}" y="${by - 38}" width="56" height="6" rx="3" fill="#d8735a" ${S(1.5)}/><circle cx="${bx - 25}" cy="${by - 30}" r="2.4" fill="#8d98a2" ${S(1)}/><circle cx="${bx + 25}" cy="${by - 30}" r="2.4" fill="#8d98a2" ${S(1)}/>` +
      `<path d="M${bx + 30},${by - 2} L${bx + 46},${by - 46}" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M${bx + 30},${by - 2} L${bx + 46},${by - 46}" stroke="#e0bc63" stroke-width="2.6" stroke-linecap="round"/><path d="M${bx + 26},${by + 2} h9" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M${bx + 26},${by + 2} h9" stroke="#e0bc63" stroke-width="2.4" stroke-linecap="round"/>` +
      `<path d="M${bx + 44},${by - 46} C${bx + 38},${by - 54} ${bx + 40},${by - 66} ${bx + 50},${by - 70} C${bx + 60},${by - 66} ${bx + 60},${by - 54} ${bx + 52},${by - 44}Z" fill="#7d97b5" ${S(1.6)}/><path d="M${bx + 48},${by - 48} L${bx + 50},${by - 64}" stroke="#66809e" stroke-width="1.6" stroke-linecap="round"/>`;
    // ---------- the refined boathouse: a deep room, a porthole bay with the window seat, a chart table in front ----------
    const WOODR = { c: "#8a5a3a", d: "#74482d", l: "#9e6c48" };
    // the wall and the floor (tap them to change them), the skirting, the beam with nets and floats
    s += `<g data-slot="wall">${wallR(wl, api.uid("hw"), 0, 0, W, FLOOR)}</g>`;
    s += `<g data-slot="floor">${floorR(fl, 0, FLOOR, W, H - FLOOR)}</g><rect x="-2" y="${FLOOR - 9}" width="${W + 4}" height="10" fill="${C.wood}" ${S(1.6)}/><path d="M0,${FLOOR - 7} H${W}" stroke="${C.woodLight}" stroke-width="1.6"/>`;
    // the bay: a deep arched alcove in the wall, its back dimmer, the left reveal lit, the right one in shade
    const BX0 = 70, BX1 = 270, BTOP = 52;
    const bay = `M${BX0},${FLOOR} V130 C${BX0},84 ${BX0 + 40},${BTOP} 170,${BTOP} C${BX1 - 40},${BTOP} ${BX1},84 ${BX1},130 V${FLOOR}Z`;
    s += `<path d="${bay}" fill="#3a2a1a" opacity=".16"/>` +
      `<path d="M${BX0},130 C${BX0},84 ${BX0 + 40},${BTOP} 170,${BTOP} L170,${BTOP + 10} C${BX0 + 46},${BTOP + 10} ${BX0 + 12},90 ${BX0 + 12},136 V${FLOOR - 8} L${BX0},${FLOOR}Z" fill="#fff3d6" opacity=".18"/>` +
      `<path d="M${BX1},130 C${BX1},84 ${BX1 - 40},${BTOP} 170,${BTOP} L170,${BTOP + 10} C${BX1 - 46},${BTOP + 10} ${BX1 - 12},90 ${BX1 - 12},136 V${FLOOR - 8} L${BX1},${FLOOR}Z" fill="#3a2a1a" opacity=".14"/>` +
      `<path d="${bay}" fill="none" stroke="${INK}" stroke-width="7.4"/><path d="${bay}" fill="none" stroke="${WOODR.c}" stroke-width="4"/>`;
    s += dimSide(FLOOR, 84, 64);
    // the porthole in the bay: the harbour outside, the boat bobbing, Wobble Rock's stone head, a gull
    s += `<g transform="translate(72 4)">${PORT}</g>`;
    // the deep sill under the porthole: the shells you picked
    s += `<path d="M${BX0 + 14},242 H${BX1 - 14} L${BX1 - 8},250 H${BX0 + 8}Z" fill="${WOODR.l}" ${S(1.6)}/><rect x="${BX0 + 8}" y="250" width="${BX1 - BX0 - 16}" height="7" fill="${WOODR.c}" ${S(1.6)}/>` + dimP(`M${BX0 + 10},257 H${BX1 - 10} L${BX1 - 14},263 H${BX0 + 14}Z`, .14);
    s += `<g data-slot="shells" data-hop="shells">${shells(sh.id, 170, 243, .9)}</g>`;
    // the window seat in the bay (tap to change it), the friend on it and the blanket
    // the light from the porthole: from its sill down to the floor (never across the view outside), drawn behind the
    // seat so it never washes over the plush on it
    s += lightShaft({ x: 124, y: 258, w: 92, h: 4 }, { x: 196, y: 444, w: 120, h: 70, skew: -40 }, api.reduced);
    s += shadowE(170, 404, 104, 6);
    s += `<g transform="translate(-79 2.6) scale(.9)">` +
      `<g data-slot="seat" data-hop="seat">${seat(st, api)}</g>` +
      `<g data-slot="friend" data-hop="friend"><svg x="178" y="238" width="122" height="140" viewBox="-34 -50 268 306" overflow="visible">${api.plush(fr.id).replace(/^<svg[^>]*>|<\/svg>$/g, "")}</svg></g>` +
      `${BLANKET}</g>`;

    // the beam: nets and glass floats hanging from it, and the garland's rope across the room
    s += `<rect x="-4" y="-2" width="${W + 8}" height="20" fill="${WOODR.c}" ${S(2)}/><rect x="-2" y="12" width="${W + 4}" height="5" fill="${WOODR.d}"/><path d="M30,6 H120 M200,8 H300" stroke="${WOODR.d}" stroke-width="1.4" stroke-linecap="round"/>`;
    s += `<g data-slot="garland" data-hop="garland">${garland(ga.id)}</g>`;
    // a fishing net draped in the right corner, two glass floats caught in it
    { let net = ""; const top = (x) => 18 + (x - 312) * .08;
      for (let i = 0; i <= 6; i++) { const x = 312 + i * 13; net += `<path d="M${x},${f1(top(x))} C${x + 4},36 ${x - 3},50 ${x + 2 + i},${f1(60 - i * 2.6)}" fill="none" stroke="#c4a26e" stroke-width="1.3"/>`; }
      for (let j = 0; j < 3; j++) net += `<path d="M312,${28 + j * 12} C336,${33 + j * 12} 364,${28 + j * 10} 392,${24 + j * 9}" fill="none" stroke="#c4a26e" stroke-width="1.3"/>`;
      s += `<path d="M310,18 C326,50 354,64 392,46" fill="none" stroke="#a8834f" stroke-width="2.4"/>` + net +
        [[332, 44, 9, "#8fb4bc"], [368, 38, 8, "#a3b58e"]].map(([x, y, r, c]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${S(1.5)}/><path d="M${x - r * .5},${y - r * .4} q${r * .3},${-r * .4} ${r * .7},${-r * .4}" stroke="#e8f2ee" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M${x - r},${y} H${x + r} M${x},${y - r} V${y + r}" stroke="#c4a26e" stroke-width="1.2"/>`).join(""); }

    // the lantern, hanging from the beam on the left, swinging gently
    s += `<g data-slot="lantern" data-hop="lantern"><g class="${anim}rm-swing">${lantern(la, 36, 18, .9)}</g></g>`;
    // the weathered canvas life ring and the oars leaning in the corner
    s += `<g transform="translate(36 160)"><path d="M-18,-24 L0,-40 L18,-24" fill="none" stroke="#a8834f" stroke-width="1.6"/><circle cx="0" cy="-40" r="2.6" fill="#c9a050" ${S(1.2)}/><circle r="27" fill="#e6d8b8" ${S(1.8)}/><circle r="13" fill="${wl.b}" ${S(1.6)}/>` +
      [0, 90, 180, 270].map((a) => { const r1 = (a - 20) * Math.PI / 180, r2 = (a + 20) * Math.PI / 180; return `<path d="M${f1(13.8 * Math.cos(r1))},${f1(13.8 * Math.sin(r1))} L${f1(26.4 * Math.cos(r1))},${f1(26.4 * Math.sin(r1))} A26.4,26.4 0 0 1 ${f1(26.4 * Math.cos(r2))},${f1(26.4 * Math.sin(r2))} L${f1(13.8 * Math.cos(r2))},${f1(13.8 * Math.sin(r2))} A13.8,13.8 0 0 0 ${f1(13.8 * Math.cos(r1))},${f1(13.8 * Math.sin(r1))}Z" fill="#b85a4a"/>`; }).join("") +
      `<path d="M12,-12 C20,-4 21,8 14,18 C20,8 20,-2 12,-12Z" fill="#3a2a1a" opacity=".18"/><circle r="27" fill="none" ${S(1.8)}/><circle r="13" fill="none" ${S(1.6)}/>` +
      [45, 135, 225, 315].map((a) => { const r = a * Math.PI / 180; return `<path d="M${f1(20 * Math.cos(r) - 4)},${f1(20 * Math.sin(r))} q4,-4 8,0" stroke="#c4a26e" stroke-width="2.2" fill="none" stroke-linecap="round"/>`; }).join("") + `</g>`;
    s += `<g transform="rotate(8 22 400)"><rect x="19" y="210" width="6" height="170" rx="3" fill="${C.woodLight}" ${S(1.5)}/><path d="M16,372 C12,384 14,402 22,408 C30,402 32,384 28,372Z" fill="${C.woodLight}" ${S(1.5)}/></g>` +
      `<g transform="rotate(16 40 402)"><rect x="37" y="214" width="6" height="166" rx="3" fill="${C.wood}" ${S(1.5)}/><path d="M34,372 C30,384 32,402 40,408 C48,402 50,384 46,372Z" fill="${C.wood}" ${S(1.5)}/></g>`;

    // the carved mask (or whatever hangs on the wall) over the fish tank, a hanging basket beside it
    s += `<g data-slot="hanging" data-hop="hanging"><g transform="translate(342 114) scale(.72)">${hanging(hg.id)}</g></g>`;
    s += R.refined.hangingBasket({ x: 288, y: 66, len: 56, k: .72, top: 18 });

    // the fish tank on its walnut stand: the friend you picked, the ornament, plants and bubbles
    s += shadowE(330, 414, 62, 5);
    s += `<g transform="translate(118.8 61.7) scale(.72)">${TANK}</g>`;
    s += `<path d="M278,316 V404 M382,316 V404" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M278,316 V404 M382,316 V404" stroke="${WOODR.d}" stroke-width="2.8" stroke-linecap="round"/>` +
      `<rect x="272" y="246" width="116" height="10" rx="1" fill="${WOODR.l}" ${S(1.6)}/><rect x="274" y="256" width="112" height="64" fill="${WOODR.c}" ${S(1.8)}/>` +
      `<rect x="280" y="262" width="48" height="52" fill="${WOODR.d}" ${S(1.3)}/><rect x="332" y="262" width="48" height="52" fill="${WOODR.d}" ${S(1.3)}/><circle cx="324" cy="288" r="2.6" fill="#c9a050"/><circle cx="336" cy="288" r="2.6" fill="#c9a050"/>` +
      `<rect x="356" y="257" width="28" height="62" fill="#3a2a1a" opacity=".14"/>`;
    // the fern by the tank: the house prop (house/js/props.js) when it has loaded, else the room's own
    s += window.HOUSE_PROPS ? shadowE(262, 421, 18, 3.6, .18) + window.HOUSE_PROPS.svg("fern-pot", { x: 262, y: 420, size: 44 }) : fernR(262, 420, 1);

    // the rug in front of the seat, its middle (the Starfish Rug's starfish, the medallions) out past the desk's end
    s += `<g data-slot="rug" data-hop="rug">${rug(rg, 234, 470)}</g>`;
    // Ducks Ahoy!: the enamel washtub, the rubber duck bobbing in it
    s += shadowE(330, 506, 46, 6) + TUB;
    // a coil of rope, and Little Lagoons' bucket and spade
    s += shadowE(250, 584, 34, 5) + [0, 1, 2, 3].map((i) => `<ellipse cx="250" cy="${578 - i * 4}" rx="${32 - i * 7}" ry="${9 - i * 1.6}" fill="${i % 2 ? "#c4a26e" : "#b3925e"}" ${S(1.4)}/><ellipse cx="250" cy="${578 - i * 4 + 1}" rx="${f1(29 - i * 7)}" ry="${f1(7.6 - i * 1.6)}" fill="none" stroke="${i % 2 ? "#a8834f" : "#93764a"}" stroke-width="2.6" stroke-dasharray="1.6 2.6" transform="rotate(0)"/>`).join("") + `<path d="M246,562 C250,559 255,559 258,562" fill="none" stroke="#d8bf8e" stroke-width="1.6" stroke-linecap="round"/>` + `<path d="M276,578 C290,586 300,590 312,588" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M276,578 C290,586 300,590 312,588" fill="none" stroke="#c4a26e" stroke-width="2.6" stroke-linecap="round"/><path d="M280,580 l2,1.6 M287,583.4 l2,1.4 M294,586 l2,1 M301,587.6 l2,.6" stroke="#93764a" stroke-width="1.4" stroke-linecap="round"/><path d="M312,588 l5,-2 M312,588 l6,1 M312,588 l4,3" stroke="#c4a26e" stroke-width="1.2" stroke-linecap="round"/>`;
    s += shadowE(352, 600, 30, 5) + BUCKET;

    // the chart table in front, cropped by the frame: a map with a compass rose, the brass lamp, a little boat model
    const CT = 476;
    s += shadowE(100, 604, 96, 6, .2) + `<path d="M24,${CT + 12} V${H + 6} M180,${CT + 12} V${H + 6}" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M24,${CT + 12} V${H + 6} M180,${CT + 12} V${H + 6}" stroke="${WOODR.d}" stroke-width="3.6" stroke-linecap="round"/>` +
      `<path d="M4,${CT} L12,${CT - 10} H196 L204,${CT}Z" fill="${WOODR.l}" ${S(1.8)}/><rect x="2" y="${CT}" width="204" height="14" fill="${WOODR.c}" ${S(1.8)}/><rect x="70" y="${CT + 3}" width="60" height="8" rx="1" fill="${WOODR.d}" ${S(1.2)}/><circle cx="100" cy="${CT + 7}" r="2" fill="#c9a050"/>`;
    s += `<path d="M46,${CT - 2} L56,${CT - 12} H146 L140,${CT - 2}Z" fill="#dfe6dc" ${S(1.4)}/>` +
      `<path d="M70,${CT - 4} C66,${CT - 7} 72,${CT - 11} 80,${CT - 10} C88,${CT - 11} 96,${CT - 9} 94,${CT - 6} C92,${CT - 3} 76,${CT - 2} 70,${CT - 4}Z" fill="#d8c8a0" stroke="#8a7a62" stroke-width=".9"/>` +
      `<path d="M66,${CT - 3.4} C61,${CT - 7.6} 70,${CT - 12.6} 80,${CT - 11.6} C90,${CT - 12.6} 99,${CT - 9.6} 97,${CT - 5.4}" fill="none" stroke="#9fb8c4" stroke-width=".9"/><path d="M78,${CT - 7} l2,-1.6 l2,1.6" fill="none" stroke="#6e9a52" stroke-width="1"/>` +
      `<path d="M98,${CT - 5} C106,${CT - 9} 112,${CT - 6} 120,${CT - 9}" fill="none" stroke="#b85a4a" stroke-width="1.1" stroke-dasharray="2 2"/><path d="M119,${CT - 11} l3,3 M122,${CT - 11} l-3,3" stroke="#b85a4a" stroke-width="1.2" stroke-linecap="round"/>` +
      `<path d="M128,${CT - 11.5} L129.2,${CT - 7.8} L133,${CT - 7} L129.2,${CT - 6.2} L128,${CT - 2.5} L126.8,${CT - 6.2} L123,${CT - 7} L126.8,${CT - 7.8}Z" fill="#c9a050" stroke="#8a5a3a" stroke-width=".8"/>` +
      `<path d="M56,${CT - 12} C52,${CT - 16} 60,${CT - 19} 64,${CT - 15} H146 L146,${CT - 12}Z" fill="#cfd8cc" ${S(1.2)}/><path d="M58,${CT - 14} H144" stroke="#a9b6a6" stroke-width=".8"/>` +
      `<ellipse cx="54" cy="${CT - 4}" rx="5" ry="2" fill="#3a2a1a" opacity=".2"/><path d="M50,${CT - 4} V${CT - 9} C50,${CT - 12} 58,${CT - 12} 58,${CT - 9} V${CT - 4}Z" fill="#c9a050" ${S(1.2)}/><circle cx="54" cy="${CT - 12}" r="1.8" fill="#c9a050" ${S(1)}/>`;
    s += `<rect x="18" y="${CT - 14}" width="22" height="6" rx="2" fill="#c9a050" ${S(1.4)}/><path d="M29,${CT - 14} L36,${CT - 44} L24,${CT - 54}" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M29,${CT - 14} L36,${CT - 44} L24,${CT - 54}" fill="none" stroke="#c9a050" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<circle cx="36" cy="${CT - 44}" r="2.8" fill="#c9a050" ${S(1.2)}/><circle cx="24" cy="${CT - 54}" r="2.6" fill="#c9a050" ${S(1.2)}/>` +
      `<g transform="rotate(-14 24 ${CT - 54})"><path d="M14,${CT - 46} L18,${CT - 58} H32 L36,${CT - 46}Z" fill="#5d8a50" ${S(1.5)}/><path d="M18,${CT - 52} H33" stroke="#4f7a45" stroke-width="1.4"/><path d="M16,${CT - 46} C18,${CT - 42} 32,${CT - 42} 34,${CT - 46}" fill="#efe4cc" ${S(1.2)}/></g>`;
    s += `<g transform="translate(176 ${CT - 8})"><path d="M-20,-6 H20 L14,2 H-14Z" fill="#8a5a3a" ${S(1.4)}/><path d="M-20,-6 H20" stroke="#b85a4a" stroke-width="2"/><path d="M0,-6 V-40" stroke="${INK}" stroke-width="1.6"/>` +
      `<path d="M2,-38 C12,-30 14,-18 12,-9 H2Z" fill="#efe4cc" ${S(1.2)}/><path d="M-2,-34 C-10,-26 -12,-16 -10,-9 H-2Z" fill="#e6d8b8" ${S(1.2)}/><path d="M0,-40 l6,2 l-6,2" fill="#b85a4a"/><path d="M-6,2 V8 M6,2 V8 M-10,8 H10" stroke="${WOODR.d}" stroke-width="2"/></g>`;
    return s;
  }



  // ---------- the activity: feeding time at the fish tank ----------
  // The tank up close, with the friend you picked and your ornament. Pick a food (flakes, pellets or tiny shrimp) and
  // tap the water: a pinch sprinkles in at the surface and drifts down, each bit at its own pace (flakes flutter, pellets
  // sink to the gravel, shrimp wiggle). The fish swim over and nibble, a little bubble from each bite; every fish has a
  // favourite food and gives a happy wiggle and a heart for it. A shy fish hides behind the ornament and only peeks out,
  // then comes to visit, if you wait quietly. Tap a pebble and it rocks, letting out a few small bubbles. Nothing to keep
  // up with: feed as much or as little as you like.
  const FEED_ICON = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3,12 C6,6 14,6 17,12 C14,18 6,18 3,12Z" fill="#d98a4a" ${S(1.6)}/><path d="M17,12 L22,8 V16Z" fill="#d98a4a" ${S(1.6)}/><circle cx="7.5" cy="11" r="1.3" fill="${INK}"/></svg>`;
  function feed(host) {
    const el = host.el, red = host.reduced, snd = host.sound;
    const fi = host.pick("tank"), orn = host.pick("ornament");
    // the fish you picked, up to two more of your sea friends keeping it company, and one shy one behind the ornament
    const all = fishList(), others = all.filter((f) => f.id !== fi.id), pals = [fi].concat(others.slice(0, 2)), shyP = others[2] || null;
    el.innerHTML = `<style>
      .hf-stage{flex:1 1 auto;min-height:0;position:relative}
      .hf-stage svg{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:manipulation;cursor:pointer}
      .hf-hint{text-align:center;font-weight:900;font-size:15px;color:#7a4e32;margin:0}
      .hf-foods{display:flex;justify-content:center;gap:10px;padding:2px 0 4px}
      .hf-food{display:flex;align-items:center;gap:6px;border:2px solid #7a4e32;border-radius:999px;background:#fffaf0;padding:3px 12px 3px 4px;font:inherit;font-weight:900;font-size:13px;color:#7a4e32;cursor:pointer;min-height:44px}
      .hf-food svg{width:34px;height:34px;display:block}
      .hf-food.on{background:#f3dc9a;box-shadow:0 2px 0 #7a4e32}
      .hf-bob{animation:hf-bob 3s ease-in-out infinite}
      .hf-sway{animation:hf-sway 4.6s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}
      .hf-snail{animation:hf-snail 40s ease-in-out infinite alternate}
      .hf-bub{animation:hf-bub 5.2s ease-in infinite}
      .hf-wig{animation:hf-wig .45s ease-in-out 2;transform-box:fill-box;transform-origin:50% 50%}
      .hf-blub{animation:hf-blub 1.8s ease-out both}
      .hf-love{animation:hf-love 1.6s ease-out both;transform-box:fill-box;transform-origin:50% 100%}
      .hf-rock{animation:hf-rock .7s ease-in-out;transform-box:fill-box;transform-origin:50% 100%}
      @keyframes hf-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
      @keyframes hf-sway{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(4deg)}}
      @keyframes hf-bub{0%{transform:translate(0,0);opacity:0}12%{opacity:.9}35%{transform:translate(3px,-50px)}65%{transform:translate(-3px,-100px)}90%{opacity:.8}100%{transform:translate(0,-140px);opacity:0}}
      @keyframes hf-wig{0%,100%{transform:rotate(0)}25%{transform:rotate(-10deg)}75%{transform:rotate(10deg)}}
      @keyframes hf-blub{0%{transform:translate(0,0);opacity:0}15%{opacity:.9}50%{transform:translate(2px,-14px)}100%{transform:translate(-2px,-30px);opacity:0}}
      @keyframes hf-love{0%{transform:scale(.5);opacity:0}20%{transform:scale(1.05);opacity:1}45%{transform:scale(1)}100%{transform:translateY(-14px);opacity:0}}
      @keyframes hf-rock{0%,100%{transform:rotate(0)}30%{transform:rotate(-8deg)}65%{transform:rotate(6deg)}}
    </style><div class="hf-stage" id="hf-stage"></div><div class="hf-foods" role="group" aria-label="Fish food">${FOODS.map((k, i) => `<button type="button" class="hf-food${i ? "" : " on"}" data-food="${k.id}" aria-pressed="${!i}"><svg viewBox="0 0 40 40" aria-hidden="true">${k.icon}</svg>${k.name}</button>`).join("")}</div><p class="hf-hint" id="hf-hint">Pick a food, then tap the water.</p>`;
    const stage = el.querySelector("#hf-stage");
    const ratio = stage.clientWidth ? stage.clientHeight / stage.clientWidth : 1;
    const TW = 320, TH = Math.round(Math.max(250, Math.min(680, 320 * ratio))), TOP = 26, SAND = TH - 40;
    const kelp = (x, h, w, d) => { const N = 9, P = (t, side) => { const cx = x + Math.sin(t * 5 + x * .1) * 12 * t, half = w * 1.7 * (1 - t * .75) * (t < .06 ? .6 : 1); return [f1(cx + side * half), f1(SAND - h * t)]; };
      const L = [], Rr = []; for (let i = 0; i <= N; i++) { L.push(P(i / N, -1)); Rr.push(P(i / N, 1)); }
      const tip = [f1(x + Math.sin(5 + x * .1) * 12), f1(SAND - h - 4)];
      const d1 = `M${L.map((p) => p.join(",")).join(" L")} L${tip.join(",")} L${Rr.reverse().map((p) => p.join(",")).join(" L")}Z`;
      const mid = Array.from({ length: N + 1 }, (_, i) => { const t = i / N; return `${f1(x + Math.sin(t * 5 + x * .1) * 12 * t)},${f1(SAND - h * t)}`; }).join(" L");
      return `<g class="${red ? "" : "hf-sway"}" style="animation-delay:${d}s"><path d="${d1}" fill="#5d8a50" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/><path d="M${mid}" fill="none" stroke="#7d9a5a" stroke-width="1.4" stroke-linecap="round"/></g>`; };
    const leafy = (x, n) => `<g class="${red ? "" : "hf-sway"}" style="animation-delay:-1.7s"><path d="M${x},${SAND} C${x - 3},${SAND - n * 6} ${x + 3},${SAND - n * 11} ${x},${SAND - n * 15 - 10}" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/><path d="M${x},${SAND} C${x - 3},${SAND - n * 6} ${x + 3},${SAND - n * 11} ${x},${SAND - n * 15 - 10}" fill="none" stroke="#687a44" stroke-width="1.8" stroke-linecap="round"/>` +
      Array.from({ length: n }, (_, i) => { const y = SAND - 14 - i * 15, l = i % 2 ? 1 : -1; return leafR(x, y, l > 0 ? -28 : 208, 1.6, i % 2 ? "#7d8f55" : "#687a44"); }).join("") + `</g>`;
    // far rock stacks at the back of the tank: faceted stones in two blue-grey tones, a lit face and a shade face each, sea grass between
    const backRocks = () => { let g = "";
      const stone = (cx, cy, rx, ry, i, c, l, d) => { let p = []; for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2 + i * .7, w = .84 + .24 * hash(i + 11, k + 3); p.push([cx + Math.cos(a) * rx * w, cy + Math.sin(a) * ry * w]); }
        const P = p.map((q) => f1(q[0]) + "," + f1(q[1])).join(" L");
        return `<path d="M${P}Z" fill="${c}" stroke="#6a8a90" stroke-width="1.2" stroke-linejoin="round"/><path d="M${f1(cx - rx * .55)},${f1(cy - ry * .35)} L${f1(cx - rx * .1)},${f1(cy - ry * .75)} L${f1(cx + rx * .3)},${f1(cy - ry * .5)} L${f1(cx - rx * .05)},${f1(cy - ry * .1)}Z" fill="${l}"/><path d="M${f1(cx + rx * .4)},${f1(cy - ry * .2)} L${f1(cx + rx * .8)},${f1(cy + ry * .2)} L${f1(cx + rx * .4)},${f1(cy + ry * .8)} L${f1(cx + rx * .1)},${f1(cy + ry * .3)}Z" fill="${d}"/>`; };
      const stack = (x, n, k, i0) => { let y = SAND - 6, t = ""; for (let i = 0; i < n; i++) { const rx = (24 - i * 4) * k, ry = (13 - i * 1.6) * k; t += stone(x + (i % 2 ? 4 : -3) * k, y - ry * .7, rx, ry, i0 + i, "#8fb0b5", "#a3c2c4", "#7d9ea4"); y -= ry * 1.35; } return t; };
      g += `<g opacity=".8">` + stack(70, 4, 1, 1) + stack(158, 3, .8, 7) + stack(TW - 52, 5, 1.05, 13) + `</g>`;
      for (let i = 0; i < 16; i++) { const x = 24 + i * (TW - 48) / 15 + hash(i, 21) * 8, h = 30 + hash(i, 22) * 22, lean = (hash(i, 23) - .5) * 8;
        g += `<path d="M${f1(x - 2)},${SAND - 2} Q${f1(x + lean - 1)},${f1(SAND - h * .6)} ${f1(x + lean)},${f1(SAND - h)} Q${f1(x + lean * .3 + 2)},${f1(SAND - h * .5)} ${f1(x + 2)},${SAND - 2}Z" fill="${i % 3 ? "#7d9a78" : "#8aa883"}" opacity=".85"/>`; }
      return g; };
    // a branching coral: tapered arms forking twice, rounded tips, little polyp marks along them
    const coral2 = (x) => { const arms = [[0, 0, 0, -20, 7], [0, -12, -13, -30, 5.4], [-13, -30, -18, -42, 4], [-13, -30, -6, -44, 3.6], [0, -16, 12, -34, 5.4], [12, -34, 8, -48, 4], [12, -34, 22, -44, 3.6], [0, -20, 2, -40, 4.4]];
      const line = (w, c) => arms.map(([x0, y0, x1, y1, ww]) => `<path d="M${x + x0},${SAND + y0} Q${f1(x + (x0 + x1) / 2 + (x1 > x0 ? -2 : 2))},${f1(SAND + (y0 + y1) / 2)} ${x + x1},${SAND + y1}" fill="none" stroke="${c}" stroke-width="${f1(ww + w)}" stroke-linecap="round"/>`).join("");
      let polyp = ""; arms.forEach(([x0, y0, x1, y1], i) => { for (let t = .35; t < 1; t += .3) polyp += `<path d="M${f1(x + x0 + (x1 - x0) * t - 1)},${f1(SAND + y0 + (y1 - y0) * t)} h2" stroke="#e2b3a8" stroke-width="1.1" stroke-linecap="round"/>`; });
      return `<g class="${red ? "" : "hf-sway"}" style="animation-delay:-3s">${line(3.4, INK)}${line(0, "#c98478")}<path d="M${x + 2},${SAND - 2} Q${x + 3},${SAND - 10} ${x + 2},${SAND - 18}" fill="none" stroke="#ad6a5f" stroke-width="2" stroke-linecap="round"/>${polyp}</g>`; };
    const coral = (x) => `<g class="${red ? "" : "hf-sway"}" style="animation-delay:-3s"><path d="M${x},${SAND} V${SAND - 22} M${x},${SAND - 14} L${x - 12},${SAND - 32} M${x},${SAND - 16} L${x + 12},${SAND - 36} M${x - 8},${SAND - 26} L${x - 16},${SAND - 30}" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M${x},${SAND} V${SAND - 22} M${x},${SAND - 14} L${x - 12},${SAND - 32} M${x},${SAND - 16} L${x + 12},${SAND - 36} M${x - 8},${SAND - 26} L${x - 16},${SAND - 30}" fill="none" stroke="#c98478" stroke-width="5" stroke-linecap="round"/></g>`;
    const PEB = ["#b88070", "#6f8aa4", "#c9a457", "#8a9c76", "#e6dcc4", "#a8a090"];
    let peb = ""; for (let i = 0, x = 22; x < TW - 18; i++, x += 13) { const rx = 5.4 + hash(i, 3) * 2.8, cy = SAND + 6 + (i % 2) * 6 + hash(i, 4) * 2; peb += pebbleR(x, cy, rx, PEB[i % 5], i + 3, i % 3 === 1 ? "#d6c294" : "", ` data-peb="${x}"`); }
    const snail = `<g transform="translate(${TW - 22} ${SAND - 30})"><g class="${red ? "" : "hf-snail"}" style="--snail:0"><g transform="rotate(-90)"><path d="M-14,4 C-14,-2 8,-2 16,2 C18,4 16,7 12,7 H-12 C-15,7 -16,5 -14,4Z" fill="#ecd2a8" ${S(1.8)}/>` +
      `<path d="M11,1 L15,-6 M14,2 L19,-3" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/><circle cx="-2" cy="-6" r="10" fill="#c98a62" ${S(1.6)}/><path d="M-2,-6 C-2,-9 3,-9 3,-5 C3,0 -6,0 -7,-6 C-8,-12 2,-16 6,-10" fill="none" stroke="#9e5c38" stroke-width="1.8" stroke-linecap="round"/></g></g></g>`;
    let s = `<svg id="hf-svg" viewBox="0 0 ${TW} ${TH}" role="img" aria-label="The fish tank"><style>${RF_CSS}.hf-snail{animation-name:hf-snail}@keyframes hf-snail{from{transform:translateY(0)}to{transform:translateY(${-(SAND - TOP - 90)}px)}}</style>` +
      `<rect x="4" y="${TOP - 8}" width="${TW - 8}" height="${TH - TOP + 4}" rx="14" fill="#e8f2ee" ${S(1.8)}/>` +
      `<g id="hf-water"><rect x="14" y="${TOP + 4}" width="${TW - 28}" height="${TH - TOP - 18}" fill="#a9cfd2"/>` + [[.34, "#9cc5ca"], [.68, "#8fb8be"]].map(([k, c], i) => { const y = TOP + (SAND - TOP) * k; return `<path d="M14,${f1(y)} C${TW * .3},${f1(y - 10 + i * 4)} ${TW * .6},${f1(y + 10 - i * 4)} ${TW - 14},${f1(y - 4)} V${TH - 14} H14Z" fill="${c}"/>`; }).join("") + `${backRocks()}` +
      `<path d="M14,${TOP + 4} H${TW - 14} V${TOP + 10} C${TW * .7},${TOP + 13} ${TW * .3},${TOP + 7} 14,${TOP + 11}Z" fill="#cfe3e6" opacity=".7"/></g>` +
      lightShaft({ x: TW * .28, y: TOP + 4, w: TW * .16, h: 2 }, { x: TW * .42, y: SAND - 24, w: TW * .24, h: 24 }, red) + lightShaft({ x: TW * .6, y: TOP + 4, w: TW * .08, h: 2 }, { x: TW * .74, y: SAND - 24, w: TW * .12, h: 24 }, red) +
      kelp(34, (SAND - TOP) * .72, 8, -.4) + kelp(50, (SAND - TOP) * .46, 6, -2.2) + kelp(208, (SAND - TOP) * .3, 6, -3.1) + leafy(282, Math.max(3, Math.min(9, Math.round((SAND - TOP) / 60)))) + coral2(244) +
      `<path d="M14,${SAND - 4} C80,${SAND - 12} 220,${SAND - 6} ${TW - 14},${SAND - 12} V${TH - 14} H14Z" fill="#e0cfa8" ${S(1.6)}/><path d="M14,${SAND + 2} C70,${SAND - 3} 150,${SAND + 3} 214,${SAND - 1} C250,${SAND - 3} 280,${SAND} ${TW - 14},${SAND - 4} V${TH - 14} H14Z" fill="#d6c294"/>` +
      `<path d="M30,${SAND - 3} q8,-3 16,0 M176,${SAND - 5} q8,-3 16,0 M236,${SAND - 6} q6,-2.4 12,0" fill="none" stroke="#c4ae7e" stroke-width="1.3" stroke-linecap="round"/>` +
      `<g transform="translate(172 ${SAND - 1})"><path d="M-6,0 C-7,-6 -3,-9 0,-9 C3,-9 7,-6 6,0Z" fill="#e2b3a8" stroke="${INK}" stroke-width="1.2"/><path d="M0,-8 V-1 M-3,-7 L-2,-1 M3,-7 L2,-1" stroke="#ad6a5f" stroke-width=".9"/></g>` + peb +
      `<g id="hf-shy"></g><g transform="translate(104 ${SAND + 2}) scale(2.1)">${ornament(orn.id).replace(/stroke-width="([\d.]+)"/g, (m, w) => `stroke-width="${(w / 1.5).toFixed(2)}"`)}</g>` +
      (red ? "" : [0, 1.7, 3.4].map((d, i) => `<circle class="hf-bub" style="animation-delay:-${d}s" cx="${100 + i * 7}" cy="${SAND - 70}" r="${3.6 - i * .6}" fill="#f5ecd6" fill-opacity=".8" stroke="${INK}" stroke-width="1.2"/>`).join("")) +
      snail + `<g id="hf-food"></g><g id="hf-fishes"></g><g id="hf-fx"></g>` +
      `<path d="M24,${TOP + 16} L48,${TOP + 10}" stroke="#f5ecd6" stroke-width="4" stroke-linecap="round"/><rect x="0" y="${TOP - 16}" width="${TW}" height="14" rx="6" fill="#74482d" ${S(1.6)}/><path d="M6,${TOP - 12} H${TW - 6}" stroke="#8a5a3a" stroke-width="2.4" stroke-linecap="round"/><rect x="${TW / 2 - 18}" y="${TOP - 21}" width="36" height="7" rx="3.5" fill="#c9a050" ${S(1.3)}/>` +
      `<rect x="0" y="${TH - 14}" width="${TW}" height="12" rx="4" fill="#74482d" ${S(1.6)}/><path d="M6,${TH - 10} H${TW - 6}" stroke="#8a5a3a" stroke-width="2" stroke-linecap="round"/></svg>`;
    stage.innerHTML = s;
    const svg = stage.querySelector("svg"), food = svg.querySelector("#hf-food"), fx = svg.querySelector("#hf-fx"), box = svg.querySelector("#hf-fishes"), shyBox = svg.querySelector("#hf-shy");
    const NS = "http://www.w3.org/2000/svg", timers = [], later = (f, ms) => { const t = setTimeout(f, ms); timers.push(t); return t; };
    const lo = { x: 46, y: TOP + 40 }, hi = { x: TW - 46, y: SAND - 50 };
    const rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    let kind = FOODS[0].id;
    el.querySelectorAll("[data-food]").forEach((b) => b.addEventListener("click", () => {
      kind = b.getAttribute("data-food"); el.querySelectorAll("[data-food]").forEach((q) => { const on = q === b; q.classList.toggle("on", on); q.setAttribute("aria-pressed", on); });
      host.buzz("light"); snd.tone(900, 0, .05, { vol: .15 });
    }));
    const hint = (t) => { el.querySelector("#hf-hint").textContent = t; };
    // a fish: its group (moved every frame), the wiggle wrapper, its face (turned the way it swims)
    const mkFish = (p, size, i, parent, shy) => {
      const u = fishUrl(p.art), g = document.createElementNS(NS, "g");
      g.innerHTML = `<g class="${red ? "" : "hf-bob"}" style="animation-delay:-${i}s"><g class="hf-w"><g class="hf-face">${u ? `<image href="${u}" x="${-size / 2}" y="${-size / 2}" width="${size}" height="${size}"/>` : ""}</g></g></g>`;
      parent.appendChild(g);
      const f = { p, g, size, shy, fav: FAV[p.id] || FOODS[i % 3].id, x: rnd(lo.x + 30, hi.x - 30), y: lo.y + (hi.y - lo.y) * (.3 + i * .25), vx: 0, vy: 0, right: i % 2 === 0, speed: i ? 46 : 62,
        wx: 0, wy: 0, wanderAt: 0, eatAt: 0, w: g.querySelector(".hf-w"), face: g.querySelector(".hf-face"), loved: false };
      f.wx = f.x; f.wy = f.y; return f;
    };
    const fishes = pals.map((p, i) => mkFish(p, i ? 58 : 84, i, box, false));
    // the shy fish lives behind the ornament (its group is drawn before it): hidden, peeking, out, or going home
    const HOME = { x: 104, y: SAND - 24 }, shy = shyP ? mkFish(shyP, 46, 3, shyBox, true) : null;
    let shyState = "hidden", quietSince = 0, shyOutAt = 0, metShy = false;
    if (shy) { shy.x = HOME.x; shy.y = HOME.y; shy.speed = 34; }
    function place(f) {
      f.g.setAttribute("transform", `translate(${f.x.toFixed(1)} ${f.y.toFixed(1)})`);
      const r = f.vx > 3 ? true : f.vx < -3 ? false : f.right;
      if (r !== f.right || !f.placed) { f.right = r; f.placed = true; f.face.setAttribute("transform", f.right ? "" : "scale(-1 1)"); }
    }
    fishes.concat(shy ? [shy] : []).forEach(place);
    const mouth = (f) => ({ x: f.x + (f.right ? 1 : -1) * f.size * .36, y: f.y + f.size * .04 });
    // the food in the water: flakes flutter down, pellets sink to the gravel, shrimp wiggle slowly about
    const bits = [];
    function sprinkle(x, y) {
      x = clamp(x, 24, TW - 24); host.buzz("light");
      const k = FOODS.find((q) => q.id === kind), n = k.id === "pellets" ? 4 : k.id === "shrimp" ? 3 : 6;
      snd.tone(1400, 0, .05, { vol: .2 }); snd.tone(1700, .06, .05, { vol: .2 });
      for (let i = 0; i < n; i++) {
        if (bits.length > 30) break;
        const g = document.createElementNS(NS, "g"), b = { kind: k.id, g, x0: x + rnd(-14, 14), y: TOP + 8 + rnd(0, 4), to: clamp(y + rnd(-10, 30), TOP + 58, SAND - 6), ph: rnd(0, 6.3), spin: rnd(-60, 60), born: performance.now(), bites: k.id === "shrimp" ? 1 : 1, claimed: null, rest: 0 };
        if (k.id === "pellets") b.to = SAND - 5 - rnd(0, 4);
        g.innerHTML = k.bit(i);
        if (red) b.y = b.to;
        food.appendChild(g); bits.push(b); drawBit(b, 0);
      }
    }
    function drawBit(b, t) {
      const wob = b.kind === "flakes" ? Math.sin(t * 1.8 + b.ph) * 7 * (b.y < b.to - 2 ? 1 : 0) : b.kind === "shrimp" ? Math.sin(t * 2.6 + b.ph) * 10 : 0;
      b.x = b.x0 + wob;
      const rot = b.kind === "flakes" ? Math.sin(t * 1.3 + b.ph) * 40 : b.kind === "shrimp" ? Math.cos(t * 2.6 + b.ph) * 25 : 0;
      b.g.setAttribute("transform", `translate(${b.x.toFixed(1)} ${b.y.toFixed(1)}) rotate(${rot.toFixed(0)})`);
    }
    function blub(x, y, n = 1) {
      for (let i = 0; i < n; i++) {
        const c = document.createElementNS(NS, "g"), r = rnd(1.8, 3);
        c.innerHTML = `<circle class="${red ? "" : "hf-blub"}" style="animation-delay:${i * .18}s" cx="${(x + rnd(-3, 3)).toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="#f5ecd6" fill-opacity=".85" stroke="${INK}" stroke-width="1"/>`;
        fx.appendChild(c); later(() => c.remove(), red ? 700 : 2200);
      }
    }
    function love(x, y) {
      const h = document.createElementNS(NS, "g");
      h.innerHTML = `<g class="${red ? "" : "hf-love"}"><path d="M${x},${y + 6} C${x - 10},${y - 1} ${x - 6},${y - 10} ${x},${y - 4} C${x + 6},${y - 10} ${x + 10},${y - 1} ${x},${y + 6}Z" fill="#c98478" ${S(1.4)}/></g>`;
      fx.appendChild(h); later(() => h.remove(), red ? 900 : 1700);
    }
    function wiggle(f) { if (red) return; f.w.setAttribute("class", ""); void f.w.getBoundingClientRect(); f.w.setAttribute("class", "hf-w hf-wig"); }
    // one bubble at a time: while one is up (and fading), a second fish's line waits for the next bite, so two
    // bubbles never stack text over text when several fish eat at once
    let quietTill = 0;
    function talk(f, line, now) { if (now < quietTill) return; quietTill = now + 3800; host.say(f.face, [line]); }
    function nibble(f, b, now) {
      f.eatAt = now + 650; b.bites--;
      const m = mouth(f); blub(m.x, m.y - 2, b.kind === f.fav ? 2 : 1);
      snd.tone(b.kind === f.fav ? 880 : 660, 0, .06, { vol: .18 });
      if (b.bites > 0) return;
      b.g.remove(); bits.splice(bits.indexOf(b), 1);
      if (b.kind === f.fav) {
        host.buzz("medium"); wiggle(f); love(f.x, f.y - f.size * .42); snd.notes([[660, 0, .4], [880, .4, .6]], 300);
        const nm = f === fishes[0] ? fi.name : f.p.name, FN = FOODS.find((q) => q.id === f.fav).name.toLowerCase();
        if (!f.loved) { f.loved = true; host.buzz("success"); hint(`${nm} loves ${FN}!`); if (Math.random() < .6) talk(f, `${nm} loves ${FN}!`, now); }
        else if (Math.random() < .25) talk(f, f === fishes[0] ? LINES[Math.floor(Math.random() * LINES.length)] : `${nm} says yum!`, now);
      }
    }
    const LINES = [`${fi.name} says thank you!`, "Mmm, crunchy flakes.", "Yum yum!", "A happy fish!", "Glub glub (that means yum)."];
    // one gentle step for a fish: to its food if it has some, else wandering; never faster than its own pace
    function steer(f, tx, ty, sp, dt) {
      const dx = tx - f.x, dy = ty - f.y, d = Math.hypot(dx, dy) || 1, want = Math.min(sp, d * 2.2);
      f.vx += ((dx / d) * want - f.vx) * Math.min(1, dt * 2.4); f.vy += ((dy / d) * want - f.vy) * Math.min(1, dt * 2.4);
      if (red) { f.x = tx; f.y = ty; f.vx = dx; f.vy = 0; } else { f.x += f.vx * dt; f.y += f.vy * dt; }
      return d;
    }
    function think(f, now, dt) {
      // the nearest bit nobody else is after (a fish goes for its favourite first if one is about)
      let b = f.target && bits.includes(f.target) ? f.target : null;
      if (!b) {
        const free = bits.filter((q) => !q.claimed || q.claimed === f || !bits.includes(q));
        const near = (q) => Math.hypot(q.x - f.x, q.y - f.y) - (q.kind === f.fav ? 80 : 0);
        b = free.sort((p, q) => near(p) - near(q))[0] || null; if (b) { b.claimed = f; f.target = b; }
      }
      if (b) {
        const m = mouth(f), ox = m.x - f.x, oy = m.y - f.y, d = steer(f, b.x - ox, b.y - oy, f.speed * (b.kind === f.fav ? 1.15 : 1), dt);
        if (d < 7 && now > f.eatAt) nibble(f, b, now);
        return;
      }
      f.target = null;
      if (red) return;   // with reduced motion the fish only move to eat
      if (now > f.wanderAt) { f.wanderAt = now + rnd(2600, 5200); f.wx = rnd(lo.x, hi.x); f.wy = rnd(lo.y, hi.y); }
      steer(f, f.wx, f.wy, f.speed * .4, dt);
    }
    // the shy fish: after a quiet spell it peeks round the ornament; another quiet spell and it swims out to visit
    function shyStep(now, dt) {
      if (!shy) return;
      const quiet = now - quietSince;
      if (shyState === "hidden") { steer(shy, HOME.x, HOME.y, 30, dt); if (quiet > 5000) { shyState = "peek"; shy.peekAt = now; } }
      else if (shyState === "peek") { steer(shy, HOME.x + 36, HOME.y - 4, 18, dt); if (now - shy.peekAt > 3200) { shyState = "out"; shyOutAt = now; if (!metShy) { metShy = true; hint(`A shy little ${shy.p.name} came out to say hello!`); } } }
      else if (shyState === "out") { think(shy, now, dt); if (now - shyOutAt > 16000 && !shy.target) shyState = "home"; }
      else if (shyState === "home") { letGo(shy); if (steer(shy, HOME.x, HOME.y, 40, dt) < 4) { shyState = "hidden"; quietSince = now; } }
      place(shy);
    }
    function startle() { quietSince = performance.now(); if (shy && shyState === "peek") shyState = "hidden"; }
    // (a bit a fish was after goes back to everyone if that fish swims home)
    const letGo = (f) => { if (f.target) { f.target.claimed = null; f.target = null; } };
    // the loop: food drifts, fish swim and nibble (with reduced motion every move is a jump, nothing glides)
    let last = performance.now(), raf = 0, alive = true, t0 = last;
    quietSince = last;
    function frame(now) {
      if (!alive) return;
      const dt = Math.min(.05, (now - last) / 1000); last = now; const t = (now - t0) / 1000;
      for (const b of bits.slice()) {
        const sp = b.kind === "pellets" ? 30 : b.kind === "shrimp" ? 7 : 13;
        if (b.y < b.to) b.y = red ? b.to : Math.min(b.to, b.y + sp * dt * (b.y < TOP + 26 ? .6 : 1));
        else if (b.kind !== "pellets" && b.y < SAND - 6) b.y = Math.min(SAND - 6, b.y + sp * .35 * dt);
        if (now - b.born > 26000) { b.g.remove(); bits.splice(bits.indexOf(b), 1); continue; }
        drawBit(b, t);
      }
      // each fish stays below the rim by its own size (its fin never swims up into the lid); food rests deep enough to reach
      fishes.forEach((f) => { think(f, now, dt); f.x = clamp(f.x, 30, TW - 30); f.y = clamp(f.y, TOP + 10 + f.size * .46, SAND - 18); place(f); });
      shyStep(now, dt);
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
    // a tapped pebble rocks on the gravel and lets out a few small bubbles
    function pebble(pe, x) {
      if (pe && !red) { pe.setAttribute("class", ""); void pe.getBoundingClientRect(); pe.setAttribute("class", "hf-rock"); }
      host.buzz("light"); blub(x, SAND - 2, 3); snd.tone(rnd(500, 700), 0, .12, { type: "sine", slide: 760, vol: .25 });
    }
    svg.addEventListener("click", (e) => {
      startle();
      const pe = e.target.closest && e.target.closest("[data-peb]");
      if (pe) { pebble(pe, +pe.getAttribute("data-peb")); return; }
      const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; const q = p.matrixTransform(svg.getScreenCTM().inverse());
      if (q.y > SAND - 6) { pebble(null, clamp(q.x, 22, TW - 22)); return; }
      sprinkle(q.x, q.y);
    });
    return () => { alive = false; cancelAnimationFrame(raf); timers.forEach(clearTimeout); };
  }
  // the three foods: how a bit is drawn (at 0,0) and the little tin on its button
  const FOODS = [
    { id: "flakes", name: "Flakes", bit: (i) => `<path d="M-3.4,-1.6 L-.6,-3.2 L3.2,-2 L2.6,2 L-1.4,3 L-3.6,1Z" fill="${["#d99a4a", "#c8453c", "#d4a843"][i % 3]}" stroke="${INK}" stroke-width=".9" stroke-linejoin="round"/>`,
      icon: `<path d="M9,14 H31 V34 C31,36 29,37 27,37 H13 C11,37 9,36 9,34Z" fill="#c8644e" ${S(1.6)}/><rect x="7.6" y="10" width="24.8" height="6" rx="2" fill="#e0bc63" ${S(1.5)}/><rect x="13" y="21" width="14" height="10" rx="2" fill="#f5ecd6" stroke="#7a4e32" stroke-width="1"/><path d="M16,26 l3,-2 l2,3 l3,-2" fill="none" stroke="#c8453c" stroke-width="1.4" stroke-linecap="round"/><path d="M14,5 l3,1 -1,3Z M22,3 l3,2 -2,2Z" fill="#d99a4a" stroke="#7a4e32" stroke-width=".9"/>` },
    { id: "pellets", name: "Pellets", bit: () => `<circle r="2.7" fill="#a8743f" stroke="${INK}" stroke-width="1"/><path d="M-1.2,-1.2 l1,-.4" stroke="#d8a874" stroke-width=".9" stroke-linecap="round"/>`,
      icon: `<path d="M10,12 H30 V33 C30,36 28,37 26,37 H14 C12,37 10,36 10,33Z" fill="#cfe3e6" ${S(1.6)}/><rect x="9" y="7" width="22" height="6" rx="2" fill="#7d8f55" ${S(1.5)}/>` + [[15, 31], [20, 32], [25, 31], [17, 27], [23, 27], [20, 23]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.4" fill="#a8743f" stroke="#7a4e32" stroke-width=".9"/>`).join("") },
    { id: "shrimp", name: "Shrimp", bit: () => `<path d="M-4,1 C-4,-3 1,-4.4 3.6,-1.6 C4.6,-.6 4,1 3,.6 C1.6,-1 -1,-1 -1.6,1.4 C-2,3 -4,3 -4,1Z" fill="#e2a69a" stroke="${INK}" stroke-width=".9" stroke-linejoin="round"/><circle cx="2.6" cy="-1.4" r=".7" fill="${INK}"/>`,
      icon: `<path d="M10,12 H30 V33 C30,36 28,37 26,37 H14 C12,37 10,36 10,33Z" fill="#cfe3e6" ${S(1.6)}/><rect x="9" y="7" width="22" height="6" rx="2" fill="#c98478" ${S(1.5)}/>` + [[16, 30, 0], [24, 26, 40], [18, 21, -30]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(1.3)"><path d="M-4,1 C-4,-3 1,-4.4 3.6,-1.6 C4.6,-.6 4,1 3,.6 C1.6,-1 -1,-1 -1.6,1.4 C-2,3 -4,3 -4,1Z" fill="#e2a69a" stroke="#7a4e32" stroke-width=".8"/></g>`).join("") },
  ];
  // each sea friend's favourite food
  const FAV = { starfish: "pellets", clownfish: "shrimp", goldfish: "flakes", pufferfish: "pellets", betta: "shrimp", turtle: "pellets", jellyfish: "shrimp", whale: "shrimp", koi: "pellets", goldenkoi: "flakes", rainbowfish: "flakes" };

  // ---------- picker tiles (viewBox 0 0 80 80) ----------
  const sea = `<rect x="4" y="4" width="72" height="72" rx="14" fill="#cfe3e6" ${S(1.8)}/><path d="M4,52 H76 V62 C76,70 70,76 62,76 H18 C10,76 4,70 4,62Z" fill="#6f9fb0" ${S(1.7)}/>`;
  const boatTile = (o) => sea + boat(o.id, 40, 56, .95);
  const shellTile = (o) => `<rect x="6" y="52" width="68" height="8" rx="3" fill="${C.wood}" ${S(1.7)}/>` + shells(o.id, 40, 53, .7);
  const blanketTile = (o, api) => { const id = api.uid("bl"); return `<defs>${pattern(id, o, 1.2)}</defs><rect x="6" y="10" width="68" height="62" rx="12" fill="url(#${id})" ${S(1.6)}/><path d="M6,24 V22 C6,15 11,10 18,10 H62 C69,10 74,15 74,22 V24Z" fill="${o.fold}" ${S(1.8)}/>`; };
  const friendTile = (o, api) => `<svg x="-2" y="0" width="84" height="80" viewBox="-34 -50 268 306">${api.plush(o.id).replace(/^<svg[^>]*>|<\/svg>$/g, "")}</svg>`;
  const lanternTile = (o) => lantern(o, 40, 6, 1.06);
  const ornTile = (o) => `<rect x="4" y="8" width="72" height="64" rx="10" fill="#8fbcc2" ${S(1.8)}/><path d="M5,60 H75 V62 C75,67 71,71 66,71 H14 C9,71 5,67 5,62Z" fill="#e0cfa8"/><g transform="translate(40 64) scale(1.25)">${ornament(o.id)}</g>`;
  const garTile = (o, api) => { const id = api.uid("gt"); return `<defs><clipPath id="${id}"><rect x="4" y="4" width="72" height="72" rx="14"/></clipPath></defs><g clip-path="url(#${id})"><rect x="4" y="4" width="72" height="72" fill="#b9d6d3"/><rect x="0" y="0" width="80" height="14" fill="${C.woodDark}"/><g transform="translate(-24 6) scale(.62)">${garland(o.id)}</g></g><rect x="4" y="4" width="72" height="72" rx="14" fill="none" ${S(1.8)}/>`; };
  const hangTile = (o) => `<g transform="translate(40 46) scale(.72)">${hanging(o.id)}</g>`;
  const rugTile = (o) => rug(o, 40, 42, true);
  const seatTile = (o, api) => `<g transform="translate(-49 -80) scale(.32)">${seat(o, api)}</g>`;
  const tankTile = (o) => { const u = fishUrl(o.art); return `<rect x="4" y="8" width="72" height="64" rx="10" fill="#8fb4bc" ${S(1.8)}/>` + (u ? `<image href="${u}" x="8" y="8" width="64" height="64"/>` : ""); };

  const clipTile = (api, inner) => { const id = api.uid("tc"); return `<defs><clipPath id="${id}"><rect x="6" y="6" width="68" height="68" rx="14"/></clipPath></defs><g clip-path="url(#${id})">${inner}</g><rect x="6" y="6" width="68" height="68" rx="14" fill="none" ${S(2.2)}/>`; };

  // the room's music (room-music.js plays it; Jaime 2026-12-27: "add some music to all of the special rooms"):
  // a slow, swaying sea-shanty on the accordion, with a tin whistle taking the tune at times.
  // D minor with an F major B, 3/4 at 72; about 2 minutes
  const MUSIC = {
    bpm: 72, meter: 3, level: 6.75, echo: [1.4, 0.18], accLo: 48, pattern: "sway3",
    inst: { lead: "accordion", alt: "whistle", acc: "accordion", bass: "bass" }, mix: { acc: 0.4, bass: 0.75 },
    sections: {
      A: { chords: "Dm C Dm A Dm F C,A Dm",
        tune: "A4:1 D5:1.5 E5:0.5 | C5:2 E5:1 | F5:1.5 E5:0.5 D5:1 | C#5:2 A4:1 | D5:1 F5:1 A5:1 | A5:1.5 G5:0.5 F5:1 | E5:2 C#5:1 | D5:3" },
      B: { chords: "F C Dm A Bb F Gm,A Dm",
        tune: "C5:1 F5:1 A5:1 | G5:2 E5:1 | F5:1 D5:1 A4:1 | E5:3 | D5:1.5 F5:0.5 D5:1 | C5:2 A4:1 | Bb4:2 C#5:1 | D5:3" },
    },
    form: [{ s: "A" }, { s: "A", lead: "alt", oct: 1 }, { s: "B" }, { s: "A" }, { s: "B", lead: "alt", oct: 1 }, { s: "A", bass: false }],
  };
  R.add({
    music: MUSIC,
    id: ROOM, title: "The Boathouse", sub: "at the Harbour", building: "harbour", view: [W, H], mark: MARK, needs: ["plush", "fish", "ffart"],
    slots: [
      { id: "boat", label: "Boat", options: BOATS, tile: boatTile, pickTitle: "Which boat is out in the harbour?" },
      { id: "tank", label: "Fish Tank", tile: tankTile, pickTitle: "Who lives in the fish tank?", get options() { return fishList(); } },
      { id: "friend", label: "Friend", get options() { return R.plushOptions(FRIENDS); }, tile: friendTile, pickTitle: "Who sits on the window seat?" },
      { id: "blanket", label: "Blanket", options: BLANKETS, tile: blanketTile },
      { id: "shells", label: "Shells", options: SHELLS, tile: shellTile, pickTitle: "Pick your shell collection" },
      { id: "lantern", label: "Lantern", options: LANTERNS, tile: lanternTile },
      { id: "ornament", label: "Tank Ornament", options: ORNAMENTS, tile: ornTile, pickTitle: "What's in the fish tank?" },
      { id: "seat", label: "Seat", options: SEATS, tile: seatTile, pickTitle: "Pick your seat" },
      { id: "rug", label: "Rug", options: RUGS, tile: rugTile, pickTitle: "Pick your rug" },
      { id: "garland", label: "Garland", options: GARLANDS, tile: garTile, pickTitle: "What hangs from the rope?" },
      { id: "hanging", label: "On the Wall", options: HANGINGS, tile: hangTile, pickTitle: "What hangs on the wall?" },
      { id: "wall", label: "Wall", options: HWALLS, tile: (o, api) => clipTile(api, wallR(o, api.uid("wt"), 0, 0, 80, 80)), pickTitle: "Pick your walls" },
      { id: "floor", label: "Floor", options: HFLOORS, tile: (o, api) => clipTile(api, `<g transform="translate(0 6) scale(.62)">${floorR(o, 0, 0, 130, 120)}</g>`), pickTitle: "Pick your floor" },
    ],
    groups: [
      { id: "water", label: "By the Water", slots: ["boat", "tank", "ornament", "shells"] },
      { id: "cozy", label: "Cozy", slots: ["seat", "friend", "blanket", "rug", "lantern"] },
      { id: "room", label: "Room", slots: ["wall", "floor", "garland", "hanging"] },
    ],
    activities: [{ id: "feed", label: "Feed the Fish", title: "Feeding Time", sub: "at the fish tank", icon: FEED_ICON, pin: { x: 3, y: 97 }, open: feed }],
    draw,
  });
})();
