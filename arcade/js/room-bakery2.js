/* Cozy Arcade rooms: the Bakery, REFINED STUDY (room.html?b=bakery2). Unlisted (Jaime, 2026-12-26).
 *
 * Jaime: "take the bones of the project, including all the activities we planned, all the customizable things, but
 * really try to lean into the Studio Ghibli style". The same room as room-bakery.js (the same slots, the same
 * Cupcake Time), redrawn by REFINED.md: muted earthy tones, the light from the window and a shade side, real
 * furniture with thickness and legs, thinner lines, a lived-in back wall. The originals stay as they are.
 *
 * The bakery's games, each with a little nod in the room:
 *   Two by Two (Cupcakes)  the display case: Two by Two's own cupcake drawings on the stands
 *   Cookie Box             the cookie box on the shelf, lid open, a cookie peeking out
 *   Sweet Sleuth           the box of chocolates on the shelf
 *   The Usual, Please      Rosie's three tea tins on the shelf
 *   Spot of Tea            the teapot on the shelf, steam rising
 *   Cake Stacks            the three-tier cake on the little table (Cake Stacks' own art)
 *   Snug Lunch             the lunch box on the little table
 *   Sunny Slice Pizzeria   the pizza peel leaning on the oven, a pizza on it
 *
 * Scene: 390 x 600. The wall meets the floor at y 404. */
(function () {
  "use strict";
  const R = window.COZY_ROOMS, INK = R.INK, S = R.S;
  const ROOM = "bakery2", W = 390, H = 600, FLOOR = 404;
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
  // the rug under the little table (a slot): each option picks the kit's weave and a palette for this room
  const RUGS = [
    { id: "kilim", name: "Indigo Kilim", style: "kilim", n: 2, bw: 11, pal: { b: "#7e4a38", g: "#e0d2b0", f: "#5f6e82", m: "#c4a066", a: "#a65e48", e: "#e6d8b8", fr: "#e0d2b0" } },
    { id: "medallion", name: "Madder Medallion", style: "persian", motif: "lobed", bw: 12, pal: { b: "#7e4a38", g: "#e0d2b0", f: "#a8604a", m: "#56657a", a: "#c9a45a", e: "#e6dac0", fr: "#e0d2b0" } },
    { id: "braided", name: "Braided Rag Rug", style: "braided", cols: [["#c9a77a", "#a8875c"], ["#e0d4b8", "#c4b48e"], ["#b07060", "#8f5446"]] },
    { id: "wheat", name: "Wheat Runner", style: "runner", bw: 10, pal: { b: "#3f4c6a", g: "#efe2c2", f: "#d6bf8a", m: "#4f5f82", a: "#9a5440", e: "#f4ead0", fr: "#efe2c2" } },
    { id: "sage", name: "Sage Kilim", style: "kilim", n: 3, bw: 16, pal: { b: "#5e6e4a", g: "#a4583e", f: "#e6dabb", m: "#7d8f55", a: "#c79a5a", e: "#a4583e", fr: "#e2d6b4" } },
  ];
  const bakeRug = (o, cx, cy, wf, wn, h, depth = 150) => o.style === "braided" ? braidRug(cx, cy, (wf + wn) / 4, h / 2, o.cols, 9)
    : rugW({ style: o.style, n: o.n || 3, bw: o.bw || 12, depth, motif: o.motif, pal: o.pal }, cx, cy, wf, wn, h);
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

  // ---------- the slots (the same slots as the Bakery; the options in the refined palette) ----------
  const CAKE_NAMES = ["Plain Muffin", "Vanilla Swirl", "Strawberry Swirl", "Sprinkle Swirl", "Cherry Top", "Chocolate Swirl", "Mint Chocolate Chip", "Lemon Star", "Blueberry Dream", "Rainbow Swirl", "Birthday Cupcake"];
  const CAKE_IDS = ["muffin", "vanilla", "strawberry", "sprinkle", "cherry", "chocolate", "mint", "lemon", "blueberry", "rainbow", "birthday"];
  // the cupcakes you have made in Two by Two (the museum café's list) once there are any, otherwise the everyday ones;
  // drawn by Two by Two's own art
  function cakeList() {
    const D = window.MUSEUM_DATA, mine = D ? D.shown("cupcake").filter((c) => c.found) : [];
    return mine.length ? mine.map((c) => ({ id: c.id, name: c.name, art: c.tier - 1 })) : CAKE_IDS.map((id, i) => ({ id, name: CAKE_NAMES[i], art: i }));
  }
  // Two by Two's own cupcake drawings (Jaime: "perfect and beautiful"), from double-bubble/js/stickers.js (needs "ffart")
  const URLS = [];
  const cakeUrl = (i) => { if (URLS[i] === undefined) { try { URLS[i] = window.FF_STICKERS.cupcake[i]() || ""; } catch (e) { URLS[i] = ""; } } return URLS[i]; };
  const MY_CAKE = { id: "mine", name: "Your Cupcake", mine: true };
  const madeOne = () => { try { const a = JSON.parse(localStorage.getItem(R.KEY)); return !!(a && a[ROOM] && a[ROOM].dMade === "yes"); } catch (e) { return false; } };
  const standOptions = (start) => { const l = cakeList(), s = start % l.length; return l.slice(s).concat(l.slice(0, s), madeOne() ? [MY_CAKE] : []); };

  const APRONS = [
    { id: "rose", name: "Madder Sprig", kind: "sprig", base: "#c98478", a: "#efe4cc", c: "#7d8f55", tie: "#efe4cc" },
    { id: "mint", name: "Moss Linen", kind: "sprig", base: "#7d8f55", a: "#efe4cc", c: "#e8a33a", tie: "#efe4cc" },
    { id: "butter", name: "Mustard Diamonds", kind: "diamonds", base: "#d4a843", a: "#b8643e", tie: "#b8643e" },
    { id: "sky", name: "Indigo Diamonds", kind: "diamonds", base: "#4f6688", a: "#efe4cc", tie: "#efe4cc" },
    { id: "cherry", name: "Cherries", kind: "cherries", base: "#efe4cc", tie: "#b85a4a" },
    { id: "cocoa", name: "Walnut", kind: "wheat", base: "#8a5a3a", a: "#e6cc96", c: "#d4a843", tie: "#efe4cc", trim: "#efe4cc" },
  ];
  const BOWLS = [
    { id: "butter", name: "Mustard Glaze", c: "#d4a843", d: "#b8902f", l: "#e0bc63", batter: "#f2e6c8" },
    { id: "rose", name: "Madder Glaze", c: "#c98478", d: "#ad6a5f", l: "#d89a8f", batter: "#f2e6c8" },
    { id: "mint", name: "Sage Glaze", c: "#a3b58e", d: "#8a9c76", l: "#b9c9a6", batter: "#8a5a3a" },
    { id: "sky", name: "Dusty Blue", c: "#7d97b5", d: "#66809e", l: "#94acc7", batter: "#e2b3a8" },
    { id: "cream", name: "Cream and Indigo", c: "#efe4cc", d: "#d6c8a6", l: "#f5ecd6", batter: "#e6cc96", band: "#4f6688" },
    { id: "coral", name: "Terracotta", c: "#b87048", d: "#9e5c38", l: "#c98a62", batter: "#f2e6c8" },
  ];
  const TREATS = [
    { id: "buns", name: "Cinnamon Buns" }, { id: "pie", name: "Cherry Pie" }, { id: "donuts", name: "Donuts" },
    { id: "croissants", name: "Croissants" }, { id: "jar", name: "Cookie Jar" }, { id: "macarons", name: "Macarons" },
  ];
  // the valance over the window (the Bakery's awning slot)
  const AWNINGS = [
    // trim: each valance's own finish: lace scallops, pom-poms, an embroidered band, a star print, tassels, cross-stitch
    { id: "rose", name: "Madder Rose", c: "#c98478", d: "#ad6a5f", t: "#efe4cc", trim: "lace" }, { id: "mint", name: "Moss", c: "#7d8f55", d: "#687a44", t: "#e8a33a", trim: "pompom" },
    { id: "butter", name: "Mustard", c: "#d4a843", d: "#b8902f", t: "#b8643e", trim: "band" }, { id: "sky", name: "Dusty Blue", c: "#7d97b5", d: "#66809e", t: "#efe4cc", trim: "stars" },
    { id: "peach", name: "Rust", c: "#b8643e", d: "#9c5232", t: "#e8a33a", trim: "tassel" }, { id: "cream", name: "Linen", c: "#efe4cc", d: "#d6c8a6", t: "#d9574a", trim: "stitch" },
  ];
  // walls for a bakery: warm limewash first (Jaime: the teal sprig didn't suit a bakery), then wheat, tiles, plaster, panels, brick
  const WALLS = [
    { id: "lime", name: "Warm Limewash", kind: "plaster", b: "#d2b282", s: "#bd9b6b", l: "#e0c69a" },
    { id: "wheat", name: "Wheat Ears", kind: "wheat", b: "#cdb083", s: "#a88a5a", a: "#b8935e" },
    { id: "dado", name: "Tiles and Limewash", kind: "dado", b: "#d8bd92", s: "#c4a77a", l: "#e6d0a8", t: "#ece0c4", tl: "#f5ecd6", ts: "#dccfae", tg: "#b8a782", r: "#a8743f" },
    { id: "ochre", name: "Ochre Plaster", kind: "plaster", b: "#d4ad68", s: "#bf9655", l: "#e2c286" },
    { id: "olive", name: "Sage Panelling", kind: "panel", b: "#c9c4a0", s: "#b3ae8b", l: "#dbd6b6", p: "#8f9a63", pl: "#a4ae78", ps: "#7b8653" },
    { id: "creampanel", name: "Cream Panelling", kind: "panel", b: "#d2b282", s: "#bd9b6b", l: "#e0c69a", p: "#ddd0b0", pl: "#ece2c8", ps: "#bfae88" },
    { id: "oakpanel", name: "Honey Oak Panelling", kind: "panel", b: "#d2b282", s: "#bd9b6b", l: "#e0c69a", p: "#b07c4c", pl: "#c4925e", ps: "#8f6038" },
    { id: "walnutpanel", name: "Walnut Panelling", kind: "panel", b: "#d2b282", s: "#bd9b6b", l: "#e0c69a", p: "#7a4e34", pl: "#8c5e40", ps: "#5c3a26" },
    { id: "brick", name: "Old Brick", kind: "brick", b: "#b8643e", s: "#9e5434", l: "#c98a6a", m: "#c9b994" },
  ];
  const FLOORS = [
    { id: "terra", name: "Terracotta", kind: "tiles", a: "#c87e5c", b: "#b86f4e", l: "#d99a78", s: "#9e5a3e" },
    { id: "honey", name: "Honey Oak", kind: "planks", a: "#c48e58", b: "#b8824e", l: "#d8a874", s: "#a0703e" },
    { id: "walnut", name: "Walnut", kind: "planks", a: "#8a5a3a", b: "#7e5034", l: "#9e6c48", s: "#664028" },
    { id: "birch", name: "Weathered Boards", kind: "planks", a: "#a89a84", b: "#9c8e78", l: "#bdb09a", s: "#857864" },
    { id: "blue", name: "Stone Flags", kind: "flags", a: "#9aa2a0", b: "#8d9693", l: "#aeb6b2", s: "#6f7774" },
    { id: "rose", name: "Linen Tiles", kind: "tiles", a: "#e6d8b8", b: "#ddcfae", l: "#efe4cc", s: "#c4b48e" },
  ];
  const SHELVES = [
    { id: "oak", name: "Honey Oak", c: "#c48e58", d: "#a8743f", l: "#d8a874" }, { id: "cherry", name: "Weathered", c: "#a89a84", d: "#8f8270", l: "#bdb09a" },
    { id: "walnut", name: "Walnut", c: "#8a5a3a", d: "#74482d", l: "#9e6c48" }, { id: "white", name: "Painted Linen", c: "#efe4cc", d: "#d0c19c", l: "#f5ecd6" },
    { id: "mint", name: "Painted Sage", c: "#a3af8b", d: "#8a9676", l: "#b9c4a0" },
  ];
  const OVENS = [
    { id: "brick", name: "Brick Oven", kind: "dome", c: "#b8643e", d: "#9e5434", l: "#c98a6a", m: "#c9b994" },
    { id: "stone", name: "Stone Oven", kind: "dome", c: "#a89a84", d: "#8f8270", l: "#bdb09a", m: "#7c7466" },
    { id: "enamel", name: "Indigo Enamel", kind: "box", c: "#4f6688", d: "#425777", l: "#6a7fa0" },
    { id: "butter", name: "Mustard Enamel", kind: "box", c: "#d4a843", d: "#b8902f", l: "#e0bc63" },
    { id: "mint", name: "Sage Enamel", kind: "box", c: "#a3af8b", d: "#8a9676", l: "#b9c4a0" },
    { id: "rose", name: "Cream Enamel", kind: "box", c: "#ece0c4", d: "#d0c19c", l: "#f5ecd6" },
  ];
  // Rosie's own designs (the Dress-Up Closet's teapot looks for Rosie: dress-up/js/closet.js), on a plain shelf teapot
  // each pot: pt body, sh its shade, ld lid, kn knob, tr the trim lines, band the hem's glaze, m the motif (mc its colour)
  const TEAPOTS = [
    { id: "berries", name: "Strawberry Patch", pt: "#f5ecd6", sh: "#e2d3b4", ld: "#b85a4a", kn: "#7d8f55", tr: "#c9a050", band: "#a3b58e", m: "berry" },
    { id: "pink", name: "Rosebud Pink", pt: "#f5ecd6", sh: "#e2d3b4", ld: "#d9a0a0", kn: "#c9a050", tr: "#c9a050", band: "#dfaaa6", m: "garland", mc: "#d9928c" },
    { id: "butter", name: "Rosebud Butter", pt: "#ecd9a0", sh: "#d6be7c", ld: "#f5ecd6", kn: "#c98478", tr: "#c9a050", band: "#f5ecd6", m: "buds", mc: "#d9928c" },
    { id: "blue", name: "Butter and Blue", pt: "#f5ecd6", sh: "#e2d3b4", ld: "#7d97b5", kn: "#e0c26a", tr: "#4f6688", band: "#7d97b5", m: "willow", mc: "#e0c26a" },
    { id: "peach", name: "Peach and Sage", pt: "#eec3a6", sh: "#d9a888", ld: "#a3b58e", kn: "#eec3a6", tr: "#7d8f55", band: "#a3b58e", m: "vine", mc: "#f5ecd6" },
    { id: "hearts", name: "Mint Hearts", pt: "#d4e6cc", sh: "#b8d0ae", ld: "#e0c26a", kn: "#c98478", tr: "#c9a050", band: "#f5ecd6", m: "heart", mc: "#d9928c" },
  ];
  // The Usual's tea tins (house/js/tea-tin-art.js), three to a set
  const TINSETS = [
    { id: "merchant", name: "Tea Merchant", body: "#f9efd9", t: [{ lid: "blue", shape: "round", motif: "leaf" }, { lid: "green", shape: "square", motif: "twin" }, { lid: "coral", shape: "scallop", motif: "flower" }] },
    { id: "rose", name: "Rose Garden", body: "#f3ddd2", t: [{ lid: "pink", shape: "scallop", motif: "heart" }, { lid: "coral", shape: "round", motif: "flower" }, { lid: "pink", shape: "square", motif: "star", bow: 1 }] },
    { id: "sunny", name: "Sunny Morning", body: "#f5e4b0", t: [{ lid: "butter", shape: "round", motif: "star" }, { lid: "green", shape: "scallop", motif: "leaf" }, { lid: "butter", shape: "square", motif: "flower" }] },
    { id: "cocoa", name: "Cocoa and Cream", body: "#7a4e34", t: [{ lid: "cocoa", shape: "square", motif: "bean" }, { lid: "pink", shape: "round", motif: "heart" }, { lid: "cocoa", shape: "scallop", motif: "leaf" }] },
    { id: "evening", name: "Evening Blend", body: "#d6dbe4", t: [{ lid: "blue", shape: "scallop", motif: "star", bow: 1 }, { lid: "coral", shape: "square", motif: "heart" }, { lid: "blue", shape: "round", motif: "twin" }] },
  ];

  // The Usual's tin, copied from house/js/tea-tin-art.js (tinParts and the bits it uses), so this room can draw tins
  // without loading that game's art file 
  const tinParts = (() => {
    const O = INK;
  const LID = { blue: "#2f4479", coral: "#ae4650", butter: "#ebc452", green: "#3f7758", pink: "#e6adb0", cocoa: "#b88a56" };
  const GOLD = "#e0b040", BRASS = "#e0b040", BRASS2 = "#b98528", LEAF = "#5f9160", STAR = "#ebc452", HEART = "#c8505c";
  const BODY = "#f9efd9", LABEL = "#fff8e8";
  const star5 = (cx, cy, r, ri = r * 0.48) => { let d = ""; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? ri : r; d += (i ? "L" : "M") + (cx + q * Math.cos(a)).toFixed(2) + " " + (cy + q * Math.sin(a)).toFixed(2); } return d + "Z"; };
  // the leaf both tea games share (the Tile Garden style leaf, as the sister game draws it)
  const leaf = (x, y, rot, sc) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${sc})"><path d="M-6,4.5 C-7,-4 0,-7.5 6.5,-6.5 C7.5,1 3,6.5 -6,4.5 Z" fill="${LEAF}" stroke="${O}" stroke-width="${(1.5 / sc).toFixed(2)}"/><path d="M-4,3 L4,-4" stroke="${O}" stroke-width="${(1.1 / sc).toFixed(2)}" stroke-linecap="round" opacity=".55"/></g>`;
  // the label pictures, drawn about a centre of 0,0 and no wider than 20
  const MOTIF = {
    leaf: () => leaf(0, 0.4, 0, 1.55),
    twin: () => leaf(-4.4, 2.6, -38, 1.02) + leaf(4.6, -1.6, 14, 1.02),
    flower: () => [0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-5.2" rx="3.1" ry="4.1" fill="#fffaf3" stroke="${O}" stroke-width="1.3" transform="rotate(${a})"/>`).join("") + `<circle r="2.9" fill="${STAR}" stroke="${O}" stroke-width="1.3"/>`,   // the house flower
    dot: () => `<circle r="6.6" fill="${LID.coral}" stroke="${O}" stroke-width="1.6"/>`,
    // a cocoa bean (the Cocoa and Cream tin; a lone dot read as nothing)
    bean: () => `<g transform="rotate(-28)"><ellipse rx="6.4" ry="9.6" fill="#8a5a3a" stroke="${O}" stroke-width="1.6"/><path d="M0,-8 C-2.6,-3 2.6,3 0,8" fill="none" stroke="#e6cc96" stroke-width="1.5" stroke-linecap="round"/></g>`,
    star: () => `<path d="${star5(0, 0.6, 9.6)}" fill="${STAR}" stroke="${O}" stroke-width="1.5"/>`,
    heart: () => `<path transform="translate(-10.8 -11.2) scale(.9)" d="M12 20.2C6 16.4 3.4 13.4 3.4 10a4.3 4.3 0 0 1 8.6-1.4A4.3 4.3 0 0 1 20.6 10c0 3.4-2.6 6.4-8.6 10.2Z" fill="${HEART}" stroke="${O}" stroke-width="1.7"/>`,
  };
  const scallop = (() => { const R = 14.6, r = 6.1, p = []; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; p.push([(R * Math.cos(a)).toFixed(2), (R * Math.sin(a)).toFixed(2)]); } return "M" + p[0].join(" ") + p.slice(1).concat([p[0]]).map((q) => `A${r} ${r} 0 0 1 ${q.join(" ")}`).join("") + "Z"; })();
  const LABELS = {
    round: `<circle r="16.5" fill="${GOLD}" stroke="${O}" stroke-width="2"/><circle r="13.4" fill="${LABEL}"/>`,
    square: `<rect x="-15.5" y="-15.5" width="31" height="31" rx="3.5" fill="${GOLD}" stroke="${O}" stroke-width="2"/><rect x="-12.4" y="-12.4" width="24.8" height="24.8" rx="2" fill="${LABEL}"/>`,   // crisp corners, so it never reads as round
    scallop: `<path d="${scallop}" fill="${GOLD}" stroke="${O}" stroke-width="2"/><path d="${scallop}" fill="${LABEL}" transform="scale(.82)"/>`,
  };
  // one tin, standing on 0,0 (x from -30.5 to 30.5, the lid's top at -71). Each part has a class, for the hint wiggle
  // and the lid pop: t-lid, t-band, t-label, t-motif, t-bow.
  function tinParts(t) {
    const lid = LID[t.lid] || LID.blue, band = LID[t.band] || lid;
    return `<g stroke-linejoin="round" stroke-linecap="round">` +
      `<rect x="-28" y="-58" width="56" height="58" rx="8" fill="${t.body || BODY}"/><path d="M14,-56 H20 C24,-56 26,-54 26,-50 V-8 C26,-4 24,-2 20,-2 H14Z" fill="#3a2a1a" opacity=".08"/>` +
      `<g class="t-band"><rect x="-27" y="-13.5" width="54" height="7.5" fill="${band}"/></g>` +
      `<rect x="-28" y="-58" width="56" height="58" rx="8" fill="none" stroke="${O}" stroke-width="2.4"/>` +
      `<g transform="translate(0 -33)"><g class="t-label">${LABELS[t.shape] || LABELS.round}</g><g class="t-motif">${(MOTIF[t.motif] || MOTIF.leaf)()}</g></g>` +
      `<g class="t-lid"><rect x="-30.5" y="-71" width="61" height="16" rx="6" fill="${lid}" stroke="${O}" stroke-width="2.4"/><path d="M-24,-59.6 H24" stroke="${t.lid === "butter" ? "#fffaf3" : GOLD}" stroke-width="2" fill="none"/>` +
      (t.bow ? `<g class="t-bow" stroke="${O}" stroke-width="1.5" fill="#fffaf3"><path d="M0,-57.6 L-8.2,-62.2 V-53Z"/><path d="M0,-57.6 L8.2,-62.2 V-53Z"/><circle cx="0" cy="-57.6" r="2.4"/></g>` : "") + `</g></g>`;
  }
    return tinParts;
  })();
  const tinSet = (o, x, y, k = .32, gap = 21) => o.t.map((t, i) => `<g transform="translate(${x + (i - 1) * gap} ${y}) scale(${k})">${tinParts(Object.assign({ body: o.body }, t))}</g>`).join("");

  // Rosie's teapot shapes (spot-of-tea/js/rosie.js), drawn in her 200 x 250 space: no face, it's a teapot on a shelf
  const RB = "M100,96 C152,96 178,126 178,166 C178,208 148,232 100,232 C52,232 22,208 22,166 C22,126 48,96 100,96 Z";
  const RSPOUT = "M40,178 C22,172 14,152 8,128 C6,120 14,115 19,121 C27,138 34,146 46,148 Z";
  const RLID = "M60,100 C60,76 80,64 100,64 C120,64 140,76 140,100 Z", RRIM = "M52,96 C52,90 58,88 64,88 H136 C142,88 148,90 148,96 C148,102 142,104 136,104 H64 C58,104 52,102 52,96 Z";
  const RHANDLE = "M166,132 C196,124 206,180 172,196";
  const rberry = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0,-6 C7,-8 11,-3 10,3 C9,8 4,12 0,14 C-4,12 -9,8 -10,3 C-11,-3 -7,-8 0,-6 Z" fill="#c4554a"/>` +
    `<g fill="#f2d890"><circle cx="-4" cy="1" r="1.3"/><circle cx="3" cy="-1" r="1.3"/><circle cx="0" cy="6" r="1.3"/></g><path d="M-7,-6 L-2,-4 L0,-9 L2,-4 L7,-6 L4,-2 Q0,0 -4,-2 Z" fill="#6e9a52"/></g>`;
  // a rosebud: two leaves and a round bud with a pale swirl
  const rrose = (x, y, k, c) => `<g transform="translate(${x} ${y}) scale(${k})"><ellipse cx="-11" cy="2" rx="6" ry="3.4" fill="#7d9a5e" transform="rotate(-30 -11 2)"/><ellipse cx="11" cy="2" rx="6" ry="3.4" fill="#7d9a5e" transform="rotate(30 11 2)"/>` +
    `<circle r="8" fill="${c}"/><path d="M-3,-1 C-3,-5 4,-5 4,0 C4,4 -2,5 -4,2" fill="none" stroke="#f5ecd6" stroke-width="2.4" stroke-linecap="round"/></g>`;
  // a cabbage rose (the house teapot's): a scalloped bloom with a darker swirl
  const rcab = (x, y, r, c) => { let d = ""; for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 - Math.PI / 2, a2 = (i + 1) / 6 * Math.PI * 2 - Math.PI / 2, am = (a + a2) / 2;
      if (!i) d += `M${f1(x + Math.cos(a) * r * .86)},${f1(y + Math.sin(a) * r * .86)}`; d += ` Q${f1(x + Math.cos(am) * r * 1.22)},${f1(y + Math.sin(am) * r * 1.22)} ${f1(x + Math.cos(a2) * r * .86)},${f1(y + Math.sin(a2) * r * .86)}`; }
    return `<path d="${d}Z" fill="${c}" stroke="${INK}" stroke-width="3"/><path d="M${f1(x - r * .1)},${f1(y + r * .05)} C${f1(x - r * .55)},${f1(y - r * .45)} ${f1(x + r * .5)},${f1(y - r * .6)} ${f1(x + r * .45)},${f1(y + r * .05)} C${f1(x + r * .4)},${f1(y + r * .55)} ${f1(x - r * .55)},${f1(y + r * .6)} ${f1(x - r * .62)},${f1(y - r * .05)}" fill="none" stroke="#9a5a50" stroke-width="${f1(r * .2)}" stroke-linecap="round"/>`; };
  const rleaf = (x, y, rot, k = 1, c = "#7d9a5e") => `<path d="M0,0 C6,-7 16,-7 22,0 C16,6 6,6 0,0Z" fill="${c}" stroke="${INK}" stroke-width="2.6" transform="translate(${x} ${y}) rotate(${rot}) scale(${k})"/>`;
  const rheart = (x, y, k, c) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0,9 C-14,0 -9,-12 0,-5 C9,-12 14,0 0,9Z" fill="${c}"/></g>`;
  // the motif across the body (drawn inside the body's clip)
  function potMotif(o) {
    const MOT = [[56, 136], [144, 136], [100, 122], [40, 178], [160, 178], [100, 168], [70, 204], [130, 204]];
    if (o.m === "berry") return MOT.map(([mx, my]) => rberry(mx, my, 1.25)).join("");
    if (o.m === "heart") return MOT.map(([mx, my]) => rheart(mx, my, 1.15, o.mc)).join("");
    if (o.m === "rose") return MOT.map(([mx, my]) => rrose(mx, my, 1, o.mc)).join("");
    // buds: a garland of rosebuds on a looping stem round the shoulder, the body plain below
    if (o.m === "buds") return `<path d="M20,132 C40,150 60,150 80,138 C90,132 110,132 120,138 C140,150 160,150 180,132" fill="none" stroke="#7d9a5e" stroke-width="3.4" stroke-linecap="round"/>` +
      [[34, 140, .7], [62, 146, .85], [100, 134, 1.05], [138, 146, .85], [166, 140, .7]].map(([mx, my, k]) => rrose(mx, my, k, o.mc)).join("");
    // a garland: three big cabbage roses with leaves across the belly, a gold line above and below
    if (o.m === "garland") return `<path d="M20,146 Q100,128 180,146 M20,196 Q100,214 180,196" fill="none" stroke="${o.tr}" stroke-width="4"/>` +
      rleaf(70, 172, 160) + rleaf(130, 172, 20) + rleaf(36, 168, 190, .8) + rleaf(164, 168, -10, .8) + rcab(100, 170, 19, o.mc) + rcab(52, 170, 13, o.mc) + rcab(148, 170, 13, o.mc);
    // willow: a dusty blue belt with a pale lattice, butter buds above it
    if (o.m === "willow") { let z = "M20,170"; for (let i = 0; i < 8; i++) z += ` Q${25 + i * 20},158 ${30 + i * 20},170 T${40 + i * 20},170`;
      return `<path d="M20,152 Q100,140 180,152 V190 Q100,202 20,190Z" fill="#7d97b5"/><path d="${z}" fill="none" stroke="#c8d4e0" stroke-width="3"/>` +
        `<path d="M20,152 Q100,140 180,152 M20,190 Q100,202 180,190" fill="none" stroke="${o.tr}" stroke-width="4"/>` + [[60, 126], [100, 118], [140, 126]].map(([mx, my]) => rrose(mx, my, .9, o.mc)).join(""); }
    // vine: a sage vine winding round the belly, leaves on it and cream blossoms
    if (o.m === "vine") return `<path d="M14,170 C40,140 60,200 100,170 C140,140 160,200 190,168" fill="none" stroke="#7d8f55" stroke-width="4" stroke-linecap="round"/>` +
      rleaf(36, 160, -60, .8, "#a3b58e") + rleaf(62, 178, 40, .8, "#a3b58e") + rleaf(118, 160, -60, .8, "#a3b58e") + rleaf(146, 178, 40, .8, "#a3b58e") +
      [[48, 150], [100, 170], [156, 150], [76, 210], [128, 128]].map(([mx, my]) => [0, 72, 144, 216, 288].map((ang) => `<ellipse cx="${mx}" cy="${my - 6}" rx="4.4" ry="6" fill="${o.mc}" transform="rotate(${ang} ${mx} ${my})"/>`).join("") + `<circle cx="${mx}" cy="${my}" r="3.6" fill="#d4a843"/>`).join("");
    return "";
  }
  function teapot(o, pid, x, y, k = .27, steam = "") {
    const band = `<path d="M0,214 Q10,206 20,214 Q30,206 40,214 Q50,206 60,214 Q70,206 80,214 Q90,206 100,214 Q110,206 120,214 Q130,206 140,214 Q150,206 160,214 Q170,206 180,214 Q190,206 200,214 V240 H0 Z" fill="${o.band}"/>`;
    const sw = 1.8 / k;
    return `<g transform="translate(${x - 100 * k} ${y - 246 * k}) scale(${k})">` + steam +
      `<path d="${RHANDLE}" fill="none" stroke="${INK}" stroke-width="26" stroke-linecap="round"/><path d="${RHANDLE}" fill="none" stroke="${o.pt}" stroke-width="12" stroke-linecap="round"/>` +
      `<path d="${RSPOUT}" fill="${o.pt}" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/><path d="M30,166 C22,158 18,146 14,128" fill="none" stroke="${o.sh}" stroke-width="5" stroke-linecap="round"/>` +
      // the foot ring under the body
      `<path d="M64,224 L58,246 H142 L136,224Z" fill="${o.sh}" stroke="${INK}" stroke-width="${sw * .9}" stroke-linejoin="round"/><path d="M62,238 H138" stroke="${o.tr}" stroke-width="4"/>` +
      `<defs><clipPath id="${pid}"><path d="${RB}"/></clipPath></defs><path d="${RB}" fill="${o.pt}"/><g clip-path="url(#${pid})">` +
      // the shade on the far side, then the motif, the hem glaze and its gold line, and a shine
      `<path d="M150,100 C196,130 196,214 120,240 H200 V90Z" fill="${o.sh}"/>${potMotif(o)}${band}<path d="M0,210 Q100,226 200,210" fill="none" stroke="${o.tr}" stroke-width="4"/>` +
      `<path d="M40,150 C34,170 38,190 50,206" fill="none" stroke="#fffaf0" stroke-width="9" stroke-linecap="round" opacity=".7"/></g>` +
      `<path d="${RB}" fill="none" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/>` +
      `<path d="${RLID}" fill="${o.ld}" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/><path d="M76,88 C78,78 86,72 96,70" fill="none" stroke="#fffaf0" stroke-width="5" stroke-linecap="round" opacity=".55"/>` +
      `<circle cx="100" cy="58" r="11" fill="${o.kn}" stroke="${INK}" stroke-width="${sw * .9}"/>` +
      `<path d="${RRIM}" fill="${o.ld}" stroke="${INK}" stroke-width="${sw * .9}" stroke-linejoin="round"/><path d="M60,96 H140" stroke="${o.tr}" stroke-width="3.4" stroke-linecap="round"/></g>`;
  }

  // ---------- drawing bits ----------
  const WOOD = { c: "#8a5a3a", d: "#74482d", l: "#9e6c48" }, HONEY = { c: "#c48e58", d: "#a8743f", l: "#d8a874" };
  const FRAME = { c: "#e6d8b8", d: "#c9b994", l: "#f5ecd6" };
  // the fabric patterns (aprons); k scales them for the picker tiles
  function pattern(id, p, k = 1) {
    const t = (n) => f1(n * k), open = (sz) => `<pattern id="${id}" width="${t(sz)}" height="${t(sz)}" patternUnits="userSpaceOnUse"><rect width="${t(sz)}" height="${t(sz)}" fill="${p.base}"/>`;
    const sprig = (x, y) => `<path d="M${t(x)},${t(y + 4)} C${t(x)},${t(y + 1)} ${t(x + 1)},${t(y - 1)} ${t(x + 3)},${t(y - 3)}" fill="none" stroke="${p.a}" stroke-width="${t(1.2)}" stroke-linecap="round"/><path d="M${t(x + 3)},${t(y - 3)} c${t(-2)},${t(-2)} ${t(-1)},${t(-5)} ${t(1.5)},${t(-4.5)} c${t(1.5)},${t(-1.5)} ${t(3.5)},${t(.5)} ${t(2)},${t(2.5)}Z" fill="${p.c}"/>`;
    const dia = (x, y) => `<path d="M${t(x)},${t(y - 4)} L${t(x + 3)},${t(y)} L${t(x)},${t(y + 4)} L${t(x - 3)},${t(y)}Z" fill="${p.a}"/>`;
    const ch = (x, y) => `<path d="M${t(x - 3)},${t(y)} C${t(x - 2)},${t(y - 5)} ${t(x + 1)},${t(y - 7)} ${t(x + 4)},${t(y - 8)} M${t(x + 4)},${t(y)} V${t(y - 8)}" fill="none" stroke="#5d8a50" stroke-width="${t(1.2)}" stroke-linecap="round"/><circle cx="${t(x - 3)}" cy="${t(y + 1.5)}" r="${t(2.8)}" fill="#b85a4a"/><circle cx="${t(x + 4)}" cy="${t(y + 2)}" r="${t(2.8)}" fill="#b85a4a"/>`;
    if (p.kind === "sprig") return open(22) + sprig(6, 8) + sprig(17, 19) + `</pattern>`;
    if (p.kind === "diamonds") return open(16) + dia(4, 4) + dia(12, 12) + `</pattern>`;
    if (p.kind === "cherries") return open(26) + ch(7, 9) + ch(20, 22) + `</pattern>`;
    // a wheat ear: a stalk with plump grains either side, in cream with a mustard tip, and a little dot between
    const wheat = (x, y) => `<path d="M${t(x)},${t(y + 6)} V${t(y - 6)}" stroke="${p.a}" stroke-width="${t(1.1)}" stroke-linecap="round"/>` +
      [-4, -1, 2].map((dy) => `<ellipse cx="${t(x - 1.7)}" cy="${t(y + dy)}" rx="${t(1.4)}" ry="${t(2.3)}" transform="rotate(-30 ${t(x - 1.7)} ${t(y + dy)})" fill="${p.a}"/><ellipse cx="${t(x + 1.7)}" cy="${t(y + dy)}" rx="${t(1.4)}" ry="${t(2.3)}" transform="rotate(30 ${t(x + 1.7)} ${t(y + dy)})" fill="${p.a}"/>`).join("") +
      `<ellipse cx="${t(x)}" cy="${t(y - 6.6)}" rx="${t(1.3)}" ry="${t(2.2)}" fill="${p.c}"/>`;
    if (p.kind === "wheat") return open(32) + wheat(8, 10) + wheat(24, 26) + `<circle cx="${t(24)}" cy="${t(8)}" r="${t(1.2)}" fill="${p.c}"/><circle cx="${t(8)}" cy="${t(26)}" r="${t(1.2)}" fill="${p.c}"/></pattern>`;
    return open(20) + `</pattern>`;
  }

  // the oven, on the floor from x 12 to 148, its foot at y 424: a domed brick or stone oven, or an enamel range on legs
  function oven(o, api, anim) {
    const fire = (cx, by) => `<g class="${anim}rm-flame"><path d="M${cx - 14},${by} C${cx - 20},${by - 9} ${cx - 15},${by - 19} ${cx - 8},${by - 24} C${cx - 8},${by - 15} ${cx - 3},${by - 17} ${cx - 1},${by - 26} C${cx + 7},${by - 19} ${cx + 11},${by - 9} ${cx + 5},${by}Z" fill="#e8a33a"/>` +
      `<path d="M${cx - 9},${by} C${cx - 12},${by - 5} ${cx - 9},${by - 10} ${cx - 5},${by - 14} C${cx - 3},${by - 9} ${cx},${by - 7} ${cx + 2},${by}Z" fill="#d9574a"/></g>` +
      `<path d="M${cx + 8},${by} L${cx + 34},${by} M${cx + 12},${by - 5} L${cx + 30},${by - 5}" stroke="#74482d" stroke-width="3.2" stroke-linecap="round"/>`;
    if (o.kind === "dome") {
      const id = api.uid("ovn"), D = "M14,350 C14,284 42,252 80,252 C118,252 146,284 146,350Z", brick = o.id === "brick";
      let tex = "";
      if (brick) for (let y = 254, r = 0; y < 352; y += 13, r++) for (let x = 8 - (r % 2) * 12, c = 0; x < 150; x += 24, c++) { const v = hash(r, c); tex += `<rect x="${x + 1}" y="${y + 1}" width="22" height="11" rx="1.5" fill="${v > .7 ? o.l : v < .25 ? o.d : o.c}"/>`; }
      else [[30, 300, 14, 10], [58, 274, 16, 11], [96, 272, 17, 11], [126, 300, 13, 10], [24, 330, 12, 11], [50, 306, 15, 10], [110, 308, 15, 10], [134, 334, 10, 12], [78, 290, 14, 9]]
        .forEach(([cx, cy, rx, ry], i) => { // a fieldstone: an irregular, flat-faced shape with a mortar edge, never an oval
          let d = ""; for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2 + i, w = .82 + .26 * hash(i + 2, k + 7); d += (k ? " L" : "M") + f1(cx + Math.cos(a) * rx * w) + "," + f1(cy + Math.sin(a) * ry * w); }
          tex += `<path d="${d}Z" fill="${i % 3 ? o.c : o.l}" stroke="${o.d}" stroke-width="1.2" stroke-linejoin="round"/>`; });
      // on the Old Brick wall the brick oven stands in a limewashed alcove, so it never melts into the wall's bricks
      const alcove = brick && api.pick && (api.pick("wall") || {}).id === "brick" ? `<path d="M2,424 V262 C2,234 34,218 80,218 C126,218 158,234 158,262 V424Z" fill="#e6d6b6" ${S(2)}/><path d="M8,424 V264 C8,238 36,225 80,225" fill="none" stroke="#f2e6cc" stroke-width="3" stroke-linecap="round"/>` +
        `<path d="M18,290 h12 M130,300 h12 M14,330 h10 M136,262 h10" stroke="#cfbf9c" stroke-width="1.4" stroke-linecap="round"/>` : "";
      return alcove + `<defs><clipPath id="${id}"><path d="${D}"/></clipPath></defs>` +
        `<rect x="68" y="226" width="22" height="30" fill="${o.d}" ${S(1.8)}/>` + [234, 242, 250].map((yy, i) => `<path d="M69,${yy} H89 M${i % 2 ? 74 : 79},${yy - 8} V${yy}" stroke="${o.c}" stroke-width="1.2" opacity=".8"/>`).join("") +
        `<rect x="82" y="227" width="7" height="28" fill="#3a2a1a" opacity=".18"/><rect x="64" y="220" width="30" height="8" rx="1.5" fill="${o.c}" ${S(1.6)}/><path d="M66,223 H92" stroke="${o.l}" stroke-width="1.4" stroke-linecap="round"/><rect x="66" y="227.5" width="26" height="2" fill="#3a2a1a" opacity=".2"/>` +
        `<path d="${D}" fill="${o.m}"/><g clip-path="url(#${id})">${tex}<path d="M106,250 C140,262 150,300 150,352 H118 C118,310 112,276 96,256Z" fill="#3a2a1a" opacity=".16"/></g><path d="${D}" fill="none" ${S(2.2)}/>` +
        `<rect x="12" y="346" width="136" height="78" fill="${o.c}" ${S(2.2)}/><path d="M12,346 H148 V352 H12Z" fill="${o.l}" ${S(1.6)}/><rect x="120" y="352" width="28" height="72" fill="#3a2a1a" opacity=".14"/>` +
        // the mouth's arch of wedge bricks, then the dark mouth, the fire on a bed of embers
        `<path d="M39,340 V312 C39,287 58,276 80,276 C102,276 121,287 121,312 V340" fill="none" stroke="${INK}" stroke-width="13"/><path d="M39,340 V312 C39,287 58,276 80,276 C102,276 121,287 121,312 V340" fill="none" stroke="${o.l}" stroke-width="10"/>` +
        [-80, -55, -30, -5, 20, 45, 70].map((dg) => { const a = (dg - 90) * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a); return `<path d="M${f1(80 + 36 * ca)},${f1(312 + 31 * sa)} L${f1(80 + 46 * ca)},${f1(312 + 40 * sa)}" stroke="${o.d}" stroke-width="1.3"/>`; }).join("") +
        `<path d="M34,326 H44 M116,326 H126" stroke="${o.d}" stroke-width="1.3"/>` +
        `<path d="M44,340 V312 C44,292 60,282 80,282 C100,282 116,292 116,312 V340Z" fill="#3a2a1a" ${S(1.8)}/><path d="M50,340 V316 C50,300 62,290 80,290" fill="none" stroke="#5a3e2a" stroke-width="3"/>` + fire(70, 338) + `<path d="M54,338 C56,333 62,332 66,335 C70,331 78,331 82,335 C86,332 94,332 98,337Z" fill="#8a3a2a"/><path d="M60,337 q3,-3 6,0 M76,336 q3,-3 6,0 M88,337 q3,-3 5,0" fill="none" stroke="#e8a33a" stroke-width="1.6" stroke-linecap="round"/>` +
        `<rect x="34" y="338" width="92" height="9" rx="1.5" fill="${o.m}" ${S(1.6)}/>` +
        `<path d="M40,424 V394 C40,380 120,380 120,394 V424Z" fill="#3a2a1a" ${S(1.8)}/>` +
        [[58, 412], [80, 412], [102, 412], [69, 398], [91, 398]].map(([lx, ly], i) => { const a = [20, 140, 260, 80, 200][i] * Math.PI / 180, cr = (r) => `${f1(lx + r * Math.cos(a))},${f1(ly + r * Math.sin(a))}`;
          // a cut log end: rough bark round the edge, pale wood, growth rings slightly off centre, a crack
          return `<path d="M${lx - 9.6},${ly} C${lx - 10},${ly - 6} ${lx - 5},${ly - 10.2} ${lx + .6},${ly - 9.8} C${lx + 6},${ly - 10} ${lx + 10.2},${ly - 5} ${lx + 9.6},${ly + .6} C${lx + 10},${ly + 6} ${lx + 5},${ly + 10} ${lx - .4},${ly + 9.8} C${lx - 6},${ly + 10.2} ${lx - 9.8},${ly + 5.4} ${lx - 9.6},${ly}Z" fill="#6e4630" ${S(1.5)}/>` +
            `<circle cx="${lx}" cy="${ly}" r="7" fill="#d8a874"/><circle cx="${f1(lx + .8)}" cy="${f1(ly - .4)}" r="4.6" fill="none" stroke="#b8824e" stroke-width="1"/><circle cx="${f1(lx + 1.2)}" cy="${f1(ly - .6)}" r="2.2" fill="none" stroke="#b8824e" stroke-width="1"/>` +
            `<path d="M${cr(1.6)} L${cr(6.6)}" stroke="#8a5a3a" stroke-width="1.1" stroke-linecap="round"/><path d="M${lx - 8.4},${ly - 2} l-1.4,1 M${lx + 6},${ly - 7.6} l1,-1.4" stroke="#4a3424" stroke-width="1" stroke-linecap="round"/>`; }).join("");
    }
    // the enamel range: a raised backguard with a little clock, then the hob, the body with a shine, and a chrome rail
    return `<path d="M20,250 V232 C20,226 24,224 30,224 H130 C136,224 140,226 140,232 V250Z" fill="${o.c}" ${S(1.8)}/><path d="M24,247 V233 C24,229 26,228 30,228 H52" fill="none" stroke="${o.l}" stroke-width="2" stroke-linecap="round"/>` +
      `<circle cx="80" cy="237" r="8" fill="#f5ecd6" ${S(1.5)}/><path d="M80,237 V232 M80,237 L83.4,239" stroke="${INK}" stroke-width="1.3" stroke-linecap="round"/><circle cx="80" cy="237" r="8" fill="none" stroke="#c9a050" stroke-width="1.4"/>` +
      `<path d="M24,408 L22,424 M136,408 L138,424" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M24,408 L22,424 M136,408 L138,424" stroke="#4a4a48" stroke-width="2.4" stroke-linecap="round"/>` +
      `<path d="M14,262 L20,250 H140 L146,262Z" fill="${o.l}" ${S(1.8)}/><ellipse cx="50" cy="256" rx="14" ry="3" fill="#4a4a48"/><ellipse cx="106" cy="256" rx="14" ry="3" fill="#4a4a48"/>` +
      // a copper kettle standing on the right burner (drawn over the hob, its foot on the burner)
      `<g transform="translate(0 8)"><ellipse cx="106" cy="250" rx="13" ry="2.4" fill="#3a2a1a" opacity=".25"/><path d="M92,250 C88,232 124,232 120,250Z" fill="#b87048" ${S(1.6)}/><path d="M113,236 C118,240 119,246 117,250 H120 C122,244 120,238 116,235Z" fill="#3a2a1a" opacity=".14"/><path d="M96,236 C98,224 114,224 116,236" fill="none" ${S(1.8)}/><path d="M120,246 L132,238" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><path d="M120,246 L132,238" stroke="#b87048" stroke-width="1.8" stroke-linecap="round"/><path d="M96,240 Q100,236 104,238" stroke="#d8a874" stroke-width="1.6" fill="none" stroke-linecap="round"/><ellipse cx="106" cy="233.6" rx="5" ry="1.6" fill="#c98a5a" ${S(1.1)}/></g>` +
      `<rect x="14" y="262" width="132" height="148" rx="3" fill="${o.c}" ${S(2.2)}/><rect x="16" y="264" width="6" height="144" fill="${o.l}"/><rect x="132" y="264" width="12" height="144" fill="${o.d}"/>` +
      [40, 62, 84, 106].map((x) => `<circle cx="${x}" cy="274" r="3.4" fill="#c9a050" ${S(1.3)}/>`).join("") +
      `<rect x="30" y="284" width="100" height="5" rx="2.5" fill="#c9a050" ${S(1.4)}/>` +
      `<rect x="26" y="292" width="108" height="76" rx="3" fill="${o.d}" ${S(1.7)}/><rect x="38" y="302" width="84" height="44" rx="2" fill="#3a2a1a" ${S(1.4)}/>` +
      `<ellipse cx="64" cy="336" rx="15" ry="8" fill="#c98a52" ${S(1.3)}/><ellipse cx="96" cy="337" rx="13" ry="7" fill="#d8a874" ${S(1.3)}/><path d="M58,334 l6,-3 M90,335 l6,-3" stroke="#8a5a3a" stroke-width="1.4" stroke-linecap="round"/>` +
      `<path d="M42,306 L52,306 L42,318Z" fill="#e8f2ee" opacity=".35"/>` +
      `<rect x="26" y="376" width="108" height="26" rx="3" fill="${o.d}" ${S(1.6)}/><rect x="66" y="386" width="28" height="5" rx="2.5" fill="#c9a050" ${S(1.3)}/>` +
      `<path d="M18,300 V404" stroke="${o.l}" stroke-width="3" stroke-linecap="round" opacity=".7"/><rect x="10" y="368" width="140" height="5" rx="2.5" fill="#efe4cc" ${S(1.3)}/><path d="M14,369.6 H60" stroke="#fffaf0" stroke-width="1.2" stroke-linecap="round"/>`;
  }

  // the valance over the window: a gathered pelmet on a brass rod, three soft swags with a braid along the hem
  function awning(o, x = 8, w = 142, y = 58) {
    const sw = w / 3; let hem = `M${x},${y + 18}`;
    for (let i = 0; i < 3; i++) hem += ` C${f1(x + i * sw + sw * .25)},${y + 30} ${f1(x + i * sw + sw * .75)},${y + 30} ${f1(x + (i + 1) * sw)},${y + 18}`;
    let folds = ""; for (let i = 1; i < 9; i++) { const fx = x + i * w / 9; folds += `<path d="M${f1(fx)},${y + 4} V${y + 20}" stroke="${o.d}" stroke-width="1.6" stroke-linecap="round"/>`; }
    // a point on swag i's hem at t (0..1 across it)
    const hp = (i, t) => { const u = 1 - t, X = u * u * u * (x + i * sw) + 3 * u * u * t * (x + i * sw + sw * .25) + 3 * u * t * t * (x + i * sw + sw * .75) + t * t * t * (x + (i + 1) * sw), Y = (u * u * u + t * t * t) * (y + 18) + 3 * u * t * (y + 30); return [X, Y]; };
    let tr = "";
    if (o.trim === "lace") for (let i = 0; i < 3; i++) for (let j = 0; j < 7; j++) { const [px, py] = hp(i, (j + .5) / 7); tr += `<circle cx="${f1(px)}" cy="${f1(py + 1.4)}" r="2.6" fill="${o.t}" ${S(1.1)}/>`; }
    if (o.trim === "pompom") for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) { const [px, py] = hp(i, (j + .5) / 4); tr += `<path d="M${f1(px)},${f1(py)} v3" stroke="${o.d}" stroke-width="1.2"/><circle cx="${f1(px)}" cy="${f1(py + 5.4)}" r="2.8" fill="${o.t}" ${S(1.1)}/>`; }
    if (o.trim === "band") { tr += `<rect x="${x}" y="${y + 5}" width="${w}" height="7" fill="${o.t}" opacity=".9"/>`; for (let j = 0; j < 14; j++) { const cx = x + (j + .5) * w / 14; tr += `<path d="M${f1(cx)},${y + 6} l3,2.5 l-3,2.5 l-3,-2.5Z" fill="#efe4cc"/>`; } }
    if (o.trim === "stars") for (let j = 0; j < 9; j++) { const cx = x + (j + .5) * w / 9, cy = y + (j % 2 ? 9 : 14); tr += [[0, -2], [2, 0], [0, 2], [-2, 0]].map(([dx, dy]) => `<circle cx="${f1(cx + dx)}" cy="${cy + dy}" r="1.6" fill="${o.t}"/>`).join("") + `<circle cx="${f1(cx)}" cy="${cy}" r="1.1" fill="#d4a843"/>`; }
    if (o.trim === "tassel") for (let i = 0; i <= 3; i++) { const tx = x + i * sw, ty = y + 18; tr += `<path d="M${f1(tx)},${ty} v4" stroke="${o.t}" stroke-width="1.4"/><circle cx="${f1(tx)}" cy="${ty + 5}" r="2.2" fill="${o.t}" ${S(1)}/><path d="M${f1(tx - 2.6)},${ty + 6.4} L${f1(tx - 3.2)},${ty + 14} H${f1(tx + 3.2)} L${f1(tx + 2.6)},${ty + 6.4}Z" fill="${o.t}" ${S(1.1)}/>`; }
    if (o.trim === "stitch") for (let j = 0; j < 7; j++) { const cx = x + (j + .5) * w / 7, cy = y + 10; tr += `<path d="M${f1(cx)},${cy + 3.6} C${f1(cx - 5.4)},${cy - .4} ${f1(cx - 3.2)},${cy - 5} ${f1(cx)},${cy - 2.2} C${f1(cx + 3.2)},${cy - 5} ${f1(cx + 5.4)},${cy - .4} ${f1(cx)},${cy + 3.6}Z" fill="${o.t}" stroke="#a8403a" stroke-width=".8"/>`; }
    return `<path d="M${x - 6},${y + 1} H${x + w + 6}" stroke="${INK}" stroke-width="4.4" stroke-linecap="round"/><path d="M${x - 6},${y + 1} H${x + w + 6}" stroke="#c9a050" stroke-width="2" stroke-linecap="round"/>` +
      (o.trim === "lace" ? "" : "") + `<path d="${hem} V${y} H${x}Z" fill="${o.c}" ${S(1.8)}/>` + folds + tr +
      `<path d="${hem.replace(/,(\d+(\.\d+)?)/g, (m, n) => "," + f1(+n - 3))}" fill="none" stroke="${o.t}" stroke-width="2" stroke-linecap="round"/>` +
      `<circle cx="${x - 7}" cy="${y + 1}" r="3.4" fill="#c9a050" ${S(1.3)}/><circle cx="${x + w + 7}" cy="${y + 1}" r="3.4" fill="#c9a050" ${S(1.3)}/>`;
  }

  // a treat on the counter: its middle at x, sitting on y; k scales it. Drawn to the house food standard (Dim Sums'
  // dim sum, Cookie Box's cookies, Sweet Sleuth's chocolates; Jaime 2026-12-27 "at least a level better"): bold
  // silhouettes, a two-tone bake, glaze with a gloss, sugar and chips, no faces.
  function treat(id, x, y, k = 1) {
    const g = (s) => `<g transform="translate(${x} ${y}) scale(${k})">${s}</g>`;
    const plate = `<ellipse cx="0" cy="-3" rx="30" ry="6.5" fill="#f5ecd6" ${S(1.6)}/><ellipse cx="0" cy="-4" rx="20" ry="3.2" fill="#e6d8b8"/>`;
    const fleck = (pts, c, w = 1.1) => pts.map(([px, py, r]) => `<path d="M${px},${py} l${f1(1.4 * Math.cos(r))},${f1(1.4 * Math.sin(r))}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`).join("");
    // a cinnamon bun from above and a little in front: a golden roll with its spiral groove (a dark lane with a light
    // edge of dough), cinnamon sugar in the groove and a zigzag of white icing across the top
    const bun = (bx, by) => { let sp = "", sl = "";
      for (let i = 0; i <= 26; i++) { const t = i / 26, a = t * Math.PI * 3.3 - 1.2, r = 1 + t * 8.4; sp += (i ? " L" : "M") + f1(bx + r * Math.cos(a)) + "," + f1(by + r * .86 * Math.sin(a)); sl += (i ? " L" : "M") + f1(bx + (r + 1.6) * Math.cos(a - .3)) + "," + f1(by + (r + 1.6) * .86 * Math.sin(a - .3)); }
      return `<ellipse cx="${bx}" cy="${by + 1.2}" rx="12.6" ry="11" fill="#b8752f" ${S(1.6)}/><ellipse cx="${bx}" cy="${by}" rx="12" ry="10" fill="#d9a05a"/>` +
        `<path d="${sl}" fill="none" stroke="#ecc27e" stroke-width="1.4" stroke-linecap="round"/><path d="${sp}" fill="none" stroke="#8a4e2a" stroke-width="2" stroke-linecap="round"/>` +
        fleck([[bx - 4, by + 3, .4], [bx + 5, by - 2, 2], [bx + 1, by + 6, 1], [bx - 6, by - 4, 2.6]], "#8a4e2a", .9) +
        `<path d="M${bx - 9},${by - 2} C${bx - 6},${by - 8} ${bx - 3},${by + 1} ${bx},${by - 4} C${bx + 3},${by - 9} ${bx + 6},${by} ${bx + 9},${by - 5}" fill="none" stroke="#fbf0d9" stroke-width="1.8" stroke-linecap="round"/>`; };
    if (id === "buns") return g(plate + bun(-13, -13) + bun(13, -13) + bun(0, -25));
    // the cherry pie: a dish, a crust rim crimped in scallops, the cherry filling with whole cherries showing between a
    // lattice woven INSIDE the rim (each strip outlined, stopping at the filling's edge), sugar on the crust
    if (id === "pie") {
      const CY = -11.5, RX = 21.5, RY = 5.8, half = (dy) => RX * Math.sqrt(Math.max(0, 1 - (dy / RY) ** 2)), tall = (dx) => RY * Math.sqrt(Math.max(0, 1 - (dx / RX) ** 2));
      const strip = (d) => `<path d="${d}" stroke="${INK}" stroke-width="3.3" stroke-linecap="butt"/><path d="${d}" stroke="#d49a58" stroke-width="1.9" stroke-linecap="butt"/>`;
      let lat = "";
      [-2.4, 2.4].forEach((dy) => { const h = half(dy) - .6; lat += strip(`M${f1(-h)},${f1(CY + dy)} H${f1(h)}`); });
      [-12, 0, 12].forEach((dx) => { const t = tall(dx) - .4; lat += strip(`M${f1(dx - 1.4)},${f1(CY - t)} L${f1(dx + 1.4)},${f1(CY + t)}`); });
      let crimp = ""; for (let i = 0; i < 18; i++) { const a0 = i / 18 * Math.PI * 2, a1 = (i + 1) / 18 * Math.PI * 2, am = (a0 + a1) / 2;
        crimp += (i ? " " : `M${f1(25.6 * Math.cos(a0))},${f1(-11 + 7.6 * Math.sin(a0))}`) + ` Q${f1(28.6 * Math.cos(am))},${f1(-11 + 8.9 * Math.sin(am))} ${f1(25.6 * Math.cos(a1))},${f1(-11 + 7.6 * Math.sin(a1))}`; }
      const cherry = (cx, cy) => `<circle cx="${cx}" cy="${cy}" r="2.1" fill="#9e3a36" ${S(.9)}/><circle cx="${f1(cx - .7)}" cy="${f1(cy - .7)}" r=".6" fill="#f2c4b8"/>`;
      return g(`<g transform="scale(1.08 1.2)">` + plate + `<path d="M-27,-11 V-7 C-27,-1 27,-1 27,-7 V-11Z" fill="#c98a52" ${S(1.6)}/><path d="M-26,-6 C-16,-2.4 16,-2.4 26,-6" fill="none" stroke="#a8743f" stroke-width="1.4"/>` +
        `<path d="${crimp}Z" fill="#dcae74" ${S(1.6)}/><path d="M-22,-15 C-14,-18.2 14,-18.2 22,-15" fill="none" stroke="#f0cc94" stroke-width="1.6" stroke-linecap="round"/>` +
        `<ellipse cx="0" cy="${CY}" rx="${RX}" ry="${RY}" fill="#b04a44" ${S(1.2)}/>` + [[-18, -12.2], [-6, -8.6], [6, -14.4], [18, -11], [-6, -14.6], [6, -8.4]].map(([cx, cy]) => cherry(cx, cy)).join("") +
        `<path d="M-14,-14 C-8,-16 -2,-16.4 3,-16" stroke="#d47a6a" stroke-width="1.4" fill="none" stroke-linecap="round"/>` + lat +
        [[-24, -10], [-16, -5.6], [10, -4.8], [23, -12.6], [-8, -17.6], [15, -17]].map(([sx, sy]) => `<circle cx="${sx}" cy="${sy}" r=".7" fill="#fbf0d9"/>`).join("") + `</g>`);
    }
    // donuts: a golden ring under a glaze with a drippy edge and a gloss; sprinkles on the pink, a white drizzle on the
    // chocolate, sugar on the honey one
    if (id === "donuts") {
      const ICE = "M-12.8,-1 C-13.4,-9.6 13.4,-9.6 12.8,-1 C11.4,1.4 10.4,4.2 8.8,1.8 C7.4,4.8 5,1 3.4,2.8 C1.6,5.6 -.6,1.4 -2.6,2.8 C-4.6,5 -6.4,1.4 -8.4,2.4 C-10,4.4 -12,1.6 -12.8,-1Z";
      const dn = (dx, dy, ice, top) => `<g transform="translate(${dx} ${dy})"><ellipse cx="0" cy="0" rx="14.4" ry="10" fill="#d9a05a" ${S(1.6)}/><path d="M-13,3 C-8,9 8,9 13,3" fill="none" stroke="#b8752f" stroke-width="1.6" stroke-linecap="round"/>` +
        `<path d="${ICE}" fill="${ice}" ${S(1.3)}/><ellipse cx="0" cy="-3" rx="4.2" ry="2.5" fill="#8a5a3a" ${S(1.2)}/><path d="M-3.4,-3.6 C-2,-4.8 2,-4.8 3.4,-3.6" fill="none" stroke="#d9a05a" stroke-width="1"/>` + top +
        `<path d="M-10.4,-4 C-9,-6.8 -6,-8 -3,-8.2" stroke="#fffaf0" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".75"/></g>`;
      const spr = [[-8, -2, 30, "#f5ecd6"], [-5, -6.4, -40, "#7d97b5"], [5, -6.4, 20, "#e0c26a"], [8.4, -2.4, -30, "#f5ecd6"], [2, .6, 70, "#a3b58e"], [-3, .4, -10, "#e0c26a"], [9, -5, 80, "#a3b58e"]]
        .map(([sx, sy, r, c]) => `<rect x="${sx - 1.6}" y="${sy - .55}" width="3.2" height="1.1" rx=".55" fill="${c}" transform="rotate(${r} ${sx} ${sy})"/>`).join("");
      const driz = `<path d="M-10.4,-2.6 C-8,-7 -6,1 -3.6,-3.4 M3.6,-3.4 C6,-7.6 8,.4 10.4,-3" fill="none" stroke="#fbf0d9" stroke-width="1.2" stroke-linecap="round"/>`;
      const sug = [[-8, -4], [-5, -.6], [6, -5.8], [9, -1.4], [3, .6], [-1, -6.6]].map(([sx, sy]) => `<circle cx="${sx}" cy="${sy}" r=".7" fill="#fffaf0"/>`).join("");
      return g(plate + dn(-13, -12, "#e3a0a4", spr) + dn(13, -12, "#6e4630", driz) + dn(0, -24, "#e8c45a", sug));
    }
    // croissants: three crescents on a cream plate, each a run of rolled segments, fat in the middle and tapering to tips
    // that curl down, a two-tone bake (a pale crest, deeper ribs) and a glaze shine
    if (id === "croissants") {
      const cr = (cx, cy, r, sc = 1) => `<g transform="translate(${cx} ${cy}) rotate(${r}) scale(${sc})">` +
        `<path d="M-18,8 C-23,2 -19,-6 -11,-8.6 C-7,-14 7,-14 11,-8.6 C19,-6 23,2 18,8 C15,3.6 11,1.4 6,.6 C2,1.6 -2,1.6 -6,.6 C-11,1.4 -15,3.6 -18,8Z" fill="#d9a04e" ${S(1.6)}/>` +
        `<path d="M-16.6,5.6 C-19,1 -17,-4 -12.4,-6.2 M16.6,5.6 C19,1 17,-4 12.4,-6.2" fill="none" stroke="#b8752f" stroke-width="2.6" stroke-linecap="round"/>` +
        `<path d="M-8.6,-8.8 C-4.6,-12.2 4.6,-12.2 8.6,-8.8" fill="none" stroke="#ecc070" stroke-width="2.6" stroke-linecap="round"/>` +
        `<path d="M-6,.6 C-7,-4 -6.6,-9 -4.4,-13 M6,.6 C7,-4 6.6,-9 4.4,-13 M-11,-8.6 C-14,-5 -14.4,-1 -13.4,2.4 M11,-8.6 C14,-5 14.4,-1 13.4,2.4" fill="none" stroke="#a8692a" stroke-width="1.6" stroke-linecap="round"/>` +
        `<path d="M-3,-11.6 C-1,-12.8 1.6,-12.8 3,-11.8" fill="none" stroke="#fff3d0" stroke-width="1.6" stroke-linecap="round"/></g>`;
      return g(plate + cr(-13, -11, -10, .82) + cr(13, -11, 10, .82) + cr(0, -6, 0, .92));
    }
    // the cookie jar: a glass jar of chocolate chip cookies (Cookie Box's), a wooden lid with a knob, a twine bow and a
    // little tag, the glass's shine over the cookies
    if (id === "jar") {
      const ck = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="8.4" fill="#dba25a" ${S(1.4)}/><path d="M${cx - 5.6},${cy + 2.6} C${cx - 3},${cy + 6} ${cx + 3},${cy + 6} ${cx + 5.6},${cy + 2.6}" fill="none" stroke="#c08440" stroke-width="1.2" stroke-linecap="round"/>` +
        [[-3.4, -2.6, 20], [2.6, -3.6, -30], [3.8, 1.4, 60], [-2, 2.6, 10], [-.2, -.4, -60]].map(([px, py, a]) => `<path d="M-1.5,.7 Q-1.3,-1.2 0,-1.5 Q1.4,-1.2 1.5,.6 Q0,1.6 -1.5,.7Z" fill="#5e3624" transform="translate(${cx + px} ${cy + py}) rotate(${a + r})"/>`).join("");
      return g(`<ellipse cx="0" cy="-2" rx="19" ry="2.6" fill="#3a2a1a" opacity=".16"/><rect x="-20" y="-50" width="40" height="48" rx="9" fill="#e9ebdc" ${S(1.7)}/>` +
        ck(-8, -12, 0) + ck(8, -11, 40) + ck(0, -24, 80) + ck(-9, -34, 120) + ck(8, -36, 200) +
        `<path d="M-15,-44 C-17,-34 -17,-22 -15,-10" stroke="#fbfdfb" stroke-width="3" stroke-linecap="round" fill="none" opacity=".85"/><path d="M14,-40 V-30" stroke="#fbfdfb" stroke-width="2" stroke-linecap="round" opacity=".7"/>` +
        `<rect x="-16" y="-51" width="32" height="5" rx="1.5" fill="#dcdfcc" ${S(1.3)}/><rect x="-17" y="-59" width="34" height="9" rx="3" fill="#b8824e" ${S(1.6)}/><path d="M-14,-56 H6" stroke="#d8a874" stroke-width="1.6" stroke-linecap="round"/><path d="M-17,-53 H17" stroke="#9a6a3a" stroke-width="1.2"/>` +
        `<ellipse cx="0" cy="-61" rx="5" ry="3" fill="#c48e58" ${S(1.4)}/>` +
        `<path d="M-16,-48.4 C-6,-46 6,-46 16,-48.4" fill="none" stroke="#c9a77a" stroke-width="1.8"/><path d="M-12,-47 C-16,-52 -19,-49 -15,-46.6 C-12,-45 -8,-50 -12,-47Z M-12,-47 L-20,-43" fill="#e6cc96" stroke="${INK}" stroke-width="1" stroke-linecap="round"/>` +
        `<rect x="-29" y="-45" width="9" height="7" rx="1.5" fill="#f5ecd6" ${S(1.1)} transform="rotate(-10 -24.5 -41.5)"/><path d="M-27,-41.6 h4" stroke="#b85a4a" stroke-width="1" transform="rotate(-10 -24.5 -41.5)"/>`);
    }
    // macarons: smooth domed shells on frilly feet, a thick cream filling with a ribbon of jam, a gloss on each top
    const mac = (mx, my, c, ft, jam) => `<g transform="translate(${mx} ${my})"><rect x="-13" y="-5.4" width="26" height="8.4" rx="4.2" fill="${c}" ${S(1.5)}/>` +
      `<path d="M-11,-1.2 ${Array.from({ length: 10 }, (_, i) => `q1.1,.9 2.2,0`).join(" ")}" fill="none" stroke="${ft}" stroke-width="1" stroke-linecap="round"/>` +
      `<rect x="-11.6" y="-9.4" width="23.2" height="4.6" rx="2.3" fill="#f5ecd6" ${S(1.2)}/><path d="M-8,-7.1 H8" stroke="${jam}" stroke-width="1.6" stroke-linecap="round"/>` +
      `<path d="M-13,-12.8 C-13,-19.6 13,-19.6 13,-12.8 C13,-10 11,-9.4 9,-9.4 H-9 C-11,-9.4 -13,-10 -13,-12.8Z" fill="${c}" ${S(1.5)}/>` +
      `<path d="M-11,-11.6 ${Array.from({ length: 10 }, (_, i) => `q1.1,.9 2.2,0`).join(" ")}" fill="none" stroke="${ft}" stroke-width="1" stroke-linecap="round"/>` +
      `<path d="M-8,-16 C-5,-17.6 -1,-17.8 2,-17.4" fill="none" stroke="#fffaf0" stroke-width="1.5" stroke-linecap="round" opacity=".75"/></g>`;
    return g(plate + mac(-14, -4, "#d9928c", "#ecb8b0", "#b04a44") + mac(14, -4, "#a3b58e", "#c3d0b0", "#7d8f55") + mac(0, -22, "#e8d28e", "#f2e2b0", "#c4554a"));
  }


  // the apron, hung from a peg at (x, y)
  function apron(o, pid, x, y, k = 1) {
    const B = "M-14,6 H14 L15,26 C26,28 30,32 30,40 L26,92 C14,98 -14,98 -26,92 L-30,40 C-30,32 -26,28 -15,26Z";
    return `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-9,4 C-9,-6 9,-6 9,4" fill="none" stroke="${o.tie}" stroke-width="3" stroke-linecap="round"/>` +
      `<path d="${B}" fill="url(#${pid})" ${S(1.8 / k)}/>` +
      // a piped edge (the Walnut apron): a cream band just inside the outline, so it never melts into a brown wall
      (o.trim ? `<defs><clipPath id="${pid}t"><path d="${B}"/></clipPath></defs><path d="${B}" fill="none" stroke="${o.trim}" stroke-width="5.4" clip-path="url(#${pid}t)"/><path d="${B}" fill="none" ${S(1.8 / k)}/>` : "") +
      `<path d="M12,30 C20,40 18,70 22,94 C24,94 25,93 26,92 L30,40 C30,32 26,28 15,26Z" fill="#3a2a1a" opacity=".14"/>` +
      `<path d="M-8,34 C-10,54 -6,74 -10,94 M6,36 C8,56 4,76 8,95" fill="none" stroke="#3a2a1a" stroke-width="1.6" opacity=".14"/>` +
      `<rect x="-14" y="52" width="28" height="22" rx="3" fill="${o.trim ? o.a : `url(#${pid})`}" ${S(1.5 / k)}/><path d="M-14,57 H14" stroke="${o.trim ? o.c : o.tie}" stroke-width="2"/>` +
      `<circle cx="0" cy="0" r="3.4" fill="#74482d" ${S(1.4 / k)}/></g>`;
  }

  // the mixing bowl with batter and a whisk; its middle at x, sitting on y
  function bowl(o, x, y, k = 1, anim = "") {
    return `<g transform="translate(${x} ${y}) scale(${k})"><g class="${anim}"><path d="M10,-30 L22,-62" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M10,-30 L22,-62" stroke="#c49a6c" stroke-width="2.4" stroke-linecap="round"/>` +
      `<path d="M10.6,-31.6 L13.4,-38.8" stroke="${INK}" stroke-width="5.6" stroke-linecap="round"/><path d="M10.6,-31.6 L13.4,-38.8" stroke="#a9b2ba" stroke-width="3.4" stroke-linecap="round"/></g>` +
      `<ellipse cx="0" cy="-26" rx="32" ry="7" fill="${o.batter}" ${S(1.6)}/>` +
      // soft peaks of batter heaped in the middle, a spoonful of darker swirl, and a drip over the rim
      `<path d="M-22,-26 C-20,-32 -12,-31 -9,-34 C-6,-38 0,-36 1,-33 C4,-35 10,-34 12,-30 C16,-31 20,-29 21,-26 C8,-23 -10,-23 -22,-26Z" fill="${o.batter}" ${S(1.4)}/>` +
      `<path d="M-14,-28 C-10,-31 -5,-31 -3,-29 M3,-31 C6,-32 9,-31 10,-29" fill="none" stroke="#3a2a1a" stroke-width="1.1" opacity=".2" stroke-linecap="round"/><path d="M-7,-33 C-5,-34.6 -2,-34.6 -1,-33.4" fill="none" stroke="#fffaf0" stroke-width="1.6" stroke-linecap="round" opacity=".8"/>` +
      `<path d="M2,-28 C4,-32 18,-32 20,-28 M-2,-26 C2,-30.4 22,-30.4 24,-26" fill="none" stroke="#3a2a1a" stroke-width="1.1" opacity=".22" stroke-linecap="round"/><path d="M6,-30 l1.6,-2.4 M16,-30.4 l-1,-2.6" stroke="#8d98a2" stroke-width="1.6" stroke-linecap="round"/>` +
      `<path d="M-34,-27 C-34,-8 -18,0 0,0 C18,0 34,-8 34,-27 C30,-22 16,-19 0,-19 C-16,-19 -30,-22 -34,-27Z" fill="${o.c}" ${S(1.9)}/>` +
      `<path d="M14,-20 C24,-21 31,-24 34,-27 C34,-14 26,-4 12,-1Z" fill="#3a2a1a" opacity=".13"/><path d="M-28,-20 C-27,-12 -22,-7 -16,-4" fill="none" stroke="${o.l}" stroke-width="2.4" stroke-linecap="round"/>` +
      `<path d="M-30,-15 C-16,-10 16,-10 30,-15" fill="none" stroke="${o.band || o.d}" stroke-width="${o.band ? 3 : 2}" stroke-linecap="round"/>` +
      `<path d="M-20,-20.6 C-20,-16 -19,-13 -17.6,-12.6 C-16,-12.4 -16,-16 -16.4,-20" fill="${o.batter}" ${S(1.3)}/></g>`;
  }

  // the chalkboard: a cupcake drawn in chalk and the day's two lines
  function sign(x, y, w, h) {
    const cx = x + w / 2, cy = y + h / 2 - 3, ch = (d, c = "#efe4cc", sw = 1.8) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`;
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${HONEY.c}" ${S(1.7)}/><rect x="${x + 4}" y="${y + 4}" width="${w - 8}" height="${h - 8}" fill="#3f4a44" ${S(1.2)}/>` +
      ch(`M${cx - 7},${cy} L${cx - 5},${cy + 9} H${cx + 5} L${cx + 7},${cy}Z M${cx - 8},${cy} C${cx - 11},${cy - 4} ${cx - 6},${cy - 7} ${cx - 4},${cy - 6} C${cx - 3},${cy - 11} ${cx + 4},${cy - 11} ${cx + 4},${cy - 6} C${cx + 8},${cy - 7} ${cx + 10},${cy - 3} ${cx + 8},${cy}Z`) +
      `<circle cx="${cx}" cy="${cy - 12}" r="2.2" fill="none" stroke="#d98a7a" stroke-width="1.6"/>` +
      ch(`M${x + 9},${y + h - 11} H${x + w - 12} M${x + 9},${y + h - 7} H${x + w - 18}`, "#cfd8cf", 1.3) + `<path d="M${x + 6},${y + h - 3} h8" stroke="#efe4cc" stroke-width="2" stroke-linecap="round"/>`;
  }

  // ---------- the cupcakes, in the refined style (the activity's parts, and every flavour for the display case) ----------
  const LINERS = [
    { id: "pink", name: "Madder", c: "#c98478", d: "#ad6a5f", pat: "dot", pc: "#f5ecd6" }, { id: "mint", name: "Sage", c: "#a3b58e", d: "#8a9c76", pat: "flower", pc: "#f5ecd6" }, { id: "butter", name: "Mustard", c: "#d4a843", d: "#b8902f", pat: "heart", pc: "#b8643e" },
    { id: "sky", name: "Dusty Blue", c: "#7d97b5", d: "#66809e", pat: "star", pc: "#f5ecd6" }, { id: "lilac", name: "Plum", c: "#a8879c", d: "#8a6a80", pat: "lace", pc: "#efe4cc" }, { id: "cocoa", name: "Walnut", c: "#8a5a3a", d: "#6e4630", pat: "diamond", pc: "#d4a843" },
  ];
  const LX = { linen: { c: "#efe4cc", d: "#d0c19c", pat: "dot", pc: "#c98478" }, kraft: { c: "#c49a6c", d: "#a67c50", pat: "stitch", pc: "#8a5a3a" }, indigo: { c: "#4f6688", d: "#3e5374", pat: "star", pc: "#ecd28a" } };
  const FROSTS = [
    { id: "vanilla", name: "Vanilla", c: "#f2e6c8", d: "#d8c8a0" }, { id: "strawberry", name: "Strawberry", c: "#e2a69a", d: "#c98478" }, { id: "chocolate", name: "Chocolate", c: "#94603c", d: "#74482d", ridge: "#b98256" },
    { id: "mint", name: "Mint", c: "#b9cfa6", d: "#97b080" }, { id: "lemon", name: "Lemon", c: "#ecd28a", d: "#d4b45e" }, { id: "blueberry", name: "Blueberry", c: "#a6b5d2", d: "#8396b8" },
  ];
  const FX = { midnight: { c: "#4f6688", d: "#3e5374" }, lilac: { c: "#c2adc4", d: "#a58ca8" } };
  const SPRINKLES = [
    { id: "none", name: "No Sprinkles" }, { id: "rainbow", name: "Rainbow" }, { id: "hearts", name: "Hearts" }, { id: "stars", name: "Stars" }, { id: "pearls", name: "Sugar Pearls" },
  ];
  const TOPPERS = [
    { id: "cherry", name: "Cherry" }, { id: "strawberry", name: "Strawberry" }, { id: "star", name: "Star" }, { id: "heart", name: "Heart" },
    { id: "candle", name: "Candle" }, { id: "flower", name: "Flower" }, { id: "none", name: "Nothing on Top" },
  ];
  const MADE = [{ id: "no", name: "Not Yet" }, { id: "yes", name: "Made" }];
  const SPOTS = [[-14, -30], [10, -33], [-2, -40], [15, -42], [-12, -45], [4, -50], [-20, -36], [20, -34]];
  const SPRC = ["#d9574a", "#8fb8d8", "#e8a33a", "#7d8f55", "#8a5a7a", "#f5ecd6", "#d9574a", "#8fb8d8"];
  const L_ = (id) => LINERS.find((x) => x.id === id) || LX[id], F_ = (id) => FROSTS.find((x) => x.id === id) || FX[id];
  // every Two by Two cupcake, drawn from the parts: liner, frosting, sprinkles, topper
  const CUPS = {
    muffin: ["kraft", "muffin", "none", "none"], vanilla: ["linen", "vanilla", "none", "none"], strawberry: ["pink", "strawberry", "none", "strawberry"],
    sprinkle: ["mint", "vanilla", "rainbow", "none"], cherry: ["linen", "vanilla", "none", "cherry"], chocolate: ["cocoa", "chocolate", "none", "none"],
    mint: ["cocoa", "mint", "chips", "leaf"], lemon: ["butter", "lemon", "none", "star"], blueberry: ["sky", "blueberry", "pearls", "none"],
    rainbow: ["linen", "vanilla", "rainbow", "flower"], birthday: ["pink", "vanilla", "rainbow", "candle"], royal: ["lilac", "vanilla", "pearls", "crown"],
    galaxy: ["indigo", "midnight", "stars", "star"], unicorn: ["lilac", "lilac", "pearls", "horn"],
  };
  const cupOf = (id) => { const c = CUPS[id] || CUPS.vanilla; return { l: L_(c[0]), f: c[1] === "muffin" ? { id: "muffin" } : F_(c[1]), p: { id: c[2] }, t: { id: c[3] } }; };
  let CUPK = 1;
  const SK = (w) => S(w / CUPK);
  function FROST_TIERS(f) {
    const hi = `stroke="#fff8e8" stroke-width="${f1(1.5 / CUPK * 1.6)}" fill="none" stroke-linecap="round" opacity=".6"`;
    const sh = (d) => `<path d="${d}" fill="${f.d}" opacity=".75"/>`;
    // a frosting with ridge (Chocolate) is piped with a star tip: ridges up each tier and a soft round top, never the
    // curl tip (a brown swirl with a curl read as something gross, Mr. Picky)
    const rg = (xs, y0, y1) => f.ridge ? xs.map((x) => `<path d="M${x},${y0} C${x + 1.6},${f1((y0 + y1) / 2)} ${x + 1.6},${f1((y0 + y1) / 2)} ${f1(x + .6)},${y1}" fill="none" stroke="${f.ridge}" stroke-width="${f1(1.3 / CUPK * 1.6)}" stroke-linecap="round" opacity=".9"/>`).join("") : "";
    const tip = f.ridge ? "" : `<path d="M2,-56 C4,-60 1,-63 -1,-62" fill="none" ${SK(1.6)}/>`;
    return [`<path d="M-26,-24 C-30,-34 -20,-38 -14,-36 C-12,-42 12,-42 14,-36 C20,-38 30,-34 26,-24Z" fill="${f.c}"/>` + sh("M-26,-24 C-27,-28 -25,-30 -22,-30 C-10,-27 10,-27 22,-30 C25,-30 27,-28 26,-24Z") +
        rg([-18, -9, 0, 9, 18], -26, -35) + `<path d="M-21,-33 C-18,-36 -15,-36 -13,-35" ${hi}/><path d="M-26,-24 C-30,-34 -20,-38 -14,-36 C-12,-42 12,-42 14,-36 C20,-38 30,-34 26,-24Z" fill="none" ${SK(1.8)}/>`,
      `<path d="M-19,-36 C-22,-45 -12,-49 -6,-46 C-2,-51 8,-50 10,-45 C18,-47 22,-40 18,-35 C8,-37 -8,-37 -19,-36Z" fill="${f.c}"/>` + sh("M-19,-36 C-20,-39 -18,-41 -15,-40 C-5,-38 7,-38 16,-40 C19,-40 19,-37 18,-35 C8,-37 -8,-37 -19,-36Z") +
        rg([-12, -3, 6, 14], -38, -45) + `<path d="M-15,-43 C-12,-46 -9,-46 -7,-45" ${hi}/><path d="M-19,-36 C-22,-45 -12,-49 -6,-46 C-2,-51 8,-50 10,-45 C18,-47 22,-40 18,-35" fill="none" ${SK(1.8)}/>`,
      `<path d="M-10,-46 C-12,-55 -2,-60 2,-56 C8,-58 12,-52 9,-46 C3,-47 -4,-47 -10,-46Z" fill="${f.c}"/>` + sh("M-10,-46 C-10,-48 -8,-50 -6,-49 C-1,-48 4,-48 7,-49 C9,-49 9,-47 9,-46 C3,-47 -4,-47 -10,-46Z") +
        rg([-5, 3], -48, -54) + `<path d="M-6,-53 C-4,-55 -2,-55 -1,-54" ${hi}/>${tip}<path d="M-10,-46 C-12,-55 -2,-60 2,-56 C8,-58 12,-52 9,-46" fill="none" ${SK(1.8)}/>`];
  }
  // a liner's little print, one motif in the middle of each pleat, two rows (offset), never stripes
  function linerPrint(l) {
    if (!l.pat) return "";
    const c = l.pc, w = f1(.8 / CUPK * 1.6), at = (t, y) => { const hw = 23 - (y + 24) / 24 * 4; return -hw + t * 2 * hw; };
    if (l.pat === "lace") { let d = ""; for (let i = 0; i < 9; i++) { const x = -21 + i * 5.25; d += `<path d="M${f1(x - 2.6)},-19 A2.6,2.6 0 0 0 ${f1(x + 2.6)},-19" fill="${c}"/><circle cx="${f1(x)}" cy="-19.6" r=".7" fill="${l.d}"/>`; } return `<path d="M-22.4,-19.6 H22.4" stroke="${c}" stroke-width="1.4"/>` + d; }
    if (l.pat === "stitch") return `<path d="M-21.6,-15 H21.6 M-20.4,-7 H20.4" stroke="${c}" stroke-width="${f1(1.1 / CUPK * 1.6)}" stroke-dasharray="2.4 2" opacity=".8"/>`;
    let out = "";
    [[-17, 0], [-7, .5]].forEach(([y, off]) => {
      for (let i = 0; i < 6; i++) {
        const t = (i + .5 + off) / 6; if (t > .97) continue; const x = at(t, y);
        if (l.pat === "dot") out += `<circle cx="${f1(x)}" cy="${y}" r="1.5" fill="${c}"/>`;
        else if (l.pat === "flower") out += [0, 72, 144, 216, 288].map((a) => `<circle cx="${f1(x + 1.3 * Math.sin(a * Math.PI / 180))}" cy="${f1(y - 1.3 * Math.cos(a * Math.PI / 180))}" r=".85" fill="${c}"/>`).join("") + `<circle cx="${f1(x)}" cy="${y}" r=".6" fill="#e8a33a"/>`;
        else if (l.pat === "heart") out += `<path d="M${f1(x)},${y + 1.8} C${f1(x - 3)},${y - .4} ${f1(x - 1.8)},${y - 2.8} ${f1(x)},${y - 1.3} C${f1(x + 1.8)},${y - 2.8} ${f1(x + 3)},${y - .4} ${f1(x)},${y + 1.8}Z" fill="${c}"/>`;
        else if (l.pat === "star") out += `<path d="${starPath(x, y, 2.3)}" fill="${c}"/>`;
        else if (l.pat === "diamond") out += `<path d="M${f1(x)},${y - 2.2} L${f1(x + 1.6)},${y} L${f1(x)},${y + 2.2} L${f1(x - 1.6)},${y}Z" fill="${c}" stroke="${l.d}" stroke-width="${w}"/>`;
      }
    });
    return out;
  }
  // Racer's strawberry (racer/js/treasures.js), ported in flat tones: a plump berry, a shade side, pale seeds, a shine,
  // its leafy cap and stem. In racer's 100 box, scaled onto the frosting (the tip at 0,-54)
  const BERRY = (k = .26, y = -54) => `<g transform="translate(${f1(-50 * k)} ${f1(y - 90 * k)}) scale(${k})">` +
    `<path d="M50,90 C26,82 12,58 17,41 C21,27 37,24 50,29 C63,24 79,27 83,41 C88,58 74,82 50,90Z" fill="#e0645a"/>` +
    `<path d="M50,90 C74,82 88,58 83,41 C80,32 74,28 66,27 C76,42 76,68 50,90Z" fill="#c44e46"/>` +
    `<path d="M50,90 C26,82 12,58 17,41 C21,27 37,24 50,29 C63,24 79,27 83,41 C88,58 74,82 50,90Z" fill="none" ${SK(1.5 / k)}/>` +
    [[33, 44, -23], [50, 42, 0], [67, 44, 23], [27, 58, -29], [42, 56, -11], [58, 56, 11], [73, 58, 29], [36, 70, -17], [50, 70, 0], [64, 70, 17], [50, 82, 0]].map(([x, yy, a]) => `<ellipse cx="${x}" cy="${yy}" rx="2.6" ry="3.8" fill="#f2d98a" transform="rotate(${a} ${x} ${yy})" stroke="#b8643e" stroke-width="1.4"/>`).join("") +
    `<ellipse cx="30" cy="42" rx="4.5" ry="8" fill="#fff3e6" opacity=".85" transform="rotate(29 30 42)"/>` +
    [[36, 28, 13, 5.5, -20], [64, 28, 13, 5.5, 20], [44, 24, 5.5, 10, -29], [56, 24, 5.5, 10, 29]].map(([x, yy, rx, ry, a]) => `<ellipse cx="${x}" cy="${yy}" rx="${rx}" ry="${ry}" fill="#7fb86e" transform="rotate(${a} ${x} ${yy})" ${SK(1.2 / k)}/>`).join("") +
    `<ellipse cx="50" cy="27" rx="9" ry="5" fill="#7fb86e"/><path d="M50,24 Q50,14 55,9" fill="none" stroke="${INK}" stroke-width="${f1(3.4 / k / CUPK)}" stroke-linecap="round"/><path d="M50,24 Q50,14 55,9" fill="none" stroke="#5f9a52" stroke-width="${f1(1.5 / k / CUPK)}" stroke-linecap="round"/></g>`;
  // the parts of a cupcake, standing on 0,0 (about 52 wide and 62 tall)
  const cupParts = {
    liner: (l) => {
      let pl = ""; for (let i = 0; i < 6; i++) { const t0 = -23 + i * 46 / 6, t1 = t0 + 46 / 6, b0 = -19 + i * 38 / 6, b1 = b0 + 38 / 6;
        if (i % 2) pl += `<path d="M${f1(t0)},-23.5 L${f1(t1)},-23.5 L${f1(b1)},-.5 L${f1(b0)},-.5Z" fill="${l.d}" opacity=".55"/>`; }
      return `<path d="M-19,0 L-23,-24 H23 L19,0Z" fill="${l.c}"/>${pl}` +
        `<path d="M-14.7,-1 L-17.3,-23 M-8.3,-1 L-9.7,-23 M-2,-1 L-2.2,-23 M4.3,-1 L4.9,-23 M10.6,-1 L12.3,-23" stroke="${l.d}" stroke-width="${f1(1.1 / CUPK * 1.6)}" stroke-linecap="round" opacity=".7"/>` +
        linerPrint(l) +
        `<path d="M10,-23.4 H22.6 L18.8,-.6 H8.8Z" fill="#3a2a1a" opacity=".12"/><path d="M-22.6,-21.5 H22.6" stroke="#fff8e8" stroke-width="${f1(1.4 / CUPK * 1.6)}" opacity=".35"/>` +
        `<path d="M-19.4,-2.6 H19.4" stroke="${l.d}" stroke-width="${f1(2 / CUPK * 1.6)}" opacity=".8"/><path d="M-19,0 L-23,-24 H23 L19,0Z" fill="none" ${SK(1.8)}/>`;
    },
    frost: (f) => f.id === "muffin"
      ? `<path d="M-25,-22 C-28,-46 28,-46 25,-22 C14,-19 -14,-19 -25,-22Z" fill="#c98a52" ${SK(1.8)}/><path d="M-14,-34 l3,1 M2,-38 l3,1 M10,-30 l3,1 M-4,-28 l3,1" stroke="#8a5a3a" stroke-width="2" stroke-linecap="round"/><path d="M-19,-30 C-17,-37 -10,-40 -4,-41" fill="none" stroke="#d8a874" stroke-width="2.2" stroke-linecap="round"/>`
      : FROST_TIERS(f).join(""),
    sprinkles: (p) => {
      if (p.id === "none") return "";
      return SPOTS.map(([x, y], i) => {
        if (p.id === "hearts") return `<path d="M${x},${y + 2.8} C${x - 4.6},${y - .6} ${x - 2.8},${y - 4.4} ${x},${y - 2.1} C${x + 2.8},${y - 4.4} ${x + 4.6},${y - .6} ${x},${y + 2.8}Z" fill="${["#d9574a", "#b85a4a"][i % 2]}"/>`;
        if (p.id === "stars") return `<path d="${starPath(x, y, 3.8)}" fill="${["#e8a33a", "#f5ecd6"][i % 2]}" stroke="${INK}" stroke-width="${f1(.8 / CUPK * 1.6)}" stroke-linejoin="round"/>`;
        if (p.id === "pearls") return `<circle cx="${x}" cy="${y}" r="2.7" fill="#f5ecd6" stroke="${INK}" stroke-width="${f1(.8 / CUPK * 1.6)}"/>`;
        if (p.id === "chips") return `<path d="M${x - 2},${y + 1.5} L${x},${y - 2} L${x + 2},${y + 1.5}Z" fill="#5a3e2a"/>`;
        const a = (i * 47) % 180; return `<path d="M${x - 2.8},${y} H${x + 2.8}" stroke="${SPRC[i]}" stroke-width="${f1(2.4 / CUPK)}" stroke-linecap="round" transform="rotate(${a} ${x} ${y})"/>`;
      }).join("");
    },
    topper: (t) => {
      const lw = (w) => f1(w / CUPK);
      if (t.id === "strawberry") return BERRY(.26, -53);
      // a sugar star on a little pick: a piped line round the inside, its lower right in shade
      if (t.id === "star") return `<path d="M0,-55 V-60" ${SK(1.5)}/><path d="${starPath(0, -66, 8.6)}" fill="#e8a33a"/><path d="M0,-66 L8.2,-68.7 L4,-63.4 L5.1,-59 L0,-61.8Z" fill="#c9862a"/><path d="${starPath(0, -66, 8.6)}" fill="none" ${SK(1.5)}/>` +
        `<path d="${starPath(0, -66, 5.2)}" fill="none" stroke="#f5ecd6" stroke-width="${lw(1.1)}" stroke-linejoin="round"/>`;
      // a sugar heart: a shade side, a piped edge, a shine
      if (t.id === "heart") return `<path d="M0,-54 C-10,-60 -8,-71 0,-66 C8,-71 10,-60 0,-54Z" fill="#d9574a"/><path d="M0,-54 C10,-60 8,-71 2,-68 C6,-64 5,-58 0,-54Z" fill="#b8453c"/><path d="M0,-54 C-10,-60 -8,-71 0,-66 C8,-71 10,-60 0,-54Z" fill="none" ${SK(1.5)}/>` +
        `<path d="M0,-57 C-6.6,-61 -5.6,-67.6 0,-64.2 C5.6,-67.6 6.6,-61 0,-57Z" fill="none" stroke="#f2b3a8" stroke-width="${lw(1)}"/><path d="M-5,-65 C-4.6,-67 -3,-68 -1.6,-67.4" fill="none" stroke="#fff3e6" stroke-width="${lw(1.4)}" stroke-linecap="round"/>`;
      // a birthday candle: twisted colour round it, a drip of wax, the wick, a flame with a bright heart (no glow)
      if (t.id === "candle") return `<rect x="-2.8" y="-72" width="5.6" height="17" rx="1" fill="#efe4cc"/><path d="M-2.8,-58 L2.8,-61.4 V-58.6 L-2.8,-55.2Z M-2.8,-64 L2.8,-67.4 V-64.6 L-2.8,-61.2Z M-2.8,-70 L2.8,-72 V-70.6 L-2.8,-67.2Z" fill="#7d97b5"/>` +
        `<path d="M-2.8,-72 H2.8 V-70 C2.8,-68.4 1.6,-68.4 1.6,-70 C1.6,-69 .4,-69 .4,-70.4" fill="#efe4cc"/><rect x="-2.8" y="-72" width="5.6" height="17" rx="1" fill="none" ${SK(1.3)}/><path d="M0,-72 V-74.6" stroke="${INK}" stroke-width="${lw(1.2)}" stroke-linecap="round"/>` +
        `<path d="M0,-74 C-3.6,-76.4 -2.4,-81 0,-84 C2.4,-81 3.6,-76.4 0,-74Z" fill="#e8a33a" ${SK(1.2)}/><path d="M0,-75.6 C-1.4,-76.6 -1,-78.6 0,-80 C1,-78.6 1.4,-76.6 0,-75.6Z" fill="#f6e0a0"/>`;
      // a sugar flower: five pointed petals, a gold middle, two little leaves under it
      if (t.id === "flower") return leafR(-3, -57, -160, .8, GR.mid) + leafR(3, -57, -20, .8, GR.light) +
        [0, 72, 144, 216, 288].map((a) => `<path d="M0,-62 C-3,-64 -3.4,-68 0,-70.4 C3.4,-68 3,-64 0,-62Z" fill="#f5ecd6" transform="rotate(${a} 0 -62)" ${SK(1.1)}/>`).join("") +
        [36, 108, 180, 252, 324].map((a) => `<path d="M0,-62 L0,-66" stroke="#e2c9a8" stroke-width="${lw(.9)}" transform="rotate(${a - 36} 0 -62)"/>`).join("") + `<circle cx="0" cy="-62" r="2.4" fill="#e8a33a" ${SK(1)}/>`;
      if (t.id === "leaf") return leafR(-2, -56, -60, 1, GR.mid) + leafR(0, -56, -120, .8, GR.light);
      // a little gold crown: a band with a piped line and three jewels
      if (t.id === "crown") return `<path d="M-9,-56 L-10,-68 L-5,-62 L0,-71 L5,-62 L10,-68 L9,-56Z" fill="#d4a843"/><path d="M4,-56 L5,-62 L10,-68 L9,-56Z" fill="#b8902f"/><path d="M-9,-56 L-10,-68 L-5,-62 L0,-71 L5,-62 L10,-68 L9,-56Z" fill="none" ${SK(1.5)}/>` +
        `<path d="M-9,-59.4 H9" stroke="#f5ecd6" stroke-width="${lw(1)}"/><circle cx="0" cy="-63" r="1.7" fill="#d9574a" ${SK(.8)}/><circle cx="-10" cy="-68.6" r="1.2" fill="#7d97b5" ${SK(.7)}/><circle cx="10" cy="-68.6" r="1.2" fill="#7d97b5" ${SK(.7)}/>`;
      if (t.id === "horn") return `<path d="M-5,-55 L0,-76 L5,-55Z" fill="#f5ecd6" ${SK(1.5)}/><path d="M-3.6,-60 L3.4,-62 M-2.4,-65 L2.4,-67 M-1.2,-70 L1.2,-71" stroke="#e8a33a" stroke-width="${f1(1.4 / CUPK)}" stroke-linecap="round"/>`;
      if (t.id === "none") return "";
      // a glacé cherry: a dimple where the stem goes in, a shade side, a shine, a stem with a little leaf
      return `<path d="M.4,-62.6 C1.6,-67 4,-70 8.6,-72" fill="none" stroke="${INK}" stroke-width="${lw(3.2)}" stroke-linecap="round"/><path d="M.4,-62.6 C1.6,-67 4,-70 8.6,-72" fill="none" stroke="#6e9a52" stroke-width="${lw(1.5)}" stroke-linecap="round"/>` + leafR(5.4, -70.4, -40, .55, GR.mid) +
        `<path d="M0,-62.4 C-4,-64.6 -7,-61 -6.6,-58 C-6.2,-54.6 -3.4,-52.6 0,-52.6 C3.4,-52.6 6.2,-54.6 6.6,-58 C7,-61 4,-64.6 0,-62.4Z" fill="#c8453c"/><path d="M0,-52.6 C3.4,-52.6 6.2,-54.6 6.6,-58 C6.8,-60 5.6,-62 4,-62.6 C5,-59 3.6,-54.6 0,-52.6Z" fill="#a8382f"/>` +
        `<path d="M0,-62.4 C-4,-64.6 -7,-61 -6.6,-58 C-6.2,-54.6 -3.4,-52.6 0,-52.6 C3.4,-52.6 6.2,-54.6 6.6,-58 C7,-61 4,-64.6 0,-62.4Z" fill="none" ${SK(1.4)}/><path d="M-4.2,-59.4 C-4,-61 -3,-61.8 -2,-61.8" fill="none" stroke="#f2b3a8" stroke-width="${lw(1.4)}" stroke-linecap="round"/>`;
    },
  };
  function starPath(x, y, r) { let d = ""; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .48 : r; d += (i ? "L" : "M") + (x + q * Math.cos(a)).toFixed(1) + "," + (y + q * Math.sin(a)).toFixed(1); } return d + "Z"; }
  const mineOf = (pick) => ({ l: pick("dLiner"), f: pick("dFrost"), p: pick("dSprinkle"), t: pick("dTopper") });
  const cupcakeArt = (m) => cupParts.liner(m.l) + cupParts.frost(m.f) + cupParts.sprinkles(m.p) + cupParts.topper(m.t);

  // a cake stand with a cupcake on it: its middle at x, the stand's foot on y; Two by Two's own cupcake drawing on it
  // where each Two by Two cupcake drawing's liner ends (a share of the picture's height), measured from the art, so every one sits on its stand
  const CAKE_FOOT = [.804, .933, .95, .912, .967, .963, .971, .971, .958, .954, .975, .967, .958, .967];
  // how wide each drawing's liner is (a share of the picture's width, measured just above its foot): every cupcake is
  // scaled so its liner is LINER_W wide, so they all stand the same size on their stands (they were up to 20% apart)
  const CAKE_LW = [.4375, .4542, .4625, .4708, .4792, .4875, .4625, .4875, .5042, .5042, .4292, .4958, .5208, .4708], LINER_W = 28;
  function stand(cake, x, y, k = 1, mine = "") {
    const u = cake && !cake.mine ? cakeUrl(cake.art) : "";
    return `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-11,0 C-11,-5 -4,-7 -3.4,-13 H3.4 C4,-7 11,-5 11,0Z" fill="#efe4cc" ${S(1.6)}/>` +
      `<path d="M-27,-18 H27 L25,-13 H-25Z" fill="#efe4cc" ${S(1.6)}/><path d="M4,-13 H25 L27,-18 H18Z" fill="#3a2a1a" opacity=".1"/>` +
      (u ? (() => { const z = 60 * LINER_W / 60 / (CAKE_LW[cake.art] || .47); return `<ellipse cx="0" cy="-17.6" rx="15" ry="2" fill="#5a3e2a" opacity=".2"/><image href="${u}" x="${f1(-z / 2)}" y="${f1(-17.4 - z * (CAKE_FOOT[cake.art] || .95))}" width="${f1(z)}" height="${f1(z)}"/>`; })()
        : cake && cake.mine ? `<ellipse cx="0" cy="-17.6" rx="15" ry="2" fill="#5a3e2a" opacity=".2"/><g transform="translate(0 -17.6) scale(.7)">${mine}</g>` : "") + `</g>`;
  }
  // Cake Stacks' showcase cakes, the big ones its win show reveals (cake-stacks/js/candle.js, CAKE_WIN.art), each on its
  // own cake stand: w = which flavour (Strawberry, Black Forest, Blueberry, Lemon, Honey Cake), n = tiers
  const TABLECAKES = [
    { id: "grand", name: "Grand Strawberry", w: 0, n: 4 }, { id: "forest", name: "Black Forest", w: 1, n: 4 },
    { id: "honey", name: "Honey Cake", w: 4, n: 4 }, { id: "blueberry", name: "Blueberry", w: 2, n: 3 },
    { id: "lemon", name: "Lemon", w: 3, n: 3 }, { id: "strawberry", name: "Strawberry", w: 0, n: 3 },
  ];
  // a showcase cake (its drawing 37 x 44, the stand's foot at 43.2) placed with the stand's foot on y, size tall
  function tableCake(o, x, y, size) {
    const W = window.CAKE_WIN, RC = { 1: { "#c99a72": "#6e4630" }, 2: { "#a8d8fa": "#b7c2de", "#6f8fe0": "#5f6fa8" } }[o.w] || {};
    // the room's own tones: Black Forest on a chocolate sponge (it read as a cream cake), Blueberry off the candy blue
    const svg = W && typeof W.art === "function" ? W.art(o.w, o.n).replace(/#[0-9a-f]{6}\b/gi, (h) => RC[h.toLowerCase()] || h) : "";
    if (!svg) return `<ellipse cx="${x}" cy="${y - 3}" rx="${size * .4}" ry="${size * .08}" fill="#efe4cc" ${S(1.6)}/>`;
    const w = size * 37 / 44;
    return shadowE(x, y - 1, w * .26, 2.6, .2) + `<svg x="${f1(x - w / 2)}" y="${f1(y - size * 43.2 / 44)}" width="${f1(w)}" height="${size}" viewBox="1.5 0 37 44" overflow="visible">${svg.replace(/^<svg[^>]*>|<\/svg>$/g, "")}</svg>`;
  }


  function draw(api) {
    CUPK = 1;
    const ap = api.pick("apron"), bw = api.pick("bowl"), tr = api.pick("treat"), ov = api.pick("oven"), tp = api.pick("teapot"), tn = api.pick("tins");
    const tc = api.pick("cake"), sv = api.pick("shelves"), wl = api.pick("wall"), fl = api.pick("floor"), aw = api.pick("awning");
    const cakes = [api.pick("stand1"), api.pick("stand2"), api.pick("stand3")];
    const pA = api.uid("apron"), cw = api.uid("win"), pW = api.uid("wall"), pT = api.uid("pot"), pC = api.uid("curt"), anim = api.reduced ? "" : "rm-anim ";
    const curtain = { kind: "sprig", base: "#efe4cc", a: "#7d8f55", c: "#c98478" };
    let s = `<defs>${pattern(pA, ap)}${pattern(pC, curtain, .9)}<clipPath id="${cw}"><rect x="30" y="84" width="96" height="104"/></clipPath>` +
      `<style>${RF_CSS}.rm-anim.rm-sway{animation:rm-bsway 5.4s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 0}` +
      `.rm-anim.rm-whisk{animation:rm-whisk 1.8s ease-in-out infinite;transform-box:fill-box;transform-origin:30% 100%}` +
      `.rm-anim.rm-flame{animation:rm-flame 1.2s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}` +
      `.rm-anim.rm-peek{animation:rm-cpeek 6s ease-in-out infinite}.rm-steam{animation:rm-bsteam 3s ease-in-out infinite}.rm-steam.b{animation-delay:-1.5s}` +
      `.rm-anim.rm-cloud{animation:rm-cloud 18s ease-in-out infinite alternate}` +
      `@keyframes rm-bsway{0%,100%{transform:rotate(-2deg)}50%{transform:rotate(2deg)}}@keyframes rm-whisk{0%,100%{transform:rotate(-6deg)}50%{transform:rotate(6deg)}}` +
      `@keyframes rm-flame{0%,100%{transform:scale(1,1)}50%{transform:scale(.92,1.1)}}@keyframes rm-cpeek{0%,40%,100%{transform:translateY(8px)}50%,85%{transform:translateY(0)}}` +
      `@keyframes rm-bsteam{0%,100%{opacity:.15;transform:translateY(3px)}50%{opacity:.7;transform:translateY(-3px)}}@keyframes rm-cloud{to{transform:translateX(30px)}}</style></defs>`;

    // the wall (tap it to change it), dimmer on the far side from the window
    s += `<g data-slot="wall">${wallR(wl, pW, 0, 0, W, FLOOR)}</g>`;
    s += dimSide(FLOOR) + dimP(`M0,0 H${W} V30 H0Z`, .1);
    // the ceiling beam, dried herbs and the copper things hanging from it
    s += `<rect x="-4" y="-2" width="${W + 8}" height="20" fill="${WOOD.c}" ${S(2)}/><rect x="-2" y="12" width="${W + 4}" height="5" fill="${WOOD.d}"/><path d="M20,6 H90 M140,8 H230 M280,5 H360" stroke="${WOOD.d}" stroke-width="1.4" stroke-linecap="round"/>`;
    // two bunches of drying herbs, tied with twine, hanging head down
    [[156, 30, 0], [178, 26, 1]].forEach(([hx, len, i]) => {
      s += `<path d="M${hx},17 V28" stroke="#a8743f" stroke-width="1.4"/>`;
      for (let j = 0; j < 5; j++) {
        const ex = hx + (j - 2) * 4.2, ey = 28 + len - Math.abs(j - 2) * 4;
        s += `<path d="M${hx},30 L${f1(ex)},${f1(ey)}" stroke="#7a6a3a" stroke-width="1.2"/>`;
        for (let q = 1; q <= 3; q++) { const t = .3 + q * .2, lx = hx + (ex - hx) * t, ly = 30 + (ey - 30) * t; s += leafR(lx, ly, j < 2 ? 115 : j > 2 ? 65 : (q % 2 ? 70 : 110), .62, [GR.olive, "#8a9a5a", "#a3a86a", GR.fern][(j + q + i) % 4]); }
      }
      s += `<rect x="${hx - 4}" y="27" width="8" height="5" rx="1.5" fill="#b8643e" ${S(1.1)}/>`;
    });
    const hook = (x, y2) => `<path d="M${x},17 V${y2}" stroke="#4a4a48" stroke-width="1.6"/>`;
    s += hook(206, 26) + `<path d="M206,26 V54" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><path d="M206,26 V54" stroke="#c9a050" stroke-width="1.8" stroke-linecap="round"/><path d="M198,54 C198,66 214,66 214,54Z" fill="#c9a050" ${S(1.5)}/>`;
    s += hook(244, 26) + `<rect x="241" y="24" width="6" height="16" rx="2" fill="${WOOD.c}" ${S(1.3)}/><circle cx="244" cy="54" r="15" fill="#b87048" ${S(1.8)}/><circle cx="244" cy="54" r="10" fill="#9e5c38"/><path d="M234,48 Q237,43 242,42" stroke="#d8a874" stroke-width="2" fill="none" stroke-linecap="round"/>`;
    s += `<path d="M276,17 L282,32 M304,17 L298,32" stroke="#4a4a48" stroke-width="1.3"/><rect x="270" y="31" width="40" height="9" rx="4.5" fill="${HONEY.l}" ${S(1.5)}/><rect x="263" y="33.5" width="8" height="4" rx="2" fill="${HONEY.d}" ${S(1.2)}/><rect x="309" y="33.5" width="8" height="4" rx="2" fill="${HONEY.d}" ${S(1.2)}/>`;
    s += hook(330, 28) + `<path d="M330,28 V40" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/><path d="M330,28 V40" stroke="${HONEY.c}" stroke-width="1.6"/><path d="M326,40 C318,52 324,64 330,64 C336,64 342,52 334,40Z" fill="none" stroke="#8d98a2" stroke-width="1.8"/><path d="M330,40 V64 M326,41 C322,52 326,60 330,64 M334,41 C338,52 334,60 330,64" fill="none" stroke="#8d98a2" stroke-width="1.4"/>`;
    // a copper wire heart, hung by its dip from a little ring on the cord
    { const HP = "M360,51 C348,43 350,31 360,36 C370,31 372,43 360,51Z";
      s += hook(360, 33) + `<circle cx="360" cy="34.4" r="1.7" fill="none" stroke="#4a4a48" stroke-width="1.3"/><path d="${HP}" fill="none" stroke="${INK}" stroke-width="4.2" stroke-linejoin="round"/><path d="${HP}" fill="none" stroke="#b87048" stroke-width="2" stroke-linejoin="round"/>`; }

    // between the window and the shelves: an oval picture of pears, the chalkboard, a calendar
    s += frameR(152, 70, 30, 40, HONEY.c, "#e6d8b8", `<ellipse cx="164" cy="94" rx="6" ry="8" fill="#a3b58e" ${S(1.2)}/><ellipse cx="172" cy="96" rx="5" ry="6.5" fill="#d4a843" ${S(1.2)}/><path d="M164,86 l1,-4 M172,90 l2,-3" stroke="${INK}" stroke-width="1.2" stroke-linecap="round"/>`, true);
    s += `<path d="M167,70 L167,62" stroke="${INK}" stroke-width="1.2"/><circle cx="167" cy="61" r="1.8" fill="#c9a050"/>`;
    s += sign(150, 124, 36, 44);
    // a recipe card pinned up by its corner (the same card hangs in Cupcake Time)
    s += recipeCard(155, 186, 1);

    // the window: the town's hills, roofs and a drifting cloud; deep frame, a sill with herbs and a mug
    s += `<rect x="20" y="74" width="116" height="124" rx="2" fill="${FRAME.c}" ${S(2)}/><g clip-path="url(#${cw})"><rect x="30" y="84" width="96" height="104" fill="#cfe3e6"/>` +
      `<g class="${anim}rm-cloud"><path d="M36,110 c0,-7 9,-9 13,-4 c3,-7 15,-5 15,2 c5,0 6,7 1,7 h-26 c-5,0 -6,-5 -3,-5z" fill="#f5ecd6" ${S(1.3)}/></g>` +
      townView(30, 84, 96, 104, 3) +
      `<path d="M30,84 H126 V89 H35 V188 H30Z" fill="${FRAME.d}"/></g>` +
      `<path d="M78,84 V188 M30,136 H126" stroke="${INK}" stroke-width="5"/><path d="M78,85 V187 M31,136 H125" stroke="${FRAME.c}" stroke-width="2.6"/>` +
      `<path d="M40,124 L56,96 M46,128 L52,118 M88,124 L102,98" stroke="#e8f2ee" stroke-width="2" stroke-linecap="round" opacity=".7"/>` +
      `<rect x="30" y="84" width="96" height="104" fill="none" ${S(1.6)}/>`;
    s += `<path d="M14,198 H142 L148,206 H8Z" fill="${FRAME.l}" ${S(1.6)}/><rect x="8" y="206" width="140" height="7" rx="1" fill="${FRAME.c}" ${S(1.6)}/>` + dimP("M10,213 H146 L142,220 H14Z", .14);
    s += potPlant(44, 202, .85, "#b87048", "herb");
    // a basket of fresh bread on the sill
    s += shadowE(80, 203, 22, 2.2) + `<g transform="translate(${f1(80 - 286 * .58)} ${f1(203 - 470 * .58)}) scale(.58)">` +
      `<g transform="rotate(-24 270 444)"><rect x="252" y="436" width="44" height="12" rx="6" fill="#d4a04e" ${S(1.5)}/><path d="M260,440 l4,4 M270,439 l4,4 M280,439 l4,4" stroke="#a8743f" stroke-width="1.5" stroke-linecap="round"/></g>` +
      `<ellipse cx="300" cy="444" rx="15" ry="10" fill="#c98a52" ${S(1.5)}/><path d="M292,440 Q300,436 308,440" stroke="#8a5a3a" stroke-width="1.5" fill="none"/>` +
      `<path d="M252,470 L255,448 C274,451 298,451 317,448 L320,470Z" fill="${HONEY.c}" ${S(1.7)}/><path d="M256,458 H318 M258,465 H318" stroke="${HONEY.d}" stroke-width="1.5"/><path d="M262,451 V469 M276,452 V470 M290,452 V470 M304,451 V469" stroke="${HONEY.d}" stroke-width="1" opacity=".6"/></g>`;
    s += `<path d="M110,202 V188 H124 V202Z" fill="#efe4cc" ${S(1.5)}/><path d="M110,193 H124" stroke="#4f6688" stroke-width="2.2"/><path d="M124,191 C130,191 130,199 124,199" fill="none" ${S(1.5)}/>`;
    // the curtains, tied back, stirring a little; the valance over them (tap to change it)
    const tie = (x0, x1, hx) => `<path d="M${x0},145 C${x0 + (x1 - x0) * .3},141 ${x0 + (x1 - x0) * .7},141 ${x1},145 V152 C${x0 + (x1 - x0) * .7},148 ${x0 + (x1 - x0) * .3},148 ${x0},152Z" fill="#b8643e" ${S(1.2)}/>` +
      `<path d="M${x0},148.5 C${x0 + (x1 - x0) * .4},145.5 ${x0 + (x1 - x0) * .6},145.5 ${x1},148.5" fill="none" stroke="#d48a62" stroke-width="1.1"/><circle cx="${hx}" cy="148.5" r="2.6" fill="#c9a050" ${S(1.1)}/>`;
    s += `<g class="${anim}rf-stir"><path d="M10,60 H34 C33,92 28,124 22,148 C26,170 30,196 30,214 H10Z" fill="url(#${pC})" ${S(1.7)}/>` +
      `<path d="M18,64 C18,100 16,128 15,145 M16,154 C18,180 20,200 20,212 M27,70 C26,100 22,128 20,145" fill="none" stroke="#3a2a1a" stroke-width="1.5" opacity=".14"/>${tie(8, 24, 8)}</g>`;
    s += `<g class="${anim}rf-stir"><path d="M148,60 H124 C125,92 130,124 136,148 C132,170 130,196 132,214 H148Z" fill="url(#${pC})" ${S(1.7)}/>` +
      `<path d="M140,64 C140,100 142,128 143,145 M142,154 C140,180 138,200 139,212 M131,70 C132,100 136,128 138,145" fill="none" stroke="#3a2a1a" stroke-width="1.6" opacity=".16"/>${tie(134, 150, 150)}</g>`;
    s += `<g data-slot="awning" data-hop="awning">${awning(aw)}</g>`;

    // the shelves: up top, jars, books and a trailing ivy; below, Rosie's tins (The Usual), the teapot (Spot of Tea),
    // the chocolates (Sweet Sleuth) and the cookie box (Cookie Box)
    const S1 = 116, S2 = 198;
    s += `<g data-slot="shelves">${shelfPlank(sv, 188, S1, 194)}${shelfPlank(sv, 188, S2, 194)}</g>`;
    s += pantryJar(204, S1 - 5, 18, 30, "#efe4cc", "#c49a6c", "wheat") + pantryJar(225, S1 - 5, 17, 24, "#e6d8b8", "#c9a050", "cube") + pantryJar(245, S1 - 5, 15, 28, "#8a5a3a", "#b87048", "bean");
    s += books(258, S1 - 5, [[8, 30, "#4f6688"], [7, 34, "#b85a4a"], [9, 28, "#7d8f55"], [8, 30, "#d4a843", -16]]);
    s += bookFlat(302, S1 - 5, 34, 10, "#8a5a7a") + bookFlat(305, S1 - 15, 29, 9, "#4f6688") + `<path d="M330,${S1 - 15} V${S1 - 6} L332,${S1 - 8} L334,${S1 - 6} V${S1 - 15}Z" fill="#b85a4a" ${S(.9)}/>` + potPlant(319, S1 - 24, .62, "#c98a62");
    s += vine(368, S1 - 12, 96, 6, 1.05, 9) + potPlant(366, S1 - 5, .8, "#b87048");
    s += `<g data-slot="tins" data-hop="tins">${tinSet(tn, 222, S2 - 5, .35, 21)}</g>`;
    const steam = `<path class="rm-steam" d="M50,60 C38,44 58,32 46,14" fill="none" stroke="#efe4cc" stroke-width="9" stroke-linecap="round"/><path class="rm-steam b" d="M76,58 C64,42 84,30 72,12" fill="none" stroke="#efe4cc" stroke-width="9" stroke-linecap="round"/>`;
    s += `<g data-slot="teapot" data-hop="teapot">${teapot(tp, pT, 279, S2 - 5, .24, steam)}</g>`;
    const SY = S2 - 5, K0 = 307, T0 = 345;
    // Sweet Sleuth's box of chocolates: the lid with its ribbon propped behind, three truffles in paper cups
    s += `<g transform="rotate(-7 ${K0 + 15} ${SY - 10})"><rect x="${K0 + 1}" y="${SY - 36}" width="28" height="25" rx="2" fill="#8a5a7a" ${S(1.5)}/><rect x="${K0 + 4}" y="${SY - 33}" width="22" height="19" rx="1" fill="none" stroke="#a8879c" stroke-width="1.2"/>` +
      `<path d="M${K0 + 15},${SY - 36} V${SY - 11} M${K0 + 1},${SY - 24} H${K0 + 29}" stroke="#d4a843" stroke-width="2.4"/>` +
      `<path d="M${K0 + 15},${SY - 24} C${K0 + 9},${SY - 31} ${K0 + 7},${SY - 22} ${K0 + 15},${SY - 24} C${K0 + 23},${SY - 31} ${K0 + 25},${SY - 22} ${K0 + 15},${SY - 24}Z" fill="#d4a843" ${S(1.1)}/></g>` +
      `<rect x="${K0}" y="${SY - 12}" width="30" height="4" fill="#5f3e50" ${S(1.3)}/>` +
      // the three chocolates in the deep fluted paper cups (Sweet Sleuth round 3, 2026-12-31): a cocoa truffle with gold
      // leaf, a salted caramel square with its dark drizzle, a white rose heart with a rosebud
      [0, 1, 2].map((i) => {
        const x = K0 + 6 + i * 9, yb = SY - 11.6, cup = `M${x - 4.3},${yb} C${x - 4.3},${yb - 2.4} ${x + 4.3},${yb - 2.4} ${x + 4.3},${yb} C${x + 4.3},${yb + 1.6} ${x - 4.3},${yb + 1.6} ${x - 4.3},${yb}Z`;
        let c = `<path d="${cup}" fill="#fff4e2" ${S(.8)}/><ellipse cx="${x}" cy="${yb - .2}" rx="3.5" ry="1" fill="#e6cda3"/>`;
        if (i === 0) c += `<circle cx="${x}" cy="${yb - 3.4}" r="3.8" fill="#55301f" ${S(1)}/><circle cx="${x - 1.4}" cy="${yb - 5.6}" r=".5" fill="#a87a58"/><circle cx="${x + 1.6}" cy="${yb - 5.2}" r=".45" fill="#a87a58"/><circle cx="${x + .2}" cy="${yb - 4.6}" r=".4" fill="#b88a66"/><circle cx="${x + 2.2}" cy="${yb - 3.4}" r=".4" fill="#7a4a2e"/>` +
          `<circle cx="${x}" cy="${yb - 3.4}" r="3.8" fill="none" ${S(1)}/><path d="M${x - .4},${yb - 7.6} l1.7,-.7 l.9,1 l-1.7,.7Z" fill="#e2b23e"/><path d="M${x - 2.6},${yb - 2.6} q-.2,-1.4 .6,-2.4" stroke="#8b5a40" stroke-width=".9" fill="none" stroke-linecap="round"/>`;
        else if (i === 1) c += `<rect x="${x - 3.7}" y="${yb - 7.2}" width="7.4" height="7.4" rx="1.3" fill="#d49448" ${S(1)}/><path d="M${x - 2.4},${yb - .9} L${x + .8},${yb - 6.4} M${x},${yb - .4} L${x + 3.2},${yb - 5.6}" stroke="#8a4a1e" stroke-width="1.1" stroke-linecap="round"/>` +
          `<path d="M${x - 2.6},${yb - 3} V${yb - 5.6}" stroke="#f3c886" stroke-width=".9" stroke-linecap="round"/><path d="M${x - 1.4},${yb - 6} l.6,.6 l-.6,.6 l-.6,-.6Z M${x + 2},${yb - 2.6} l.5,.5 l-.5,.5 l-.5,-.5Z" fill="#fbf2e2"/>`;
        else c += `<path d="M${x},${yb + .4} C${x - 4},${yb - 1.6} ${x - 4.6},${yb - 4} ${x - 4.4},${yb - 5.4} C${x - 4.2},${yb - 7.4} ${x - 1.4},${yb - 7.8} ${x},${yb - 5.8} C${x + 1.4},${yb - 7.8} ${x + 4.2},${yb - 7.4} ${x + 4.4},${yb - 5.4} C${x + 4.6},${yb - 4} ${x + 4},${yb - 1.6} ${x},${yb + .4}Z" fill="#f5e6c6" ${S(1)}/>` +
          `<path d="M${x},${yb - 1.4} C${x - 2},${yb - 2.4} ${x - 2.3},${yb - 3.6} ${x - 2.2},${yb - 4.2} C${x - 2.1},${yb - 5.2} ${x - .7},${yb - 5.4} ${x},${yb - 4.4} C${x + .7},${yb - 5.4} ${x + 2.1},${yb - 5.2} ${x + 2.2},${yb - 4.2} C${x + 2.3},${yb - 3.6} ${x + 2},${yb - 2.4} ${x},${yb - 1.4}Z" fill="none" stroke="#d8bb8e" stroke-width=".7"/>` +
          `<circle cx="${x + 2.6}" cy="${yb - 3}" r=".5" fill="#c98a7e"/><circle cx="${x - 2.8}" cy="${yb - 2.6}" r=".4" fill="#c98a7e"/><path d="M${x - 2.2},${yb - 6.4} q1,-.6 2.2,0 q1.2,-.6 2.2,0" stroke="#7f9a58" stroke-width="1.1" fill="none" stroke-linecap="round"/><circle cx="${x}" cy="${yb - 6.4}" r="1.4" fill="#c97b78" ${S(.6)}/>`;
        // the pleated front wall, a narrower base, over the chocolate's foot
        return c + `<path d="M${x - 4.3},${yb} C${x - 4.3},${yb + 1.6} ${x + 4.3},${yb + 1.6} ${x + 4.3},${yb} L${x + 3.3},${yb + 2.8} Q${x},${yb + 3.8} ${x - 3.3},${yb + 2.8}Z" fill="#f6e2c0" ${S(.8)}/>` +
          `<path d="M${x - 2.4},${yb + 1.4} L${x - 1.9},${yb + 3.2} M${x},${yb + 1.7} V${yb + 3.5} M${x + 2.4},${yb + 1.4} L${x + 1.9},${yb + 3.2}" stroke="#d6b385" stroke-width=".7" stroke-linecap="round"/>`;
      }).join("") +
      `<rect x="${K0}" y="${SY - 9}" width="30" height="9" rx="1" fill="#8a5a7a" ${S(1.5)}/><path d="M${K0 + 2},${SY - 4.5} H${K0 + 28}" stroke="#d4a843" stroke-width="1.4"/>` + shadowE(K0 + 15, SY, 16, 1.6);
    // Cookie Box's tin: the round lid leaning on the wall behind, cookies peeking over the rim
    const cb = api.uid("cbox");
    s += `<ellipse cx="${T0 + 19}" cy="${SY - 27}" rx="14" ry="12" fill="#66809e" ${S(1.5)}/><ellipse cx="${T0 + 19}" cy="${SY - 27}" rx="10" ry="8.4" fill="#7d97b5" stroke="#efe4cc" stroke-width="1.3"/>` +
      `<path d="M${T0 + 19},${SY - 31.5} C${T0 + 22},${SY - 29} ${T0 + 22},${SY - 25} ${T0 + 19},${SY - 22.5} C${T0 + 16},${SY - 25} ${T0 + 16},${SY - 29} ${T0 + 19},${SY - 31.5}Z M${T0 + 14.5},${SY - 27} C${T0 + 17},${SY - 30} ${T0 + 21},${SY - 30} ${T0 + 23.5},${SY - 27} C${T0 + 21},${SY - 24} ${T0 + 17},${SY - 24} ${T0 + 14.5},${SY - 27}Z" fill="#efe4cc"/>` +
      `<defs><clipPath id="${cb}"><rect x="${T0}" y="${SY - 44}" width="28" height="28"/></clipPath></defs>` +
      `<g clip-path="url(#${cb})"><g class="${anim}rm-peek"><circle cx="${T0 + 9}" cy="${SY - 18}" r="7.5" fill="#c98a52" ${S(1.3)}/><circle cx="${T0 + 19}" cy="${SY - 20}" r="7.5" fill="#d4a04e" ${S(1.3)}/>` +
      `<path d="M${T0 + 6},${SY - 21} l1.6,.8 M${T0 + 11},${SY - 18} l1.6,.8 M${T0 + 17},${SY - 23} l1.6,.8 M${T0 + 21},${SY - 19} l1.6,.8" stroke="#5a3e2a" stroke-width="2" stroke-linecap="round"/></g></g>` +
      `<rect x="${T0}" y="${SY - 17}" width="28" height="17" rx="3" fill="#7d97b5" ${S(1.5)}/><rect x="${T0}" y="${SY - 17}" width="28" height="4" rx="1.5" fill="#66809e" ${S(1.2)}/>` +
      `<path d="M${T0 + 2},${SY - 6} q2.3,-2.6 4.6,0 t4.6,0 t4.6,0 t4.6,0 t4.6,0" fill="none" stroke="#efe4cc" stroke-width="1.3"/>` +
      `<path d="M${T0 + 22},${SY - 12} V${SY - 2}" stroke="#3a2a1a" stroke-width="3" opacity=".12"/>` + shadowE(T0 + 14, SY, 15, 1.6);

    // the apron on its peg (tap to change)
    s += `<g data-slot="apron" data-hop="apron"><g class="${anim}rm-sway">${apron(ap, pA, 366, 207, .68)}</g></g>`;

    // the floor, the skirting
    s += `<g data-slot="floor">${floorR(fl, 0, FLOOR, W, H - FLOOR)}</g>`;
    s += `<rect x="-2" y="${FLOOR - 9}" width="${W + 4}" height="10" fill="${WOOD.c}" ${S(1.6)}/><path d="M0,${FLOOR - 7} H${W}" stroke="${WOOD.l}" stroke-width="1.6"/>`;
    s += `<g data-slot="rug" data-hop="rug">${bakeRug(api.pick("rug"), 108, 531, 168, 222, 114)}</g>`;

    // the oven (tap to change it), and Sunny Slice's pizza peel leaning on it
    s += shadowE(80, 424, 72, 6) + `<g data-slot="oven" data-hop="oven">${oven(ov, api, anim)}</g>`;
    s += `<g transform="rotate(-9 146 452)"><path d="M146,446 V318" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M146,446 V318" stroke="${HONEY.l}" stroke-width="4" stroke-linecap="round"/>` +
      `<path d="M124,404 C124,398 168,398 168,404 C170,432 164,452 158,456 H134 C128,452 122,432 124,404Z" fill="${HONEY.c}" ${S(1.8)}/>` +
      `<path d="M132,406 C131,426 133,444 137,454 M140,403 C139,424 140,442 142,455 M152,403 C153,424 152,442 150,455 M160,406 C161,426 159,444 155,454" fill="none" stroke="${HONEY.d}" stroke-width="1.1" opacity=".55"/>` +
      `<path d="M126,410 C124,428 128,446 134,455" fill="none" stroke="#3a2a1a" stroke-width="1.6" opacity=".2"/><path d="M128,452 Q146,460 164,452" fill="none" stroke="#3a2a1a" stroke-width="1.4" opacity=".22"/><circle cx="146" cy="324" r="1.6" fill="${INK}"/></g>`;

    // the display counter: a walnut counter with a glass front and three cake stands (tap a stand to change its cupcake)
    const CX = 162, CY = 288, CW = 218;
    s += shadowE(CX + CW / 2, 432, CW / 2 + 6, 6);
    s += `<rect x="${CX}" y="${CY + 8}" width="${CW}" height="${432 - CY - 8}" fill="${WOOD.c}" ${S(2.2)}/><rect x="${CX + CW - 30}" y="${CY + 9}" width="28" height="${432 - CY - 10}" fill="#3a2a1a" opacity=".14"/>` +
      `<rect x="${CX + 10}" y="${CY + 18}" width="${CW - 20}" height="82" rx="2" fill="#e6d8b8" ${S(1.8)}/><rect x="${CX + 11}" y="${CY + 19}" width="${CW - 22}" height="16" fill="#3a2a1a" opacity=".1"/>` +
      `<path d="M${CX + 12},${CY + 92} H${CX + CW - 12}" stroke="#c9b994" stroke-width="4"/>`;
    const xs = [CX + 42, CX + CW / 2, CX + CW - 42];
    xs.forEach((x, i) => { s += `<g data-slot="stand${i + 1}" data-hop="stand${i + 1}">${stand(cakes[i], x, CY + 94, 1, cakes[i] && cakes[i].mine ? cupcakeArt(mineOf(api.pick)) : "")}</g>`; });
    s += `<rect x="${CX + 10}" y="${CY + 18}" width="${CW - 20}" height="82" fill="#b9d6d3" opacity=".2" pointer-events="none"/>` +
      `<path d="M${CX + 18},${CY + 48} L${CX + 32},${CY + 24} M${CX + 20},${CY + 62} L${CX + 26},${CY + 52} M${CX + CW - 60},${CY + 50} L${CX + CW - 46},${CY + 26}" stroke="#e8f2ee" stroke-width="2.4" stroke-linecap="round" opacity=".75" pointer-events="none"/>` +
      `<rect x="${CX + 10}" y="${CY + 18}" width="${CW - 20}" height="82" rx="2" fill="none" ${S(1.8)} pointer-events="none"/>` +
      `<path d="M${CX - 4},${CY} L${CX},${CY - 7} H${CX + CW} L${CX + CW + 4},${CY}Z" fill="${WOOD.l}" ${S(1.6)}/><rect x="${CX - 4}" y="${CY}" width="${CW + 8}" height="9" rx="1" fill="${WOOD.c}" ${S(1.8)}/>` +
      [[CX + 12, CX + CW / 2 - 4], [CX + CW / 2 + 4, CX + CW - 12]].map(([a, b]) => `<rect x="${a}" y="${CY + 108}" width="${b - a}" height="26" rx="2" fill="${WOOD.d}" ${S(1.5)}/><rect x="${a + 5}" y="${CY + 112}" width="${b - a - 10}" height="18" rx="1.5" fill="none" stroke="${WOOD.c}" stroke-width="1.6"/><path d="M${a + 6},${CY + 129} H${b - 6}" stroke="#3a2a1a" stroke-width="1.2" opacity=".25"/>` +
        `<path d="M${(a + b) / 2 - 9},${CY + 118} H${(a + b) / 2 + 9} C${(a + b) / 2 + 9},${CY + 125} ${(a + b) / 2 - 9},${CY + 125} ${(a + b) / 2 - 9},${CY + 118}Z" fill="#c9a050" ${S(1.1)}/><path d="M${(a + b) / 2 - 6},${CY + 120} H${(a + b) / 2 + 6}" stroke="#8a6a2e" stroke-width=".9"/>`).join("") +
      `<rect x="${CX}" y="${426}" width="${CW}" height="6" fill="#4a3424"/>`;
    // a tea towel left over the counter's edge
    s += `<path d="M${CX - 2},${CY - 2} H${CX + 17} L${CX + 18},${CY + 34} C${CX + 13},${CY + 37} ${CX + 5},${CY + 36} ${CX - 2},${CY + 38}Z" fill="#efe4cc" ${S(1.5)}/><path d="M${CX - 1},${CY + 25} H${CX + 17.5} M${CX - 1},${CY + 29} H${CX + 17.5}" stroke="#b85a4a" stroke-width="1.8"/><path d="M${CX + 10},${CY + 2} V${CY + 34}" stroke="#3a2a1a" stroke-width="1.2" opacity=".12"/>`;
    // on the counter: the treat, a plushie keeping watch, the mixing bowl with its whisk going round
    s += `<g data-slot="treat" data-hop="treat">${treat(tr.id, 210, CY - 6, 1)}</g>`;
    s += `<svg x="236" y="${CY - 64}" width="52" height="62" viewBox="-34 -50 268 306" overflow="visible">${api.plush("lion").replace(/^<svg[^>]*>|<\/svg>$/g, "")}</svg>`;
    s += `<g data-slot="bowl" data-hop="bowl">${bowl(bw, 316, CY - 6, .9, anim + "rm-whisk")}</g>`;

    // the light from the window, falling across the room
    s += lightShaft({ x: 30, y: 86, w: 96, h: 102 }, { x: 70, y: 446, w: 116, h: 70, skew: 10 }, api.reduced);

    // the little table in front: a Cake Stacks cake (tap to change it) and the Snug Lunch lunch box
    const TY = 506;
    s += shadowE(106, 586, 62, 6, .22) + `<path d="M62,${TY + 10} L56,${TY + 80} M150,${TY + 10} L156,${TY + 80}" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M62,${TY + 10} L56,${TY + 80} M150,${TY + 10} L156,${TY + 80}" stroke="${HONEY.d}" stroke-width="3" stroke-linecap="round"/>` +
      `<path d="M106,${TY + 12} V${TY + 84}" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M106,${TY + 12} V${TY + 84}" stroke="${HONEY.c}" stroke-width="3.6" stroke-linecap="round"/>` +
      `<path d="M38,${TY} V${TY + 7} C38,${TY + 16} 174,${TY + 16} 174,${TY + 7} V${TY}Z" fill="${HONEY.d}" ${S(1.8)}/><ellipse cx="106" cy="${TY}" rx="68" ry="11" fill="${HONEY.c}" ${S(1.9)}/><path d="M50,${TY - 2} C70,${TY - 8} 100,${TY - 9} 120,${TY - 8}" stroke="${HONEY.l}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
    s += `<g data-slot="cake" data-hop="cake">${tableCake(tc, 86, TY + 2, 100)}</g>`;
    // Snug Lunch's lunch box: a domed lid with its seam, a leather handle on brass lugs, two straps with buckles, a catch, a label
    s += shadowE(145, TY - 1, 19, 2.2, .2) + `<path d="M135,${TY - 25} C135,${TY - 35} 155,${TY - 35} 155,${TY - 25}" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M135,${TY - 25} C135,${TY - 35} 155,${TY - 35} 155,${TY - 25}" fill="none" stroke="#8a5a3a" stroke-width="2.6" stroke-linecap="round"/>` +
      `<rect x="132.5" y="${TY - 27}" width="5" height="4" rx="1" fill="#c9a050" ${S(.9)}/><rect x="152.5" y="${TY - 27}" width="5" height="4" rx="1" fill="#c9a050" ${S(.9)}/>` +
      `<rect x="127" y="${TY - 23}" width="36" height="22" rx="3" fill="#7d97b5" ${S(1.6)}/><path d="M127,${TY - 23} H163 V${TY - 16} H127Z" fill="#8aa3bf" ${S(1.2)}/><path d="M152,${TY - 22} H162 V${TY - 2} H152Z" fill="#3a2a1a" opacity=".12"/>` +
      `<path d="M134,${TY - 23} V${TY - 1} M156,${TY - 23} V${TY - 1}" stroke="#8a5a3a" stroke-width="3.2"/><rect x="132" y="${TY - 13}" width="4" height="4" fill="none" stroke="#c9a050" stroke-width="1"/><rect x="154" y="${TY - 13}" width="4" height="4" fill="none" stroke="#c9a050" stroke-width="1"/>` +
      `<rect x="142" y="${TY - 18}" width="6" height="5" rx="1" fill="#c9a050" ${S(1)}/><rect x="139" y="${TY - 11}" width="12" height="6" rx="1" fill="#efe4cc" stroke="#8a5a3a" stroke-width=".8"/><path d="M141,${TY - 8} q2,-1.2 4,0 t4,0" fill="none" stroke="#8a7a62" stroke-width=".8"/>`;
    // a burlap sack of flour, cropped by the frame: woven cloth, its neck gathered and tied with twine, a stencilled
    // wheat sheaf in a printed box, the gathered top frilled above the tie, a little flour spilt at its foot
    { const SB = `M334,${H + 4} C326,${H - 12} 326,${H - 38} 332,${H - 60} C334,${H - 70} 340,${H - 76} 346,${H - 80} H378 C384,${H - 76} 392,${H - 70} 394,${H - 60} C398,${H - 38} 398,${H - 12} 392,${H + 4}Z`, sc = api.uid("sack");
      s += `<ellipse cx="342" cy="${H - 2}" rx="20" ry="4" fill="#f5ecd6" opacity=".7"/>` + shadowE(366, 600, 44, 8, .2) +
        `<defs><clipPath id="${sc}"><path d="${SB}"/></clipPath></defs><path d="${SB}" fill="#d8c49a" ${S(1.8)}/><g clip-path="url(#${sc})">` +
        Array.from({ length: 12 }, (_, i) => `<path d="M326,${H - 76 + i * 7} H398" stroke="#c4ae7e" stroke-width="1" opacity=".55"/>`).join("") +
        Array.from({ length: 11 }, (_, i) => `<path d="M${328 + i * 7},${H - 80} V${H + 4}" stroke="#e6d6b0" stroke-width="1" opacity=".5"/>`).join("") +
        `<path d="M378,${H - 78} C384,${H - 60} 388,${H - 30} 384,${H + 4} H400 V${H - 80}Z" fill="#3a2a1a" opacity=".13"/></g>` +
        `<rect x="344" y="${H - 52}" width="38" height="40" rx="2" fill="none" stroke="#b8643e" stroke-width="1.6" stroke-dasharray="4 2"/>` +
        `<path d="M363,${H - 18} V${H - 44} M363,${H - 40} l-5,-5 M363,${H - 40} l5,-5 M363,${H - 32} l-5,-5 M363,${H - 32} l5,-5 M363,${H - 24} l-5,-5 M363,${H - 24} l5,-5 M358,${H - 18} h10" stroke="#b8643e" stroke-width="1.8" stroke-linecap="round"/>` +
        `<path d="M346,${H - 80} C342,${H - 86} 344,${H - 94} 350,${H - 96} C354,${H - 92} 356,${H - 98} 362,${H - 98} C366,${H - 94} 370,${H - 99} 375,${H - 96} C380,${H - 94} 382,${H - 86} 378,${H - 80}Z" fill="#d8c49a" ${S(1.6)}/>` +
        `<path d="M352,${H - 82} C351,${H - 88} 353,${H - 92} 356,${H - 93} M366,${H - 82} C367,${H - 88} 366,${H - 92} 369,${H - 95}" fill="none" stroke="#b8a070" stroke-width="1.2" stroke-linecap="round"/>` +
        `<path d="M342,${H - 81} C352,${H - 77} 372,${H - 77} 382,${H - 81}" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><path d="M342,${H - 81} C352,${H - 77} 372,${H - 77} 382,${H - 81}" fill="none" stroke="#c9a050" stroke-width="2" stroke-linecap="round"/>` +
        `<path d="M366,${H - 79} C362,${H - 86} 356,${H - 84} 358,${H - 78} C362,${H - 77} 364,${H - 78} 366,${H - 79} C370,${H - 86} 376,${H - 84} 374,${H - 78} C370,${H - 77} 368,${H - 78} 366,${H - 79}Z M366,${H - 79} l-4,10 M366,${H - 79} l3,10" fill="none" stroke="#c9a050" stroke-width="1.6" stroke-linecap="round"/>`; }
    return s;
  }


  // ---------- the activity: decorate a cupcake ----------
  const CUP_ICON = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7,21 L5.5,13 H18.5 L17,21Z" fill="#c98478" ${S(1.6)}/><path d="M4.5,13.5 C3.5,10 7,8.5 9,9.5 C10,6.5 14,6.5 15,9.5 C17,8.5 20.5,10 19.5,13.5Z" fill="#f2e6c8" ${S(1.6)}/><circle cx="12" cy="5.5" r="2.2" fill="#c8453c" ${S(1.2)}/></svg>`;

  function frostTiers(f) { return FROST_TIERS(f); }
  // a glass sprinkle jar (its foot at x, y), filled with one kind
  const jar = (x, y, kind, lid) => `<g transform="translate(${x} ${y})"><rect x="-13" y="-34" width="26" height="34" rx="6" fill="#b9d6d3" ${S(1.8)}/>` +
    `<g transform="translate(0 6) scale(.62)">${cupParts.sprinkles({ id: kind })}</g><rect x="-14" y="-40" width="28" height="8" rx="3" fill="${lid}" ${S(2)}/></g>`;
  // the piping bag, its tip at 0,0
  const pipingBag = (fc) => `<path d="M0,0 L-14,-30 C-16,-40 14,-40 14,-30Z" fill="#efe4cc" ${SK(1.8)}/><path d="M-12,-26 L0,0 L12,-26 C6,-22 -6,-22 -12,-26Z" fill="${fc}" opacity=".9"/>` +
    `<path d="M-14,-34 C-8,-44 8,-44 14,-34" fill="none" stroke="#b8643e" stroke-width="3.4" stroke-linecap="round"/><rect x="-3" y="-2" width="6" height="5" rx="1.5" fill="#8d98a2" ${SK(1.4)}/>`;
  const shaker = `<rect x="-11" y="-30" width="22" height="30" rx="5" fill="#d4a843" ${SK(1.8)}/><path d="M-11,-30 C-11,-40 11,-40 11,-30Z" fill="#8d98a2" ${SK(2)}/><path d="M-4,-1 V3 M0,-1 V4 M4,-1 V3" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>`;

  function decorate(host) {
    const el = host.el, red = host.reduced, snd = host.sound;
    const steps = [
      { id: "dLiner", label: "Liner", list: LINERS, say: ["A nice snug liner.", "Ooh, that colour!"] },
      { id: "dFrost", label: "Frosting", list: FROSTS, say: ["Swirl, swirl, swirl!", "So fluffy."] },
      { id: "dSprinkle", label: "Sprinkles", list: SPRINKLES, say: ["Shake, shake!", "Sprinkle time."] },
      { id: "dTopper", label: "Topper", list: TOPPERS, say: ["The finishing touch!", "Squish! Perfect."] },
    ];
    let step = 0, pop = "";
    const cur = {}; steps.forEach((s) => { cur[s.id] = host.pick(s.id); });
    const pick = (id) => cur[id];
    el.innerHTML = `<style>
      .bk-wrap{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;gap:10px}.bk-side{display:flex;flex-direction:column;gap:10px}
      .bk-stage{flex:1 1 auto;min-height:0;min-width:0;display:flex;align-items:center;justify-content:center}
      .bk-stage{position:relative}.bk-stage svg{position:absolute;inset:0;width:100%;height:100%;display:block}
      .bk-steps{display:flex;gap:6px;justify-content:center;flex-wrap:wrap}
      .bk-steps button,.bk-done{font:inherit;font-weight:900;font-size:14px;color:#7a4e32;background:#f5ecd6;border:2.5px solid #7a4e32;border-radius:18px;padding:7px 12px;min-height:44px;box-shadow:0 3px 0 #7a4e32;cursor:pointer}
      .bk-steps button[aria-pressed="true"]{background:#e6cc96}
      .bk-opts{display:flex;gap:6px;justify-content:center;flex-wrap:nowrap;min-height:57px;align-items:flex-start}
      .bk-opts button{width:54px;height:auto;aspect-ratio:1/1;flex:0 1 54px;min-width:0;padding:0;border-radius:16px;background:#f5ecd6;border:2.5px solid #7a4e32;box-shadow:0 3px 0 #7a4e32;cursor:pointer}
      .bk-opts button[aria-pressed="true"]{background:#e6cc96;outline:3px solid #b8643e;outline-offset:1px}
      .bk-opts svg{width:100%;height:100%;display:block}
      .bk-done{align-self:center;background:#b8643e;color:#f5ecd6;font-size:16px;padding:9px 20px}
      .bk-pop{animation:bk-pop .5s cubic-bezier(.3,1.6,.5,1) both;transform-box:fill-box;transform-origin:50% 100%}
      .bk-fall{animation:bk-fall .5s ease-in both}
      .bk-drop{animation:bk-drop .45s cubic-bezier(.5,0,.8,.6) both}
      .bk-squish{animation:bk-squish .5s ease-out .42s both;transform-box:fill-box;transform-origin:50% 100%}
      .bk-pipe{animation:bk-pipe 1.3s ease-in-out both}
      .bk-shake{animation:bk-shake 1.1s ease-in-out both}
      .bk-heart{animation:bk-heart 1.6s ease-out both}
      @keyframes bk-pop{from{transform:scale(.2)}to{transform:scale(1)}}
      @keyframes bk-fall{from{transform:translateY(-34px);opacity:0}30%{opacity:1}to{transform:none;opacity:1}}
      @keyframes bk-drop{from{transform:translateY(-40px)}to{transform:none}}
      @keyframes bk-squish{0%{transform:none}35%{transform:scale(1.06,.9)}70%{transform:scale(.98,1.04)}100%{transform:none}}
      @keyframes bk-pipe{0%{transform:translate(-22px,-26px);opacity:0}10%{opacity:1}25%{transform:translate(20px,-28px)}45%{transform:translate(-16px,-40px)}62%{transform:translate(12px,-46px)}80%{transform:translate(0,-58px);opacity:1}100%{transform:translate(0,-78px);opacity:0}}
      @keyframes bk-shake{0%{transform:translate(0,-96px) rotate(150deg);opacity:0}12%{opacity:1}25%,55%{transform:translate(-8px,-92px) rotate(170deg)}40%,70%{transform:translate(8px,-92px) rotate(190deg)}90%{opacity:1}100%{transform:translate(0,-100px) rotate(180deg);opacity:0}}
      @keyframes bk-heart{0%{transform:translateY(0);opacity:0}20%{opacity:1}100%{transform:translateY(-60px);opacity:0}}
      @media (orientation:landscape) and (max-height:560px){.bk-wrap{flex-direction:row;align-items:stretch}.bk-stage{flex:0 0 52%;width:52%}.bk-side{flex:1 1 0;min-width:0;justify-content:center}}
    </style><div class="bk-wrap"><div class="bk-stage" id="bk-stage"></div><div class="bk-side"><div class="bk-steps" id="bk-steps"></div><div class="bk-opts" id="bk-opts"></div><button type="button" class="bk-done" id="bk-done">Put it on display</button></div></div>`;
    const $ = (id) => el.querySelector("#" + id);
    function scene(m) {
      const st = $("bk-stage"), ratio = st.clientWidth ? st.clientHeight / st.clientWidth : 1;
      const VH = Math.round(Math.max(290, Math.min(600, 300 * ratio))), CT = VH - 62, roomy = CT > 330, K = Math.max(2.5, Math.min(3.3, (CT - (roomy ? 150 : 30)) / 84));
      const a = (k) => (!red && pop === k);
      let s = `<svg viewBox="0 0 300 ${VH}" role="img" aria-label="Your cupcake">`;
      // the wall: the Bakery's own wall, a cream-tiled backsplash behind the counter, a window and a shelf of sprinkle jars when there is room
      const wo = host.pick("wall"), tile = { kind: "tile", b: "#ece0c4", s: "#d0c19c", l: "#f5ecd6" };
      s += `<defs><clipPath id="bk-clip"><rect x="1.5" y="1.5" width="297" height="${CT}" rx="10"/></clipPath></defs><g clip-path="url(#bk-clip)">${wallR(wo, "bk-wp", 0, 0, 300, CT + 2)}`;
      const by = Math.max(14, CT - 150);
      s += `<rect x="0" y="${by}" width="300" height="${CT - by + 2}" fill="#c9b994"/>` + (() => { let t = ""; for (let r = 0, yy = by + 1; yy < CT + 2; r++, yy += 15) for (let c = 0, xx = -(r % 2) * 15; xx < 300; c++, xx += 30) { const v = hash(r + 3, c + 5); t += `<rect x="${xx + 1}" y="${yy + 1}" width="28" height="13" rx="1.6" fill="${v > .8 ? "#f5ecd6" : v < .18 ? "#ddd0b0" : "#ece0c4"}"/><path d="M${xx + 4},${yy + 4} H${xx + 12}" stroke="#fff8e8" stroke-width="1.2" stroke-linecap="round" opacity=".7"/>`; } return t; })() + `<rect x="0" y="${by - 6}" width="300" height="8" fill="${WOOD.c}" ${S(1.6)}/><path d="M0,${by + 3} H300" stroke="#3a2a1a" stroke-width="1.6" opacity=".18"/>` + dimP(`M240,0 H300 V${CT} H252Z`, .12);
      if (roomy) {
        const wy = 40;
        s += `<rect x="16" y="${wy}" width="86" height="82" rx="2" fill="${FRAME.c}" ${S(2)}/><rect x="24" y="${wy + 8}" width="70" height="66" fill="#cfe3e6" ${S(1.4)}/>` +
          `<defs><clipPath id="bk-win"><rect x="24" y="${wy + 8}" width="70" height="66"/></clipPath></defs><g clip-path="url(#bk-win)">${townView(24, wy + 8, 70, 66, 3)}</g>` +
          `<path d="M59,${wy + 8} V${wy + 74} M24,${wy + 41} H94" stroke="${INK}" stroke-width="4.4"/><path d="M59,${wy + 9} V${wy + 73} M25,${wy + 41} H93" stroke="${FRAME.c}" stroke-width="2.2"/>` +
          `<path d="M30,${wy + 36} L40,${wy + 16}" stroke="#e8f2ee" stroke-width="2" stroke-linecap="round" opacity=".7"/>` +
          `<path d="M12,${wy + 82} H106 L110,${wy + 89} H8Z" fill="${FRAME.l}" ${S(1.5)}/>` + awning(host.pick("awning") || AWNINGS[0], 14, 90, wy - 12) + potPlant(30, wy + 84, .7, "#b87048", "herb");
        // a little framed print, and a copper pan on a hook
        s += frameR(124, wy + 6, 34, 42, HONEY.c, "#e6d8b8", `<ellipse cx="137.6" cy="${wy + 31}" rx="7" ry="9" fill="#a3b58e" ${S(1.2)}/><ellipse cx="146.6" cy="${wy + 33}" rx="6" ry="7.6" fill="#d4a843" ${S(1.2)}/><path d="M137.6,${wy + 22} l1,-4 M146.6,${wy + 25.5} l2,-3" stroke="${INK}" stroke-width="1.2" stroke-linecap="round"/>`) +
          `<path d="M178,${wy - 20} V${wy}" stroke="#4a4a48" stroke-width="1.5"/><rect x="175" y="${wy - 2}" width="6" height="16" rx="2" fill="${WOOD.c}" ${S(1.3)}/><circle cx="178" cy="${wy + 28}" r="15" fill="#b87048" ${S(1.7)}/><circle cx="178" cy="${wy + 28}" r="10" fill="#9e5c38"/>`;
        const sy = wy + 56;
        s += shelfPlank(host.pick("shelves") || SHELVES[0], 194, sy, 100) + jar(214, sy - 5, "rainbow", "#c98478") + jar(244, sy - 5, "hearts", "#7d8f55") + jar(274, sy - 5, "stars", "#4f6688") + vine(288, sy + 4, 80, 5, 1, 8);
        if (by - (wy + 92) > 110) {
          // a rail of utensils on hooks under the window: a sieve, a whisk, a wooden spoon
          const ry = wy + 118;
          s += `<rect x="14" y="${ry - 3}" width="110" height="6" rx="3" fill="${WOOD.c}" ${S(1.4)}/><circle cx="18" cy="${ry}" r="2" fill="#c9a050"/><circle cx="120" cy="${ry}" r="2" fill="#c9a050"/>` +
            [36, 68, 100].map((x) => `<path d="M${x},${ry + 2} c0,4 -4,4 -4,7" fill="none" stroke="#4a4a48" stroke-width="1.4"/>`).join("") +
            `<path d="M32,${ry + 9} V${ry + 18}" stroke="#8d98a2" stroke-width="2.2"/><circle cx="32" cy="${ry + 30}" r="12" fill="#e6d8b8" stroke="#8d98a2" stroke-width="2.4"/><path d="M24,${ry + 26} H40 M22,${ry + 31} H42 M24,${ry + 36} H40 M28,${ry + 20} V${ry + 40} M33,${ry + 19} V${ry + 41} M38,${ry + 21} V${ry + 39}" stroke="#a9b2ba" stroke-width="1"/>` +
            `<path d="M64,${ry + 9} V${ry + 22}" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><path d="M64,${ry + 9} V${ry + 22}" stroke="#c49a6c" stroke-width="2" stroke-linecap="round"/><path d="M64,${ry + 22} C56,${ry + 34} 58,${ry + 46} 64,${ry + 48} C70,${ry + 46} 72,${ry + 34} 64,${ry + 22}Z M64,${ry + 22} V${ry + 48} M60,${ry + 26} C57,${ry + 36} 60,${ry + 44} 64,${ry + 48} M68,${ry + 26} C71,${ry + 36} 68,${ry + 44} 64,${ry + 48}" fill="none" stroke="#8d98a2" stroke-width="1.5"/>` +
            `<path d="M96,${ry + 9} V${ry + 38}" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M96,${ry + 9} V${ry + 38}" stroke="#d8a874" stroke-width="2.6" stroke-linecap="round"/><ellipse cx="96" cy="${ry + 44}" rx="6" ry="8" fill="#d8a874" ${S(1.5)}/>`;
          // the room's recipe card, pinned under the shelf
          s += recipeCard(216, wy + 102, 1.5);
        }
        s += lightShaft({ x: 24, y: wy + 8, w: 70, h: 66 }, { x: 128, y: CT - 10, w: 124, h: 10, skew: -8 }, red);
      }
      s += `</g><rect x="1.5" y="1.5" width="297" height="${CT}" rx="10" fill="none" ${S(2)}/>`;
      // the counter, with the piping bag and the shaker resting on it while they aren't in use
      // a butcher-block counter: the lit top made of glued blocks, the front edge, a drawer with a brass pull
      s += `<rect x="1.5" y="${CT}" width="297" height="${VH - CT - 2}" rx="8" fill="${WOOD.c}" ${S(2)}/><path d="M3,${CT + 1} H297 V${CT + 16} H3Z" fill="${WOOD.l}"/>` +
        [24, 50, 78, 104, 132, 158, 186, 212, 240, 266].map((x, i) => `<path d="M${x},${CT + 2} V${CT + 15}" stroke="${WOOD.c}" stroke-width="1.2" opacity="${i % 3 ? .45 : .7}"/>`).join("") +
        `<path d="M3,${CT + 16} H297" ${S(1.6)}/><path d="M3,${CT + 18} H297" stroke="#3a2a1a" stroke-width="2.4" opacity=".14"/>` +
        `<rect x="96" y="${CT + 26}" width="108" height="${Math.max(10, VH - CT - 38)}" rx="2" fill="${WOOD.d}" ${S(1.5)}/><rect x="101" y="${CT + 30}" width="98" height="${Math.max(4, VH - CT - 46)}" rx="1.5" fill="none" stroke="${WOOD.c}" stroke-width="1.6"/><rect x="138" y="${CT + 26 + Math.max(10, VH - CT - 38) / 2 - 2.5}" width="24" height="5" rx="2.5" fill="#c9a050" ${S(1.1)}/>` +
        `<path d="M14,${CT + 30} C40,${CT + 33} 64,${CT + 31} 84,${CT + 34} M216,${CT + 30} C240,${CT + 33} 262,${CT + 31} 286,${CT + 34}" stroke="${WOOD.d}" stroke-width="1.2" fill="none" opacity=".6"/>`;
      if (!a("frost")) s += `<g transform="translate(44 ${CT + 6}) rotate(-70)">${pipingBag(m.f.c)}</g>`;
      if (!a("sprinkles")) s += `<g transform="translate(262 ${CT + 6})">${shaker}</g>`;
      // the cake plate: cream enamel with an indigo band, its shadow on the block
      s += shadowE(150, CT + 13, 80, 7, .2) + `<ellipse cx="150" cy="${CT + 8}" rx="74" ry="11" fill="#efe4cc" ${S(1.7)}/><ellipse cx="150" cy="${CT + 7}" rx="64" ry="8" fill="none" stroke="#4f6688" stroke-width="1.6"/><ellipse cx="150" cy="${CT + 7}" rx="56" ry="6.4" fill="#e6d8b8"/><path d="M92,${CT + 4} C104,${CT + 1} 118,${CT} 130,${CT}" stroke="#fff8e8" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".7"/>`;
      // the cupcake, its parts animated as they're chosen
      CUPK = K / 1.35;
      const ft = frostTiers(m.f);
      const frost = ft.map((t, i) => `<g class="${a("frost") ? "bk-pop" : ""}" style="animation-delay:${(i * .38).toFixed(2)}s">${t}</g>`).join("");
      // while new frosting is piped, the sprinkles and topper already on wait and settle on once it is done (they used
      // to hang in mid-air above the small, growing frosting)
      const after = a("frost") ? ` class="bk-fall" style="animation-delay:${(ft.length * .38 + .1).toFixed(2)}s"` : "";
      const spr = a("sprinkles") ? cupParts.sprinkles(m.p).split("/>").filter(Boolean).map((p, i) => `<g class="bk-fall" style="animation-delay:${(.25 + i * .09).toFixed(2)}s">${p}/></g>`).join("") : `<g${after}>${cupParts.sprinkles(m.p)}</g>`;
      s += `<g id="bk-cup" transform="translate(150 ${CT + 6}) scale(${K.toFixed(2)})"><g class="${a("topper") ? "bk-squish" : ""}">` +
        `<g class="${a("liner") ? "bk-pop" : ""}">${cupParts.liner(m.l)}</g>${frost}${spr}<g${a("topper") ? ` class="bk-drop"` : after}>${cupParts.topper(m.t)}</g></g>` +
        (a("frost") ? `<g class="bk-pipe">${pipingBag(m.f.c)}</g>` : "") + (a("sprinkles") ? `<g class="bk-shake">${shaker}</g>` : "") + `</g>`;
      CUPK = 1;
      if (pop === "done") s += [[60, CT - 150], [240, CT - 160], [96, CT - 220], [204, CT - 226]].map(([x, y], i) => `<g class="${red ? "" : "bk-heart"}" style="animation-delay:${i * .15}s"><path d="M${x},${y + 8} C${x - 14},${y - 2} ${x - 8},${y - 14} ${x},${y - 6} C${x + 8},${y - 14} ${x + 14},${y - 2} ${x},${y + 8}Z" fill="#d9574a" ${S(1.8)}/></g>`).join("");
      return s + `</svg>`;
    }
    function paint() {
      const m = { l: pick("dLiner"), f: pick("dFrost"), p: pick("dSprinkle"), t: pick("dTopper") };
      $("bk-steps").innerHTML = steps.map((s, i) => `<button type="button" data-step="${i}" aria-pressed="${i === step}">${s.label}</button>`).join("");
      const st = steps[step], none = `<path d="M24,40 H56" stroke="#c9b6a8" stroke-width="4" stroke-linecap="round"/>`;
      $("bk-opts").innerHTML = st.list.map((o) => {
        let art;
        CUPK = 1.5;
        if (st.id === "dLiner") art = `<g transform="translate(40 66) scale(1.55)">${cupParts.liner(o)}</g>`;
        else if (st.id === "dFrost") art = `<g transform="translate(40 108) scale(1.5)">${cupParts.frost(o)}</g>`;
        else if (st.id === "dSprinkle") art = o.id === "none" ? none : `<circle cx="40" cy="40" r="30" fill="#e2a69a" ${S(2)}/><g transform="translate(40 116) scale(1.9)">${cupParts.sprinkles(o)}</g>`;
        else art = o.id === "none" ? none : `<g transform="translate(40 166) scale(2)">${cupParts.topper(o)}</g>`;
        return `<button type="button" data-opt="${o.id}" aria-pressed="${o.id === pick(st.id).id}" aria-label="${o.name}" title="${o.name}"><svg viewBox="0 0 80 80" aria-hidden="true">${art}</svg></button>`;
      }).join("");
      $("bk-stage").innerHTML = "";
      $("bk-stage").innerHTML = scene(m);
    }
    const KEY = { dLiner: "liner", dFrost: "frost", dSprinkle: "sprinkles", dTopper: "topper" };
    const timers = [], later = (f, ms) => timers.push(setTimeout(f, ms));
    function choose(id) {
      const st = steps[step], o = st.list.find((x) => x.id === id); if (!o) return;
      host.buzz("light"); cur[st.id] = o; pop = KEY[st.id]; paint();
      if (st.id === "dFrost") snd.notes([[523, 0, .5], [659, .5, .5], [784, 1, .8]], 260);
      else if (st.id === "dSprinkle") [0, .12, .24, .36, .48, .6].forEach((t, i) => snd.tone(1200 + i * 120, .25 + t, .05, { vol: .22 }));
      else if (st.id === "dTopper") { snd.tone(520, .4, .12, { type: "triangle", slide: 380 }); }
      else snd.tone(660, 0, .14, { type: "triangle" });
      // the bubble waits until the new part has landed (the topper's drop and squish, the frosting's tiers), so it is placed
      // over the finished cupcake and never on the topper as it is revealed
      later(() => host.say(el.querySelector("#bk-cup") || $("bk-stage"), [st.say[Math.floor(Math.random() * st.say.length)]]), red ? 0 : st.id === "dTopper" ? 1000 : st.id === "dFrost" ? 1300 : 500);
      const here = step;
      if (step < steps.length - 1 && o.id !== "none" || (st.id === "dSprinkle" && step === here)) later(() => { if (step === here && step < steps.length - 1) { step++; pop = ""; paint(); } }, red ? 500 : 1500);
    }
    el.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.step) { step = +b.dataset.step; pop = ""; paint(); return; }
      if (b.dataset.opt) { choose(b.dataset.opt); return; }
      if (b.id === "bk-done") {
        steps.forEach((s) => host.setPick(s.id, cur[s.id].id));
        host.setPick("dMade", "yes"); host.setPick("stand2", "mine");
        host.buzz("success"); pop = "done"; paint();
        snd.notes([[523, 0, .5], [659, .5, .5], [784, 1, .5], [1047, 1.5, 1.2]], 200);
        host.say(el.querySelector("#bk-cup"), ["On the middle stand it goes!", "Ta-da! It's on display."], { stay: true });
        b.textContent = "See it in the Bakery"; b.id = "bk-see";
        return;
      }
      if (b.id === "bk-see") host.back();
    });
    const onResize = () => { pop = pop === "done" ? "done" : ""; $("bk-stage").innerHTML = scene({ l: pick("dLiner"), f: pick("dFrost"), p: pick("dSprinkle"), t: pick("dTopper") }); };
    window.addEventListener("resize", onResize);
    requestAnimationFrame(paint);
    paint();
    return () => { timers.forEach(clearTimeout); window.removeEventListener("resize", onResize); };
  }

  // ---------- picker tiles (viewBox 0 0 80 80) ----------
  const cakeTile = (o, api) => { if (o.mine) return `<g transform="translate(40 74) scale(1.05)">${cupcakeArt(mineOf(api.pick))}</g>`; const u = cakeUrl(o.art); return u ? `<image href="${u}" x="2" y="0" width="76" height="76"/>` : ""; };
  const apronTile = (o, api) => { const id = api.uid("ap"); return `<defs>${pattern(id, o, 1.2)}</defs>${apron(o, id, 40, 6, .72)}`; };
  const bowlTile = (o) => bowl(o, 36, 72, .95);
  const treatTile = (o) => treat(o.id, 40, 70, o.id === "jar" ? .95 : 1.1);
  const TILE = `<rect x="6" y="6" width="68" height="68" rx="14" fill="none" ${S(2.2)}/>`;
  const clipTile = (api, inner) => { const id = api.uid("tc"); return `<defs><clipPath id="${id}"><rect x="6" y="6" width="68" height="68" rx="14"/></clipPath></defs><g clip-path="url(#${id})">${inner}</g>${TILE}`; };
  const awningTile = (o, api) => clipTile(api, `<rect x="0" y="0" width="80" height="80" fill="#7fa3a0"/><rect x="20" y="40" width="40" height="40" fill="${FRAME.c}" ${S(1.6)}/><rect x="26" y="46" width="28" height="34" fill="#cfe3e6"/><g transform="translate(6 18) scale(.48)">${awning(o, 8, 142, 20)}</g>`);
  const wallTile = (o, api) => clipTile(api, wallR(o, api.uid("wt"), 0, 0, 80, 80));
  const floorTile = (o, api) => clipTile(api, `<g transform="translate(0 6) scale(.62)">${floorR(o, 0, 0, 130, 120)}</g>`);
  const shelfTile = (o) => shelfPlank(o, 6, 40, 68) + pantryJar(22, 35, 13, 20, "#efe4cc", "#c49a6c") + books(40, 35, [[7, 22, "#4f6688"], [6, 25, "#b85a4a"], [7, 20, "#7d8f55"]]);
  const ovenTile = (o, api) => `<g transform="translate(13 -76) scale(.35)">${oven(o, api, "")}</g>`;
  const potTile = (o, api) => teapot(o, api.uid("pt"), 41, 72, .34);
  const tinsTile = (o) => tinSet(o, 40, 66, .5, 24);
  const tcakeTile = (o) => tableCake(o, 40, 76, 78);
  // drawn at room size and scaled down (as the book nook's tiles), so a medallion keeps to its rug
  const rugTile = (o) => `<g transform="translate(40 42) scale(.25)">${bakeRug(Object.assign({}, o, { bw: 14 }), 0, 0, 266, 266, 176, 176)}</g>`;

  // three stands; options are read when asked, so they follow the cupcakes found (a getter)
  const standSlot = (n) => ({ id: `stand${n}`, label: ["Left Stand", "Middle Stand", "Right Stand"][n - 1], tile: cakeTile, pickTitle: "Pick a cupcake for this stand",
    get options() { return standOptions([1, 2, 4][n - 1]); } });

  // the little bakery for the top bar
  const MARK = `<svg viewBox="0 0 60 46" width="56" height="43" aria-hidden="true"><path d="M8,22 L14,8 H46 L52,22Z" fill="#b8643e" ${S(1.8)}/>` +
    `<rect x="11" y="22" width="38" height="20" rx="1" fill="#efe4cc" ${S(1.8)}/><path d="M25,42 V30 H35 V42" fill="#8a5a3a" ${S(1.6)}/><rect x="14" y="27" width="8" height="8" fill="#cfe3e6" ${S(1.4)}/><rect x="38" y="27" width="8" height="8" fill="#cfe3e6" ${S(1.4)}/>` +
    `<path d="M11,22 C15,26 19,26 23,22 C27,26 33,26 37,22 C41,26 45,26 49,22" fill="#c98478" ${S(1.4)}/><rect x="38" y="2" width="6" height="9" fill="#8a5a3a" ${S(1.4)}/></svg>`;

  // the room's music (room-music.js plays it; Jaime 2026-12-27: "add some music to all of the special rooms"):
  // a bouncy pizzicato with a glockenspiel tune, like a kitchen clock ticking along.
  // F major, 4/4 at 100; about 2 minutes
  const MUSIC = {
    bpm: 100, meter: 4, level: 13.22, echo: [1.2, 0.16], accLo: 48, pattern: "pizz4",
    inst: { lead: "glock", alt: "pizz", acc: "pizz", bass: "pizz" }, mix: { acc: 0.45, bass: 0.7 },
    sections: {
      A: { chords: "F Dm Bb C7 F Dm Gm7,C7 F",
        tune: "C5:0.5 F5:0.5 A5:0.5 F5:0.5 C6:1 A5:1 | D5:0.5 F5:0.5 A5:1 F5:1 r:1 | Bb4:0.5 D5:0.5 F5:0.5 D5:0.5 Bb5:1 F5:1 | G5:1 E5:1 C5:1 r:1 | A5:0.5 G5:0.5 F5:0.5 G5:0.5 A5:1 C6:1 | D6:1 A5:1 F5:1 r:1 | Bb5:1 G5:1 E5:1 C5:1 | F5:2 r:2" },
      B: { chords: "Bb F C7 F Bb F G7 C7",
        tune: "D6:0.5 C6:0.5 Bb5:1 F5:1 D5:1 | C6:0.5 A5:0.5 F5:1 C5:1 r:1 | E5:0.5 G5:0.5 Bb5:1 G5:0.5 E5:0.5 C5:1 | A5:2 r:2 | F5:0.5 Bb5:0.5 D6:1 Bb5:1 F5:1 | A5:0.5 C6:0.5 A5:1 F5:1 r:1 | B5:0.5 G5:0.5 D5:0.5 F5:0.5 B4:1 D5:1 | C5:1 E5:1 G5:1 r:1" },
    },
    form: [{ s: "A" }, { s: "A", lead: "alt" }, { s: "B" }, { s: "A" }, { s: "B", lead: "alt" }, { s: "A" }],
  };
  R.add({
    music: MUSIC,
    id: ROOM, title: "The Bakery", sub: "in the back kitchen", building: "bakery", view: [W, H], mark: MARK, needs: ["cupcakes", "plush", "ffart"],
    scripts: ["../cake-stacks/js/art.js?v=20261229fixc", "../cake-stacks/js/candle.js?v=20261224thud"],
    slots: [
      standSlot(1), standSlot(2), standSlot(3),
      { id: "treat", label: "Counter Treat", options: TREATS, tile: treatTile, pickTitle: "What's fresh on the counter?" },
      { id: "bowl", label: "Mixing Bowl", options: BOWLS, tile: bowlTile, pickTitle: "Pick your mixing bowl" },
      { id: "apron", label: "Apron", options: APRONS, tile: apronTile, pickTitle: "Pick your apron" },
      { id: "cake", label: "Table Cake", options: TABLECAKES, tile: tcakeTile, pickTitle: "Which cake is on the little table?" },
      { id: "oven", label: "Oven", options: OVENS, tile: ovenTile, pickTitle: "Pick your oven" },
      { id: "teapot", label: "Teapot", options: TEAPOTS, tile: potTile, pickTitle: "Pick one of Rosie's teapots" },
      { id: "tins", label: "Tea Tins", options: TINSETS, tile: tinsTile, pickTitle: "Pick your tea tins" },
      { id: "shelves", label: "Shelf", options: SHELVES, tile: shelfTile, pickTitle: "Pick your shelf" },
      { id: "wall", label: "Wall", options: WALLS, tile: wallTile, pickTitle: "Pick your wall" },
      { id: "floor", label: "Floor", options: FLOORS, tile: floorTile, pickTitle: "Pick your floor" },
      { id: "awning", label: "Valance", options: AWNINGS, tile: awningTile, pickTitle: "Pick the valance over the window" },
      { id: "rug", label: "Rug", options: RUGS, tile: rugTile, pickTitle: "Pick your rug" },
      // the cupcake you decorate (the activity), saved as hidden picks
      { id: "dLiner", hidden: true, label: "Liner", options: LINERS, tile: () => "" }, { id: "dFrost", hidden: true, label: "Frosting", options: FROSTS, tile: () => "" },
      { id: "dSprinkle", hidden: true, label: "Sprinkles", options: SPRINKLES, tile: () => "" }, { id: "dTopper", hidden: true, label: "Topper", options: TOPPERS, tile: () => "" },
      { id: "dMade", hidden: true, label: "Made", options: MADE, tile: () => "" },
    ],
    activities: [{ id: "decorate", label: "Decorate", title: "Cupcake Time", sub: "decorate a cupcake", icon: CUP_ICON, pin: { x: 38, y: 99 }, open: decorate }],
    groups: [
      { id: "display", label: "Display", slots: ["stand1", "stand2", "stand3", "cake", "treat"] },
      { id: "kitchen", label: "Kitchen", slots: ["oven", "teapot", "tins", "bowl", "apron"] },
      { id: "room", label: "Room", slots: ["wall", "floor", "rug", "awning", "shelves"] },
    ],
    draw,
  });
})();
