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
    return `<path d="M${x + 14},${y + 8} V${y + 24} H${x + 30} M${x + w - 14},${y + 8} V${y + 24} H${x + w - 30}" fill="none" stroke="#4a4a48" stroke-width="2.6" stroke-linejoin="round"/>` +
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
  // ---------- refined woven rugs (Jaime: "the rugs are still an eyesore") ----------
  // rugW(o, cx, cy, wFar, wNear, h): a rug lying flat on the floor in the room's perspective (far edge narrower), drawn
  // in its own flat coordinates u, v (-1..1) so every border and motif is foreshortened with it.
  // o: { style: kilim | persian | runner, depth (plan depth in px, default 0.62 x width), motif (persian medallion:
  // lobed | crescent | sun | star), pal: { b border, g guard, f field, m motif, a accent, e light, fr fringe } }
  function rugW(o, cx, cy, wf, wn, h) {
    const c = o.pal, W2 = (wf + wn) / 4, D2 = (o.depth || (wf + wn) / 2 * .62) / 2;
    const P = (u, v) => { const t = (v + 1) / 2, hw = (wf + (wn - wf) * t) / 2; return f1(cx + u * hw) + "," + f1(cy - h / 2 + t * h); };
    const poly = (pts) => "M" + pts.map(([u, v]) => P(u, v)).join(" L") + "Z";
    const quad = (u0, v0, u1, v1) => poly([[u0, v0], [u1, v0], [u1, v1], [u0, v1]]);
    const U = (px) => px / W2, V = (px) => px / D2;      // plan px to rug units
    const dia = (u, v, r, fill, extra = "") => `<path d="${poly([[u, v - V(r)], [u + U(r), v], [u, v + V(r)], [u - U(r), v]])}" fill="${fill}"${extra}/>`;
    // a stepped (hooked) diamond, the kilim's lozenge
    const step = (u, v, r, fill) => { const q = r / 3, pts = [[0, -3], [1, -3], [1, -2], [2, -2], [2, -1], [3, -1], [3, 1], [2, 1], [2, 2], [1, 2], [1, 3], [-1, 3], [-1, 2], [-2, 2], [-2, 1], [-3, 1], [-3, -1], [-2, -1], [-2, -2], [-1, -2], [-1, -3]];
      return `<path d="${poly(pts.map(([a, b]) => [u + U(a * q), v + V(b * q)]))}" fill="${fill}"/>`; };
    let s = shadowE(cx, cy + h / 2 + 1, (wn / 2) * .96, 3.4, .16);
    // fringe on the two short ends (near and far), knotted tassels
    const fr = (v, dir) => { let g = ""; for (let i = 0; i <= 18; i++) { const u = -.92 + i * 1.84 / 18, p = P(u, v).split(",").map(Number);
      g += `<path d="M${f1(p[0])},${f1(p[1])} l${f1((i % 2 ? .6 : -.6))},${f1(dir * (dir > 0 ? 6 : 3.2))}" stroke="${c.fr}" stroke-width="1.5" stroke-linecap="round"/>`; } return g; };
    s += fr(-1, -1) + fr(1, 1);
    const bU = U(o.bw || 12), bV = V(o.bw || 12), gU = U(3), gV = V(3);
    s += `<path d="${quad(-1, -1, 1, 1)}" fill="${c.b}"/>`;
    // the border motif, round the band
    const bm = (u, v) => o.style === "persian" ? dia(u, v, 3.6, c.m) + dia(u, v, 1.6, c.e) : step(u, v, 4.2, c.a);
    for (let i = 0; i < 13; i++) { const u = -1 + bU / 2 + (2 - bU) * (i + .5) / 13; s += bm(u, -1 + bV / 2) + bm(u, 1 - bV / 2); }
    for (let i = 0; i < 5; i++) { const v = -1 + bV + (2 - 2 * bV) * (i + .5) / 5; s += bm(-1 + bU / 2, v) + bm(1 - bU / 2, v); }
    s += `<path d="${quad(-1 + bU, -1 + bV, 1 - bU, 1 - bV)}" fill="${c.g}"/><path d="${quad(-1 + bU + gU, -1 + bV + gV, 1 - bU - gU, 1 - bV - gV)}" fill="${c.f}"/>`;
    const fu = 1 - bU - gU, fv = 1 - bV - gV;
    if (o.style === "persian") {
      // corner spandrels, a lobed central medallion with its pendants, little flowers in the field
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => { s += `<path d="${poly([[a * fu, b * fv], [a * (fu - U(30)), b * fv], [a * (fu - U(18)), b * (fv - V(8))], [a * (fu - U(8)), b * (fv - V(18))], [a * fu, b * (fv - V(30))]])}" fill="${c.m}"/>`; });
      const R = 34, lob = (r, fill) => { const pts = []; for (let k = 0; k < 32; k++) { const ang = k / 32 * Math.PI * 2, rr = r * (1 + .1 * Math.cos(ang * 8)); pts.push([U(rr * Math.cos(ang)), V(rr * Math.sin(ang))]); } return `<path d="${poly(pts)}" fill="${fill}"/>`; };
      s += dia(0, -V(R + 10), 8, c.m) + dia(0, V(R + 10), 8, c.m) + lob(R, c.m) + lob(R * .72, c.e) + lob(R * .52, c.a);
      if (o.motif === "crescent") { const pts = []; for (let k = 0; k <= 20; k++) { const ang = -Math.PI / 2 + k / 20 * Math.PI; pts.push([U(-15 * Math.cos(ang) + 2), V(15 * Math.sin(ang))]); } for (let k = 20; k >= 0; k--) { const ang = -Math.PI / 2 + k / 20 * Math.PI; pts.push([U(-8 * Math.cos(ang) + 2), V(13 * Math.sin(ang))]); } s += `<path d="${poly(pts)}" fill="${c.e}"/>`; }
      else if (o.motif === "sun" || o.motif === "star") { const n = o.motif === "sun" ? 12 : 5, pts = []; for (let k = 0; k < n * 2; k++) { const ang = -Math.PI / 2 + k * Math.PI / n, rr = k % 2 ? (o.motif === "sun" ? 11 : 7) : (o.motif === "sun" ? 16 : 17); pts.push([U(rr * Math.cos(ang)), V(rr * Math.sin(ang))]); } s += `<path d="${poly(pts)}" fill="${c.e}"/>`; }
      else s += dia(0, 0, 10, c.e) + dia(0, 0, 5, c.m);
      [[-.55, -.45], [.55, -.45], [-.55, .45], [.55, .45], [-.75, 0], [.75, 0]].forEach(([u, v]) => { s += dia(u * fu, v * fv, 5, c.a) + dia(u * fu, v * fv, 2, c.e); });
    } else if (o.style === "runner") {
      // a flatweave: three bands of small diamonds across, wavy lines between
      [-.5, 0, .5].forEach((v, j) => { for (let i = 0; i < 9; i++) { const u = -fu + (2 * fu) * (i + .5) / 9; s += dia(u, v * fv, j === 1 ? 7 : 5, j === 1 ? c.m : c.a) + (j === 1 ? dia(u, v * fv, 3, c.e) : ""); } });
      [-.25, .25].forEach((v) => { let pts = ""; for (let i = 0; i <= 24; i++) { const u = -fu + 2 * fu * i / 24; pts += (i ? " L" : "M") + P(u, v * fv + V(i % 2 ? 2 : -2)); } s += `<path d="${pts}" fill="none" stroke="${c.e}" stroke-width="1.4" stroke-linejoin="round"/>`; });
    } else {
      // kilim: three big stepped lozenges in a row, rows of small hooks above and below
      const n = o.n || 3; for (let i = 0; i < n; i++) { const u = -fu + 2 * fu * (i + .5) / n, r = Math.min(26, W2 * fu / n * .8);
        s += step(u, 0, r, c.m) + step(u, 0, r * .62, c.a) + step(u, 0, r * .3, c.e); }
      [-.72, .72].forEach((v) => { for (let i = 0; i < 2 * n + 2; i++) { const u = -fu + 2 * fu * (i + .5) / (2 * n + 2); s += dia(u, v * fv, 4, c.m); } });
    }
    // the weave: faint weft lines across, and a soft shade on the far half
    for (let k = 1; k < 14; k++) { const v = -1 + k * 2 / 14; s += `<path d="M${P(-1, v)} L${P(1, v)}" stroke="#3a2a1a" stroke-width=".9" opacity=".07"/>`; }
    s += `<path d="${quad(-1, -1, 1, -.2)}" fill="#3a2a1a" opacity=".05"/><path d="${quad(-1, -1, 1, 1)}" fill="none" ${S(1.6)}/>`;
    return s;
  }
  // a round braided rag rug lying on the floor: rounds of plait wound out from the middle, cols = [c, darker] pairs
  function braidRug(cx, cy, rx, ry, cols, n = 9) {
    let s = shadowE(cx, cy + ry * .25, rx * .98, ry * .9, .14);
    const seq = [0, 0, 1, 2, 2, 1, 0, 2, 1, 0, 1];
    for (let i = 0; i < n; i++) { const k = 1 - i / n, [c, d] = cols[seq[i % seq.length]], a = rx * k, b = ry * k, w = rx / n;
      s += `<ellipse cx="${cx}" cy="${cy}" rx="${f1(a)}" ry="${f1(b)}" fill="${c}"${i === 0 ? ` ${S(1.6)}` : ""}/>` +
        `<ellipse cx="${cx}" cy="${cy}" rx="${f1(a - w / 2)}" ry="${f1(Math.max(.8, b - w / 2 * ry / rx))}" fill="none" stroke="${d}" stroke-width="${f1(w * .55)}" stroke-dasharray="${f1(w * .3)} ${f1(w * .36)}" opacity=".8"/>` +
        `<ellipse cx="${cx}" cy="${cy}" rx="${f1(a - w)}" ry="${f1(Math.max(.6, b - w * ry / rx))}" fill="none" stroke="#3a2a1a" stroke-width=".8" opacity=".18"/>`; }
    return s + `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" ${S(1.6)}/>`;
  }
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
    { id: "cocoa", name: "Walnut", kind: "plain", base: "#8a5a3a", tie: "#d4a843" },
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
    { id: "rose", name: "Madder Rose", c: "#c98478", d: "#ad6a5f", t: "#efe4cc" }, { id: "mint", name: "Moss", c: "#7d8f55", d: "#687a44", t: "#e8a33a" },
    { id: "butter", name: "Mustard", c: "#d4a843", d: "#b8902f", t: "#b8643e" }, { id: "sky", name: "Dusty Blue", c: "#7d97b5", d: "#66809e", t: "#efe4cc" },
    { id: "peach", name: "Rust", c: "#b8643e", d: "#9c5232", t: "#e8a33a" }, { id: "cream", name: "Linen", c: "#efe4cc", d: "#d6c8a6", t: "#d9574a" },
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
  const TEAPOTS = [
    { id: "berries", name: "Strawberry Patch", pt: "#fff6ea", ld: "#ee6a6a", kn: "#9fd8a8", band: "#9fd8a8", m: "berry" },
    { id: "pink", name: "Rosebud Pink", pt: "#fff6ea", ld: "#f7b2cc", kn: "#fff6ea", band: "#f7b2cc", m: "rose", mc: "#f7b2cc" },
    { id: "butter", name: "Rosebud Butter", pt: "#fff6ea", ld: "#fbe6a2", kn: "#f7b2cc", band: "#fbe6a2", m: "rose", mc: "#f7b2cc" },
    { id: "blue", name: "Butter and Blue", pt: "#fff6ea", ld: "#c4dcf2", kn: "#fbe6a2", band: "#c4dcf2", m: "rose", mc: "#fbe6a2" },
    { id: "peach", name: "Peach and Sage", pt: "#fff6ea", ld: "#cfe2c4", kn: "#ffd5b6", band: "#cfe2c4", m: "rose", mc: "#ffd5b6" },
    { id: "hearts", name: "Mint Hearts", pt: "#c6e8c8", ld: "#fff0b8", kn: "#f7b2cc", band: "#fff0b8", m: "heart", mc: "#fff6ea" },
  ];
  // The Usual's tea tins (the-usual/js/art.js), three to a set
  const TINSETS = [
    { id: "merchant", name: "Tea Merchant", t: [{ lid: "blue", shape: "round", motif: "leaf" }, { lid: "green", shape: "square", motif: "twin" }, { lid: "coral", shape: "scallop", motif: "flower" }] },
    { id: "rose", name: "Rose Garden", t: [{ lid: "pink", shape: "scallop", motif: "heart" }, { lid: "coral", shape: "round", motif: "flower" }, { lid: "pink", shape: "square", motif: "star", bow: 1 }] },
    { id: "sunny", name: "Sunny Morning", t: [{ lid: "butter", shape: "round", motif: "star" }, { lid: "green", shape: "scallop", motif: "leaf" }, { lid: "butter", shape: "square", motif: "flower" }] },
    { id: "cocoa", name: "Cocoa and Cream", t: [{ lid: "cocoa", shape: "square", motif: "dot" }, { lid: "pink", shape: "round", motif: "heart" }, { lid: "cocoa", shape: "scallop", motif: "leaf" }] },
    { id: "evening", name: "Evening Blend", t: [{ lid: "blue", shape: "scallop", motif: "star", bow: 1 }, { lid: "coral", shape: "square", motif: "heart" }, { lid: "blue", shape: "round", motif: "twin" }] },
  ];

  // The Usual's tin, copied from the-usual/js/art.js (tinParts and the bits it uses), so this room can draw tins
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
      `<rect x="-28" y="-58" width="56" height="58" rx="8" fill="${BODY}"/>` +
      `<g class="t-band"><rect x="-27" y="-13.5" width="54" height="7.5" fill="${band}"/></g>` +
      `<rect x="-28" y="-58" width="56" height="58" rx="8" fill="none" stroke="${O}" stroke-width="2.4"/>` +
      `<g transform="translate(0 -33)"><g class="t-label">${LABELS[t.shape] || LABELS.round}</g><g class="t-motif">${(MOTIF[t.motif] || MOTIF.leaf)()}</g></g>` +
      `<g class="t-lid"><rect x="-30.5" y="-71" width="61" height="16" rx="6" fill="${lid}" stroke="${O}" stroke-width="2.4"/><path d="M-24,-59.6 H24" stroke="${t.lid === "butter" ? "#fffaf3" : GOLD}" stroke-width="2" fill="none"/>` +
      (t.bow ? `<g class="t-bow" stroke="${O}" stroke-width="1.5" fill="#fffaf3"><path d="M0,-57.6 L-8.2,-62.2 V-53Z"/><path d="M0,-57.6 L8.2,-62.2 V-53Z"/><circle cx="0" cy="-57.6" r="2.4"/></g>` : "") + `</g></g>`;
  }
    return tinParts;
  })();
  const tinSet = (o, x, y, k = .32, gap = 21) => o.t.map((t, i) => `<g transform="translate(${x + (i - 1) * gap} ${y}) scale(${k})">${tinParts(t)}</g>`).join("");

  // Rosie's teapot shapes (spot-of-tea/js/rosie.js), drawn in her 200 x 250 space: no face, it's a teapot on a shelf
  const RB = "M100,96 C152,96 178,126 178,166 C178,208 148,232 100,232 C52,232 22,208 22,166 C22,126 48,96 100,96 Z";
  const RSPOUT = "M40,178 C22,172 14,152 8,128 C6,120 14,115 19,121 C27,138 34,146 46,148 Z";
  const RLID = "M60,100 C60,76 80,64 100,64 C120,64 140,76 140,100 Z", RRIM = "M52,96 C52,90 58,88 64,88 H136 C142,88 148,90 148,96 C148,102 142,104 136,104 H64 C58,104 52,102 52,96 Z";
  const RHANDLE = "M166,132 C196,124 206,180 172,196";
  const rberry = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0,-6 C7,-8 11,-3 10,3 C9,8 4,12 0,14 C-4,12 -9,8 -10,3 C-11,-3 -7,-8 0,-6 Z" fill="#ee6a6a"/>` +
    `<g fill="#ffe7a3"><circle cx="-4" cy="1" r="1.3"/><circle cx="3" cy="-1" r="1.3"/><circle cx="0" cy="6" r="1.3"/></g><path d="M-7,-6 L-2,-4 L0,-9 L2,-4 L7,-6 L4,-2 Q0,0 -4,-2 Z" fill="#7cc46a"/></g>`;
  const rrose = (x, y, k, c) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-12,4 C-16,-2 -12,-6 -7,-4 M12,4 C16,-2 12,-6 7,-4" fill="#9fd8a8"/><ellipse cx="-11" cy="2" rx="6" ry="3.4" fill="#9fd8a8" transform="rotate(-30 -11 2)"/><ellipse cx="11" cy="2" rx="6" ry="3.4" fill="#9fd8a8" transform="rotate(30 11 2)"/>` +
    `<circle r="8" fill="${c}"/><path d="M-3,-1 C-3,-5 4,-5 4,0 C4,4 -2,5 -4,2" fill="none" stroke="#fff6ea" stroke-width="2.4" stroke-linecap="round"/></g>`;
  const rheart = (x, y, k, c) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0,9 C-14,0 -9,-12 0,-5 C9,-12 14,0 0,9Z" fill="${c}"/></g>`;
  function teapot(o, pid, x, y, k = .27, steam = "") {
    const MOT = [[56, 136], [144, 136], [100, 122], [40, 178], [160, 178], [100, 168], [70, 208], [130, 208]];
    const m = MOT.map(([mx, my]) => o.m === "berry" ? rberry(mx, my, 1.25) : o.m === "heart" ? rheart(mx, my, 1.15, o.mc) : rrose(mx, my, 1, o.mc)).join("");
    const band = `<path d="M0,214 Q10,206 20,214 Q30,206 40,214 Q50,206 60,214 Q70,206 80,214 Q90,206 100,214 Q110,206 120,214 Q130,206 140,214 Q150,206 160,214 Q170,206 180,214 Q190,206 200,214 V240 H0 Z" fill="${o.band}"/>`;
    const sw = 1.8 / k;
    return `<g transform="translate(${x - 100 * k} ${y - 232 * k}) scale(${k})">` + steam +
      `<path d="${RHANDLE}" fill="none" stroke="${INK}" stroke-width="26" stroke-linecap="round"/><path d="${RHANDLE}" fill="none" stroke="${o.pt}" stroke-width="12" stroke-linecap="round"/>` +
      `<path d="${RSPOUT}" fill="${o.pt}" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/>` +
      `<defs><clipPath id="${pid}"><path d="${RB}"/></clipPath></defs><path d="${RB}" fill="${o.pt}"/><g clip-path="url(#${pid})">${m}${band}</g><path d="${RB}" fill="none" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/>` +
      `<path d="${RLID}" fill="${o.ld}" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/><circle cx="100" cy="58" r="11" fill="${o.kn}" stroke="${INK}" stroke-width="${sw * .9}"/>` +
      `<path d="${RRIM}" fill="${o.ld}" stroke="${INK}" stroke-width="${sw * .9}" stroke-linejoin="round"/></g>`;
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
        .forEach(([cx, cy, rx, ry], i) => { tex += `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${i % 3 ? o.c : o.l}"/>`; });
      return `<defs><clipPath id="${id}"><path d="${D}"/></clipPath></defs>` +
        `<rect x="68" y="226" width="22" height="30" fill="${o.d}" ${S(1.8)}/><rect x="64" y="220" width="30" height="8" rx="1.5" fill="${o.c}" ${S(1.6)}/>` +
        `<path d="${D}" fill="${o.m}"/><g clip-path="url(#${id})">${tex}<path d="M106,250 C140,262 150,300 150,352 H118 C118,310 112,276 96,256Z" fill="#3a2a1a" opacity=".16"/></g><path d="${D}" fill="none" ${S(2.2)}/>` +
        `<rect x="12" y="346" width="136" height="78" fill="${o.c}" ${S(2.2)}/><path d="M12,346 H148 V352 H12Z" fill="${o.l}" ${S(1.6)}/><rect x="120" y="352" width="28" height="72" fill="#3a2a1a" opacity=".14"/>` +
        `<path d="M44,340 V312 C44,292 60,282 80,282 C100,282 116,292 116,312 V340Z" fill="#3a2a1a" ${S(1.8)}/><path d="M50,340 V316 C50,300 62,290 80,290" fill="none" stroke="#5a3e2a" stroke-width="3"/>` + fire(70, 338) +
        `<rect x="34" y="338" width="92" height="9" rx="1.5" fill="${o.m}" ${S(1.6)}/>` +
        `<path d="M40,424 V394 C40,380 120,380 120,394 V424Z" fill="#3a2a1a" ${S(1.8)}/>` +
        [[58, 412], [80, 412], [102, 412], [69, 398], [91, 398]].map(([lx, ly], i) => { const a = [20, 140, 260, 80, 200][i] * Math.PI / 180, cr = (r) => `${f1(lx + r * Math.cos(a))},${f1(ly + r * Math.sin(a))}`;
          // a cut log end: rough bark round the edge, pale wood, growth rings slightly off centre, a crack
          return `<path d="M${lx - 9.6},${ly} C${lx - 10},${ly - 6} ${lx - 5},${ly - 10.2} ${lx + .6},${ly - 9.8} C${lx + 6},${ly - 10} ${lx + 10.2},${ly - 5} ${lx + 9.6},${ly + .6} C${lx + 10},${ly + 6} ${lx + 5},${ly + 10} ${lx - .4},${ly + 9.8} C${lx - 6},${ly + 10.2} ${lx - 9.8},${ly + 5.4} ${lx - 9.6},${ly}Z" fill="#6e4630" ${S(1.5)}/>` +
            `<circle cx="${lx}" cy="${ly}" r="7" fill="#d8a874"/><circle cx="${f1(lx + .8)}" cy="${f1(ly - .4)}" r="4.6" fill="none" stroke="#b8824e" stroke-width="1"/><circle cx="${f1(lx + 1.2)}" cy="${f1(ly - .6)}" r="2.2" fill="none" stroke="#b8824e" stroke-width="1"/>` +
            `<path d="M${cr(1.6)} L${cr(6.6)}" stroke="#8a5a3a" stroke-width="1.1" stroke-linecap="round"/><path d="M${lx - 8.4},${ly - 2} l-1.4,1 M${lx + 6},${ly - 7.6} l1,-1.4" stroke="#4a3424" stroke-width="1" stroke-linecap="round"/>`; }).join("");
    }
    return `<path d="M24,408 L22,424 M136,408 L138,424" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M24,408 L22,424 M136,408 L138,424" stroke="#4a4a48" stroke-width="2.4" stroke-linecap="round"/>` +
      // a copper kettle on the hob
      `<path d="M92,250 C88,232 124,232 120,250Z" fill="#b87048" ${S(1.6)}/><path d="M96,236 C98,224 114,224 116,236" fill="none" ${S(1.8)}/><path d="M120,246 L132,238" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><path d="M120,246 L132,238" stroke="#b87048" stroke-width="1.8" stroke-linecap="round"/><path d="M96,240 Q100,236 104,238" stroke="#d8a874" stroke-width="1.6" fill="none" stroke-linecap="round"/>` +
      `<path d="M14,262 L20,250 H140 L146,262Z" fill="${o.l}" ${S(1.8)}/><ellipse cx="50" cy="256" rx="14" ry="3" fill="#4a4a48"/><ellipse cx="106" cy="256" rx="14" ry="3" fill="#4a4a48"/>` +
      `<rect x="14" y="262" width="132" height="148" rx="3" fill="${o.c}" ${S(2.2)}/><rect x="16" y="264" width="6" height="144" fill="${o.l}"/><rect x="132" y="264" width="12" height="144" fill="${o.d}"/>` +
      [40, 62, 84, 106].map((x) => `<circle cx="${x}" cy="274" r="3.4" fill="#c9a050" ${S(1.3)}/>`).join("") +
      `<rect x="30" y="284" width="100" height="5" rx="2.5" fill="#c9a050" ${S(1.4)}/>` +
      `<rect x="26" y="292" width="108" height="76" rx="3" fill="${o.d}" ${S(1.7)}/><rect x="38" y="302" width="84" height="44" rx="2" fill="#3a2a1a" ${S(1.4)}/>` +
      `<ellipse cx="64" cy="336" rx="15" ry="8" fill="#c98a52" ${S(1.3)}/><ellipse cx="96" cy="337" rx="13" ry="7" fill="#d8a874" ${S(1.3)}/><path d="M58,334 l6,-3 M90,335 l6,-3" stroke="#8a5a3a" stroke-width="1.4" stroke-linecap="round"/>` +
      `<path d="M42,306 L52,306 L42,318Z" fill="#e8f2ee" opacity=".35"/>` +
      `<rect x="26" y="376" width="108" height="26" rx="3" fill="${o.d}" ${S(1.6)}/><rect x="66" y="386" width="28" height="5" rx="2.5" fill="#c9a050" ${S(1.3)}/>`;
  }

  // the valance over the window: a gathered pelmet on a brass rod, three soft swags with a braid along the hem
  function awning(o, x = 8, w = 142, y = 58) {
    const sw = w / 3; let hem = `M${x},${y + 18}`;
    for (let i = 0; i < 3; i++) hem += ` C${f1(x + i * sw + sw * .25)},${y + 30} ${f1(x + i * sw + sw * .75)},${y + 30} ${f1(x + (i + 1) * sw)},${y + 18}`;
    let folds = ""; for (let i = 1; i < 9; i++) { const fx = x + i * w / 9; folds += `<path d="M${f1(fx)},${y + 4} V${y + 20}" stroke="${o.d}" stroke-width="1.6" stroke-linecap="round"/>`; }
    return `<path d="M${x - 6},${y + 1} H${x + w + 6}" stroke="${INK}" stroke-width="4.4" stroke-linecap="round"/><path d="M${x - 6},${y + 1} H${x + w + 6}" stroke="#c9a050" stroke-width="2" stroke-linecap="round"/>` +
      `<path d="${hem} V${y} H${x}Z" fill="${o.c}" ${S(1.8)}/>` + folds +
      `<path d="${hem.replace(/,(\d+(\.\d+)?)/g, (m, n) => "," + f1(+n - 3))}" fill="none" stroke="${o.t}" stroke-width="2" stroke-linecap="round"/>` +
      `<circle cx="${x - 7}" cy="${y + 1}" r="3.4" fill="#c9a050" ${S(1.3)}/><circle cx="${x + w + 7}" cy="${y + 1}" r="3.4" fill="#c9a050" ${S(1.3)}/>`;
  }

  // a treat on the counter: its middle at x, sitting on y; k scales it
  function treat(id, x, y, k = 1) {
    const g = (s) => `<g transform="translate(${x} ${y}) scale(${k})">${s}</g>`;
    const plate = `<ellipse cx="0" cy="-3" rx="30" ry="6.5" fill="#f5ecd6" ${S(1.6)}/><ellipse cx="0" cy="-4" rx="20" ry="3.2" fill="#e6d8b8"/>`;
    const bun = (bx, by) => `<circle cx="${bx}" cy="${by}" r="11" fill="#c98a52" ${S(1.6)}/><path d="M${bx - 5},${by - 2} C${bx - 5},${by - 7} ${bx + 4},${by - 7} ${bx + 4},${by - 1} C${bx + 4},${by + 3} ${bx - 2},${by + 3} ${bx - 2},${by - 1}" fill="none" stroke="#74482d" stroke-width="1.8" stroke-linecap="round"/>` +
      `<path d="M${bx - 8},${by - 5} C${bx - 3},${by - 9} ${bx + 4},${by - 9} ${bx + 8},${by - 5}" fill="none" stroke="#f5ecd6" stroke-width="2.4" stroke-linecap="round"/>`;
    if (id === "buns") return g(plate + bun(-13, -14) + bun(13, -14) + bun(0, -26));
    if (id === "pie") return g(plate + `<path d="M-26,-8 C-26,-22 26,-22 26,-8 C26,-4 -26,-4 -26,-8Z" fill="#b85a4a" ${S(1.7)}/>` +
      `<path d="M-18,-18 L18,-8 M-6,-21 L22,-13 M-22,-12 L4,-6 M18,-19 L-14,-7 M6,-21 L-22,-10" stroke="#d8a874" stroke-width="3.2" stroke-linecap="round"/>` +
      `<path d="M-28,-8 C-28,-2 28,-2 28,-8 L27,-4 C18,0 -18,0 -27,-4Z" fill="#c98a52" ${S(1.6)}/>`);
    if (id === "donuts") {
      const dn = (dx, dy, ice) => `<ellipse cx="${dx}" cy="${dy}" rx="14" ry="10" fill="#c98a52" ${S(1.6)}/><path d="M${dx - 12},${dy - 2} C${dx - 12},${dy - 10} ${dx + 12},${dy - 10} ${dx + 12},${dy - 2} C${dx + 8},${dy + 3} ${dx + 4},${dy - 1} ${dx},${dy + 2} C${dx - 4},${dy - 1} ${dx - 8},${dy + 3} ${dx - 12},${dy - 2}Z" fill="${ice}"/>` +
        `<ellipse cx="${dx}" cy="${dy - 3}" rx="4.2" ry="2.6" fill="#a8743f" ${S(1.3)}/><path d="M${dx - 9},${dy - 5} Q${dx - 6},${dy - 8} ${dx - 2},${dy - 8}" stroke="#f5ecd6" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".7"/>`;
      return g(plate + dn(-13, -12, "#c98478") + dn(13, -12, "#8a5a3a") + dn(0, -24, "#d4a843"));
    }
    if (id === "croissants") {
      const cr = (cx, cy, r) => `<g transform="translate(${cx} ${cy}) rotate(${r})"><path d="M-18,4 C-16,-8 -6,-12 0,-12 C6,-12 16,-8 18,4 C12,2 10,-1 8,0 C4,-4 -4,-4 -8,0 C-10,-1 -12,2 -18,4Z" fill="#d4a04e" ${S(1.6)}/>` +
        `<path d="M-6,-11 C-8,-6 -8,-3 -8,0 M6,-11 C8,-6 8,-3 8,0 M0,-12 V-4" fill="none" stroke="#a8743f" stroke-width="1.7" stroke-linecap="round"/></g>`;
      return g(`<path d="M-30,-4 C-30,2 30,2 30,-4 L26,-14 H-26Z" fill="#a8743f" ${S(1.7)}/><path d="M-27,-9 H27 M-18,-14 L-16,-2 M-6,-14 V-1 M6,-14 V-1 M18,-14 L16,-2" stroke="#8a5a3a" stroke-width="1.4"/>` + cr(-11, -18, -8) + cr(11, -18, 8) + cr(0, -28, 0));
    }
    if (id === "jar") return g(`<rect x="-20" y="-50" width="40" height="48" rx="8" fill="#b9d6d3" ${S(1.7)}/><rect x="-15" y="-58" width="30" height="9" rx="2" fill="#c49a6c" ${S(1.6)}/>` +
      [[-8, -14], [7, -12], [0, -26], [-9, -36], [8, -38]].map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="8" fill="#c98a52" ${S(1.4)}/><path d="M${cx - 3},${cy - 2} l1.5,1 M${cx + 2},${cy + 1} l1.5,1 M${cx},${cy - 5} l1.5,.5" stroke="#5a3e2a" stroke-width="2" stroke-linecap="round"/>`).join("") +
      `<path d="M-14,-44 C-16,-34 -16,-24 -14,-14" stroke="#e8f2ee" stroke-width="2.4" stroke-linecap="round" fill="none"/>`);
    const mac = (mx, my, c, f) => `<rect x="${mx - 13}" y="${my - 5}" width="26" height="8" rx="4" fill="${c}" ${S(1.5)}/><rect x="${mx - 11}" y="${my - 8}" width="22" height="4" rx="2" fill="${f}" ${S(1.2)}/><rect x="${mx - 13}" y="${my - 15}" width="26" height="8" rx="4" fill="${c}" ${S(1.5)}/>`;
    return g(plate + mac(-14, -8, "#c98478", "#f5ecd6") + mac(14, -8, "#a3b58e", "#f5ecd6") + mac(0, -24, "#d4a843", "#b8643e"));
  }

  // the apron, hung from a peg at (x, y)
  function apron(o, pid, x, y, k = 1) {
    const B = "M-14,6 H14 L15,26 C26,28 30,32 30,40 L26,92 C14,98 -14,98 -26,92 L-30,40 C-30,32 -26,28 -15,26Z";
    return `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-9,4 C-9,-6 9,-6 9,4" fill="none" stroke="${o.tie}" stroke-width="3" stroke-linecap="round"/>` +
      `<path d="${B}" fill="url(#${pid})" ${S(1.8 / k)}/><path d="M12,30 C20,40 18,70 22,94 C24,94 25,93 26,92 L30,40 C30,32 26,28 15,26Z" fill="#3a2a1a" opacity=".14"/>` +
      `<path d="M-8,34 C-10,54 -6,74 -10,94 M6,36 C8,56 4,76 8,95" fill="none" stroke="#3a2a1a" stroke-width="1.6" opacity=".14"/>` +
      `<rect x="-14" y="52" width="28" height="22" rx="3" fill="url(#${pid})" ${S(1.5 / k)}/><path d="M-14,57 H14" stroke="${o.tie}" stroke-width="2"/>` +
      `<circle cx="0" cy="0" r="3.4" fill="#74482d" ${S(1.4 / k)}/></g>`;
  }

  // the mixing bowl with batter and a whisk; its middle at x, sitting on y
  function bowl(o, x, y, k = 1, anim = "") {
    return `<g transform="translate(${x} ${y}) scale(${k})"><g class="${anim}"><path d="M10,-30 L22,-62" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M10,-30 L22,-62" stroke="#c49a6c" stroke-width="2.4" stroke-linecap="round"/>` +
      `<path d="M6,-24 C0,-36 4,-46 12,-40 M14,-26 C12,-40 20,-46 22,-36 M6,-24 C8,-34 16,-40 18,-32" fill="none" stroke="#8d98a2" stroke-width="2" stroke-linecap="round"/></g>` +
      `<ellipse cx="0" cy="-26" rx="32" ry="7" fill="${o.batter}" ${S(1.6)}/>` +
      `<path d="M-34,-27 C-34,-8 -18,0 0,0 C18,0 34,-8 34,-27 C30,-22 16,-19 0,-19 C-16,-19 -30,-22 -34,-27Z" fill="${o.c}" ${S(1.9)}/>` +
      `<path d="M14,-20 C24,-21 31,-24 34,-27 C34,-14 26,-4 12,-1Z" fill="#3a2a1a" opacity=".13"/><path d="M-28,-20 C-27,-12 -22,-7 -16,-4" fill="none" stroke="${o.l}" stroke-width="2.4" stroke-linecap="round"/>` +
      `<path d="M-30,-15 C-16,-10 16,-10 30,-15" fill="none" stroke="${o.band || o.d}" stroke-width="${o.band ? 3 : 2}" stroke-linecap="round"/></g>`;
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
    { id: "pink", name: "Madder", c: "#c98478", d: "#ad6a5f" }, { id: "mint", name: "Sage", c: "#a3b58e", d: "#8a9c76" }, { id: "butter", name: "Mustard", c: "#d4a843", d: "#b8902f" },
    { id: "sky", name: "Dusty Blue", c: "#7d97b5", d: "#66809e" }, { id: "lilac", name: "Plum", c: "#a8879c", d: "#8a6a80" }, { id: "cocoa", name: "Walnut", c: "#8a5a3a", d: "#6e4630" },
  ];
  const LX = { linen: { c: "#efe4cc", d: "#d0c19c" }, kraft: { c: "#c49a6c", d: "#a67c50" }, indigo: { c: "#4f6688", d: "#3e5374" } };
  const FROSTS = [
    { id: "vanilla", name: "Vanilla", c: "#f2e6c8", d: "#d8c8a0" }, { id: "strawberry", name: "Strawberry", c: "#e2a69a", d: "#c98478" }, { id: "chocolate", name: "Chocolate", c: "#8a5a3a", d: "#6e4630" },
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
    return [`<path d="M-26,-24 C-30,-34 -20,-38 -14,-36 C-12,-42 12,-42 14,-36 C20,-38 30,-34 26,-24Z" fill="${f.c}"/>` + sh("M-26,-24 C-27,-28 -25,-30 -22,-30 C-10,-27 10,-27 22,-30 C25,-30 27,-28 26,-24Z") +
        `<path d="M-21,-33 C-18,-36 -15,-36 -13,-35" ${hi}/><path d="M-26,-24 C-30,-34 -20,-38 -14,-36 C-12,-42 12,-42 14,-36 C20,-38 30,-34 26,-24Z" fill="none" ${SK(1.8)}/>`,
      `<path d="M-19,-36 C-22,-45 -12,-49 -6,-46 C-2,-51 8,-50 10,-45 C18,-47 22,-40 18,-35 C8,-37 -8,-37 -19,-36Z" fill="${f.c}"/>` + sh("M-19,-36 C-20,-39 -18,-41 -15,-40 C-5,-38 7,-38 16,-40 C19,-40 19,-37 18,-35 C8,-37 -8,-37 -19,-36Z") +
        `<path d="M-15,-43 C-12,-46 -9,-46 -7,-45" ${hi}/><path d="M-19,-36 C-22,-45 -12,-49 -6,-46 C-2,-51 8,-50 10,-45 C18,-47 22,-40 18,-35" fill="none" ${SK(1.8)}/>`,
      `<path d="M-10,-46 C-12,-55 -2,-60 2,-56 C8,-58 12,-52 9,-46 C3,-47 -4,-47 -10,-46Z" fill="${f.c}"/>` + sh("M-10,-46 C-10,-48 -8,-50 -6,-49 C-1,-48 4,-48 7,-49 C9,-49 9,-47 9,-46 C3,-47 -4,-47 -10,-46Z") +
        `<path d="M-6,-53 C-4,-55 -2,-55 -1,-54" ${hi}/><path d="M2,-56 C4,-60 1,-63 -1,-62" fill="none" ${SK(1.6)}/><path d="M-10,-46 C-12,-55 -2,-60 2,-56 C8,-58 12,-52 9,-46" fill="none" ${SK(1.8)}/>`];
  }
  // the parts of a cupcake, standing on 0,0 (about 52 wide and 62 tall)
  const cupParts = {
    liner: (l) => {
      let pl = ""; for (let i = 0; i < 6; i++) { const t0 = -23 + i * 46 / 6, t1 = t0 + 46 / 6, b0 = -19 + i * 38 / 6, b1 = b0 + 38 / 6;
        if (i % 2) pl += `<path d="M${f1(t0)},-23.5 L${f1(t1)},-23.5 L${f1(b1)},-.5 L${f1(b0)},-.5Z" fill="${l.d}" opacity=".55"/>`; }
      return `<path d="M-19,0 L-23,-24 H23 L19,0Z" fill="${l.c}"/>${pl}` +
        `<path d="M-14.7,-1 L-17.3,-23 M-8.3,-1 L-9.7,-23 M-2,-1 L-2.2,-23 M4.3,-1 L4.9,-23 M10.6,-1 L12.3,-23" stroke="${l.d}" stroke-width="${f1(1.1 / CUPK * 1.6)}" stroke-linecap="round" opacity=".7"/>` +
        `<path d="M10,-23.4 H22.6 L18.8,-.6 H8.8Z" fill="#3a2a1a" opacity=".12"/><path d="M-22.6,-21.5 H22.6" stroke="#fff8e8" stroke-width="${f1(1.4 / CUPK * 1.6)}" opacity=".35"/>` +
        `<path d="M-19,0 L-23,-24 H23 L19,0Z" fill="none" ${SK(1.8)}/>`;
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
      if (t.id === "strawberry") return `<path d="M0,-55 C7,-57 11,-62 10,-67 C9,-73 4,-74 0,-71 C-4,-74 -9,-73 -10,-67 C-11,-62 -7,-57 0,-55Z" fill="#c8453c" ${SK(1.5)}/><path d="M-5,-71 L-2,-74 L0,-70 L2,-74 L5,-71" fill="#6e9a52" ${SK(1.2)}/><path d="M-4,-64 l1,-1 M3,-66 l1,-1 M0,-60 l1,-1" stroke="#ecd28a" stroke-width="${f1(1.4 / CUPK)}" stroke-linecap="round"/>`;
      if (t.id === "star") return `<path d="M0,-56 V-60" ${SK(1.5)}/><path d="${starPath(0, -66, 8)}" fill="#e8a33a" ${SK(1.5)}/>`;
      if (t.id === "heart") return `<path d="M0,-55 C-9,-61 -7,-70 0,-66 C7,-70 9,-61 0,-55Z" fill="#d9574a" ${SK(1.5)}/>`;
      if (t.id === "candle") return `<rect x="-2.6" y="-72" width="5.2" height="16" rx="1" fill="#8fb8d8" ${SK(1.3)}/><path d="M-2.6,-62 L2.6,-66" stroke="#f5ecd6" stroke-width="${f1(1.4 / CUPK)}"/><path d="M0,-73 C-3,-76 -1,-80 0,-82 C1,-80 3,-76 0,-73Z" fill="#e8a33a" ${SK(1.2)}/>`;
      if (t.id === "flower") return [0, 72, 144, 216, 288].map((a) => `<ellipse cx="${(4.6 * Math.sin(a * Math.PI / 180)).toFixed(1)}" cy="${(-62 - 4.6 * Math.cos(a * Math.PI / 180)).toFixed(1)}" rx="3.4" ry="3.4" fill="#f5ecd6" ${SK(1.2)}/>`).join("") + `<circle cx="0" cy="-62" r="2.8" fill="#e8a33a" ${SK(1)}/>`;
      if (t.id === "leaf") return leafR(-2, -56, -60, 1, GR.mid) + leafR(0, -56, -120, .8, GR.light);
      if (t.id === "crown") return `<path d="M-9,-56 L-10,-68 L-5,-62 L0,-71 L5,-62 L10,-68 L9,-56Z" fill="#c9a050" ${SK(1.5)}/><circle cx="0" cy="-60" r="1.8" fill="#d9574a"/>`;
      if (t.id === "horn") return `<path d="M-5,-55 L0,-76 L5,-55Z" fill="#f5ecd6" ${SK(1.5)}/><path d="M-3.6,-60 L3.4,-62 M-2.4,-65 L2.4,-67 M-1.2,-70 L1.2,-71" stroke="#e8a33a" stroke-width="${f1(1.4 / CUPK)}" stroke-linecap="round"/>`;
      if (t.id === "none") return "";
      return `<path d="M0,-60 C2,-66 5,-69 9,-70" fill="none" stroke="#5d8a50" stroke-width="${f1(1.8 / CUPK)}" stroke-linecap="round"/><circle cx="0" cy="-58" r="5.2" fill="#c8453c" ${SK(1.5)}/><path d="M-3,-60 Q-2,-62 0,-62" stroke="#e2a69a" stroke-width="${f1(1.4 / CUPK)}" fill="none" stroke-linecap="round"/>`;
    },
  };
  function starPath(x, y, r) { let d = ""; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .48 : r; d += (i ? "L" : "M") + (x + q * Math.cos(a)).toFixed(1) + "," + (y + q * Math.sin(a)).toFixed(1); } return d + "Z"; }
  const mineOf = (pick) => ({ l: pick("dLiner"), f: pick("dFrost"), p: pick("dSprinkle"), t: pick("dTopper") });
  const cupcakeArt = (m) => cupParts.liner(m.l) + cupParts.frost(m.f) + cupParts.sprinkles(m.p) + cupParts.topper(m.t);

  // a cake stand with a cupcake on it: its middle at x, the stand's foot on y; Two by Two's own cupcake drawing on it
  // where each Two by Two cupcake drawing's liner ends (a share of the picture's height), measured from the art, so every one sits on its stand
  const CAKE_FOOT = [.804, .933, .95, .912, .967, .963, .971, .971, .958, .954, .975];
  function stand(cake, x, y, k = 1, mine = "") {
    const u = cake && !cake.mine ? cakeUrl(cake.art) : "";
    return `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-11,0 C-11,-5 -4,-7 -3.4,-13 H3.4 C4,-7 11,-5 11,0Z" fill="#efe4cc" ${S(1.6)}/>` +
      `<path d="M-27,-18 H27 L25,-13 H-25Z" fill="#efe4cc" ${S(1.6)}/><path d="M4,-13 H25 L27,-18 H18Z" fill="#3a2a1a" opacity=".1"/>` +
      (u ? `<ellipse cx="0" cy="-17.6" rx="15" ry="2" fill="#5a3e2a" opacity=".2"/><image href="${u}" x="-30" y="${f1(-17.4 - 60 * (CAKE_FOOT[cake.art] || .95))}" width="60" height="60"/>` : cake && cake.mine ? `<g transform="translate(0 -18) scale(.86)">${mine}</g>` : "") + `</g>`;
  }
  // Cake Stacks' own cakes (cake-stacks/js/art.js), a frosting colour per height
  const TABLECAKES = [
    { id: "c3", name: "Mint Three-Tier", h: 3 }, { id: "c1", name: "Pink Layer Cake", h: 1 }, { id: "c2", name: "Butter Two-Tier", h: 2 },
    { id: "c4", name: "Blue Four-Tier", h: 4 }, { id: "c5", name: "Lilac Five-Tier", h: 5 }, { id: "c6", name: "Peach Six-Tier", h: 6 },
  ];
  // a Cake Stacks cake: its own drawing (40 x 40, the plate at the bottom) placed with its plate's foot on y
  function tableCake(o, x, y, size) {
    const A = window.ART, svg = A && typeof A.cake === "function" ? A.cake(o.h, Math.max(o.h, 1)) : "";
    if (!svg) return `<ellipse cx="${x}" cy="${y - 3}" rx="${size * .4}" ry="${size * .08}" fill="#efe4cc" ${S(1.6)}/>`;
    return `<svg x="${x - size / 2}" y="${y - size * .97}" width="${size}" height="${size}" viewBox="0 0 40 40" overflow="visible">${svg.replace(/^<svg[^>]*>|<\/svg>$/g, "")}</svg>`;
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
    s += hook(360, 34) + `<path d="M360,58 C348,50 350,38 360,43 C370,38 372,50 360,58Z" fill="none" stroke="${INK}" stroke-width="4.2" stroke-linejoin="round"/><path d="M360,58 C348,50 350,38 360,43 C370,38 372,50 360,58Z" fill="none" stroke="#b87048" stroke-width="2" stroke-linejoin="round"/>`;

    // between the window and the shelves: an oval picture of pears, the chalkboard, a calendar
    s += frameR(152, 70, 30, 40, HONEY.c, "#e6d8b8", `<ellipse cx="164" cy="94" rx="6" ry="8" fill="#a3b58e" ${S(1.2)}/><ellipse cx="172" cy="96" rx="5" ry="6.5" fill="#d4a843" ${S(1.2)}/><path d="M164,86 l1,-4 M172,90 l2,-3" stroke="${INK}" stroke-width="1.2" stroke-linecap="round"/>`, true);
    s += `<path d="M167,70 L167,62" stroke="${INK}" stroke-width="1.2"/><circle cx="167" cy="61" r="1.8" fill="#c9a050"/>`;
    s += sign(150, 124, 36, 44);
    s += `<path d="M154,186 H182 V222 H154Z" fill="#f5ecd6" ${S(1.4)}/><rect x="154" y="186" width="28" height="8" fill="#b85a4a" ${S(1.2)}/><circle cx="168" cy="184" r="2" fill="#4a4a48"/>` +
      `<path d="M158,200 H178 M158,206 H178 M158,212 H172" stroke="#c9b994" stroke-width="1.4"/><rect x="171" y="203" width="6" height="5" fill="none" stroke="#d9574a" stroke-width="1.3"/>`;

    // the window: the town's hills, roofs and a drifting cloud; deep frame, a sill with herbs and a mug
    s += `<rect x="20" y="74" width="116" height="124" rx="2" fill="${FRAME.c}" ${S(2)}/><g clip-path="url(#${cw})"><rect x="30" y="84" width="96" height="104" fill="#cfe3e6"/>` +
      `<g class="${anim}rm-cloud"><path d="M36,110 c0,-7 9,-9 13,-4 c3,-7 15,-5 15,2 c5,0 6,7 1,7 h-26 c-5,0 -6,-5 -3,-5z" fill="#f5ecd6" ${S(1.3)}/></g>` +
      `<path d="M30,150 C50,136 72,140 90,146 C104,140 116,138 126,142 V188 H30Z" fill="#9fbf98"/>` +
      `<path d="M30,170 C48,160 66,162 80,168 C96,160 112,162 126,166 V188 H30Z" fill="${GR.mid}"/>` +
      `<path d="M88,188 V164 L102,152 L116,164 V188Z" fill="#efe4cc" ${S(1.3)}/><path d="M85,166 L102,150 L119,166" fill="none" stroke="#b87048" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><rect x="98" y="172" width="8" height="10" fill="#7d97b5" ${S(1)}/>` +
      `<path d="M40,188 V170 L52,160 L64,170 V188Z" fill="#e6d8b8" ${S(1.3)}/><path d="M37,172 L52,158 L67,172" fill="none" stroke="#7c8791" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><rect x="58" y="154" width="5" height="10" fill="#b87048" ${S(1)}/>` +
      `<circle cx="76" cy="166" r="9" fill="${GR.deep}" ${S(1.2)}/><path d="M76,174 V184" stroke="${WOOD.d}" stroke-width="2"/>` +
      `<path d="M30,84 H126 V89 H35 V188 H30Z" fill="${FRAME.d}"/></g>` +
      `<path d="M78,84 V188 M30,136 H126" stroke="${INK}" stroke-width="5"/><path d="M78,85 V187 M31,136 H125" stroke="${FRAME.c}" stroke-width="2.6"/>` +
      `<path d="M40,124 L56,96 M46,128 L52,118 M88,124 L102,98" stroke="#e8f2ee" stroke-width="2" stroke-linecap="round" opacity=".7"/>` +
      `<rect x="30" y="84" width="96" height="104" fill="none" ${S(1.6)}/>`;
    s += `<path d="M14,198 H142 L148,206 H8Z" fill="${FRAME.l}" ${S(1.6)}/><rect x="8" y="206" width="140" height="7" rx="1" fill="${FRAME.c}" ${S(1.6)}/>` + dimP("M10,213 H146 L142,220 H14Z", .14);
    s += potPlant(44, 202, .85, "#b87048", "herb");
    // a basket of fresh bread on the sill
    s += shadowE(80, 203, 22, 2.2) + `<g transform="translate(${f1(80 - 286 * .58)} ${f1(203 - 470 * .58)}) scale(.58)">` + `<path d="M252,470 L256,446 H316 L320,470Z" fill="${HONEY.c}" ${S(1.7)}/><path d="M256,456 H318 M258,464 H318" stroke="${HONEY.d}" stroke-width="1.5"/>` +
      `<g transform="rotate(-24 270 444)"><rect x="252" y="436" width="44" height="12" rx="6" fill="#d4a04e" ${S(1.5)}/><path d="M260,440 l4,4 M270,439 l4,4 M280,439 l4,4" stroke="#a8743f" stroke-width="1.5" stroke-linecap="round"/></g>` +
      `<ellipse cx="300" cy="444" rx="15" ry="10" fill="#c98a52" ${S(1.5)}/><path d="M292,440 Q300,436 308,440" stroke="#8a5a3a" stroke-width="1.5" fill="none"/><path d="M252,446 H320" ${S(1.6)}/></g>`;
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
    s += bookFlat(304, S1 - 5, 32, 6, "#8a5a7a") + bookFlat(306, S1 - 11, 28, 6, "#7d97b5") + potPlant(320, S1 - 17, .62, "#c98a62");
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
      [[K0 + 6, "#5a3e2a", "#d8a874"], [K0 + 15, "#d8a874", "#8a5a3a"], [K0 + 24, "#8a5a3a", "#efe4cc"]].map(([x, c, d]) =>
        `<path d="M${x - 4.6},${SY - 11} L${x - 3.6},${SY - 7} H${x + 3.6} L${x + 4.6},${SY - 11}Z" fill="#c9b994" ${S(1)}/><path d="M${x - 4},${SY - 10.5} C${x - 4},${SY - 17.5} ${x + 4},${SY - 17.5} ${x + 4},${SY - 10.5}Z" fill="${c}" ${S(1.2)}/>` +
        `<path d="M${x - 2.4},${SY - 14} q1.2,-1.4 2.4,0 t2.4,0" fill="none" stroke="${d}" stroke-width="1.1" stroke-linecap="round"/>`).join("") +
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
    s += `<g data-slot="apron" data-hop="apron"><g class="${anim}rm-sway">${apron(ap, pA, 364, 214, .7)}</g></g>`;

    // the floor, the skirting
    s += `<g data-slot="floor">${floorR(fl, 0, FLOOR, W, H - FLOOR)}</g>`;
    s += `<rect x="-2" y="${FLOOR - 9}" width="${W + 4}" height="10" fill="${WOOD.c}" ${S(1.6)}/><path d="M0,${FLOOR - 7} H${W}" stroke="${WOOD.l}" stroke-width="1.6"/>`;
    s += rugW({ style: "kilim", n: 2, bw: 11, depth: 150, pal: { b: "#7e4a38", g: "#e0d2b0", f: "#5f6e82", m: "#c4a066", a: "#a65e48", e: "#e6d8b8", fr: "#e0d2b0" } }, 108, 531, 168, 222, 114);

    // the oven (tap to change it), and Sunny Slice's pizza peel leaning on it
    s += shadowE(80, 424, 72, 6) + `<g data-slot="oven" data-hop="oven">${oven(ov, api, anim)}</g>`;
    s += `<g transform="rotate(-9 146 452)"><path d="M146,446 V318" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M146,446 V318" stroke="${HONEY.l}" stroke-width="4" stroke-linecap="round"/>` +
      `<path d="M124,404 C124,398 168,398 168,404 C170,432 164,452 158,456 H134 C128,452 122,432 124,404Z" fill="${HONEY.c}" ${S(1.8)}/>` +
      `<path d="M130,420 C136,410 156,410 162,420 M134,436 C140,428 152,428 158,436" fill="none" stroke="#efe4cc" stroke-width="2.6" stroke-linecap="round" opacity=".55"/><path d="M146,402 V454" stroke="${HONEY.d}" stroke-width="1.4" opacity=".6"/></g>`;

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
      [[CX + 12, CX + CW / 2 - 4], [CX + CW / 2 + 4, CX + CW - 12]].map(([a, b]) => `<rect x="${a}" y="${CY + 108}" width="${b - a}" height="26" rx="2" fill="${WOOD.d}" ${S(1.5)}/><rect x="${(a + b) / 2 - 10}" y="${CY + 119}" width="20" height="4" rx="2" fill="#c9a050" ${S(1.1)}/>`).join("") +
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
    s += `<g data-slot="cake" data-hop="cake">${tableCake(tc, 84, TY + 2, 84)}</g>`;
    s += `<rect x="128" y="${TY - 24}" width="34" height="22" rx="3" fill="#7d97b5" ${S(1.6)}/><path d="M134,${TY - 24} C134,${TY - 33} 156,${TY - 33} 156,${TY - 24}" fill="none" ${S(1.8)}/><path d="M128,${TY - 15} H162" ${S(1.3)}/><rect x="142" y="${TY - 18}" width="6" height="6" rx="1" fill="#c9a050" ${S(1.1)}/>`;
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
      .bk-opts{display:flex;gap:6px;justify-content:center;flex-wrap:wrap}
      .bk-opts button{width:54px;height:54px;flex:0 0 auto;padding:0;border-radius:16px;background:#f5ecd6;border:2.5px solid #7a4e32;box-shadow:0 3px 0 #7a4e32;cursor:pointer}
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
          `<path d="M24,${wy + 50} C40,${wy + 40} 60,${wy + 42} 94,${wy + 46} V${wy + 74} H24Z" fill="#9fbf98"/><path d="M24,${wy + 62} C44,${wy + 56} 70,${wy + 58} 94,${wy + 62} V${wy + 74} H24Z" fill="${GR.mid}"/>` +
          `<path d="M59,${wy + 8} V${wy + 74} M24,${wy + 41} H94" stroke="${INK}" stroke-width="4.4"/><path d="M59,${wy + 9} V${wy + 73} M25,${wy + 41} H93" stroke="${FRAME.c}" stroke-width="2.2"/>` +
          `<path d="M30,${wy + 36} L40,${wy + 16}" stroke="#e8f2ee" stroke-width="2" stroke-linecap="round" opacity=".7"/>` +
          `<path d="M12,${wy + 82} H106 L110,${wy + 89} H8Z" fill="${FRAME.l}" ${S(1.5)}/>` + awning(host.pick("awning") || AWNINGS[0], 14, 90, wy - 12) + potPlant(30, wy + 84, .7, "#b87048", "herb");
        // a little framed print, and a copper pan on a hook
        s += frameR(124, wy + 6, 34, 42, HONEY.c, "#e6d8b8", `<ellipse cx="141" cy="${wy + 30}" rx="8" ry="10" fill="#c98478" ${S(1.2)}/><path d="M141,${wy + 20} l2,-5" stroke="${INK}" stroke-width="1.2"/>`) +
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
          // a recipe card pinned under the shelf
          s += `<g transform="rotate(3 238 ${wy + 128})"><rect x="214" y="${wy + 104}" width="48" height="40" rx="2" fill="#f5ecd6" ${S(1.4)}/><rect x="214" y="${wy + 104}" width="48" height="8" fill="#c98478" ${S(1.2)}/>` +
            `<path d="M220,${wy + 120} H256 M220,${wy + 126} H250 M220,${wy + 132} H254 M220,${wy + 138} H244" stroke="#c9b994" stroke-width="1.4" stroke-linecap="round"/></g><circle cx="238" cy="${wy + 106}" r="2.8" fill="#4f6688" ${S(1.1)}/>`;
        }
        s += lightShaft({ x: 24, y: wy + 8, w: 70, h: 66 }, { x: 128, y: CT - 10, w: 124, h: 10, skew: -8 }, red);
      }
      s += `</g><rect x="1.5" y="1.5" width="297" height="${CT}" rx="10" fill="none" ${S(2)}/>`;
      // the counter, with the piping bag and the shaker resting on it while they aren't in use
      // a butcher-block counter: the lit top made of glued blocks, the front edge, a drawer with a brass pull
      s += `<rect x="1.5" y="${CT}" width="297" height="${VH - CT - 2}" rx="8" fill="${WOOD.c}" ${S(2)}/><path d="M3,${CT + 1} H297 V${CT + 16} H3Z" fill="${WOOD.l}"/>` +
        [24, 50, 78, 104, 132, 158, 186, 212, 240, 266].map((x, i) => `<path d="M${x},${CT + 2} V${CT + 15}" stroke="${WOOD.c}" stroke-width="1.2" opacity="${i % 3 ? .45 : .7}"/>`).join("") +
        `<path d="M3,${CT + 16} H297" ${S(1.6)}/><path d="M3,${CT + 18} H297" stroke="#3a2a1a" stroke-width="2.4" opacity=".14"/>` +
        `<rect x="96" y="${CT + 26}" width="108" height="${Math.max(10, VH - CT - 38)}" rx="2" fill="${WOOD.d}" ${S(1.5)}/><rect x="138" y="${CT + 26 + Math.max(10, VH - CT - 38) / 2 - 2.5}" width="24" height="5" rx="2.5" fill="#c9a050" ${S(1.1)}/>` +
        `<path d="M14,${CT + 30} C40,${CT + 33} 64,${CT + 31} 84,${CT + 34} M216,${CT + 30} C240,${CT + 33} 262,${CT + 31} 286,${CT + 34}" stroke="${WOOD.d}" stroke-width="1.2" fill="none" opacity=".6"/>`;
      if (!a("frost")) s += `<g transform="translate(44 ${CT + 6}) rotate(-70)">${pipingBag(m.f.c)}</g>`;
      if (!a("sprinkles")) s += `<g transform="translate(262 ${CT + 6})">${shaker}</g>`;
      // the cake plate: cream enamel with an indigo band, its shadow on the block
      s += shadowE(150, CT + 13, 80, 7, .2) + `<ellipse cx="150" cy="${CT + 8}" rx="74" ry="11" fill="#efe4cc" ${S(1.7)}/><ellipse cx="150" cy="${CT + 7}" rx="64" ry="8" fill="none" stroke="#4f6688" stroke-width="1.6"/><ellipse cx="150" cy="${CT + 7}" rx="56" ry="6.4" fill="#e6d8b8"/><path d="M92,${CT + 4} C104,${CT + 1} 118,${CT} 130,${CT}" stroke="#fff8e8" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".7"/>`;
      // the cupcake, its parts animated as they're chosen
      CUPK = K / 1.35;
      const ft = frostTiers(m.f);
      const frost = ft.map((t, i) => `<g class="${a("frost") ? "bk-pop" : ""}" style="animation-delay:${(i * .38).toFixed(2)}s">${t}</g>`).join("");
      const spr = a("sprinkles") ? cupParts.sprinkles(m.p).split("/>").filter(Boolean).map((p, i) => `<g class="bk-fall" style="animation-delay:${(.25 + i * .09).toFixed(2)}s">${p}/></g>`).join("") : cupParts.sprinkles(m.p);
      s += `<g id="bk-cup" transform="translate(150 ${CT + 6}) scale(${K.toFixed(2)})"><g class="${a("topper") ? "bk-squish" : ""}">` +
        `<g class="${a("liner") ? "bk-pop" : ""}">${cupParts.liner(m.l)}</g>${frost}${spr}<g class="${a("topper") ? "bk-drop" : ""}">${cupParts.topper(m.t)}</g></g>` +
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
      cur[st.id] = o; pop = KEY[st.id]; paint();
      if (st.id === "dFrost") snd.notes([[523, 0, .5], [659, .5, .5], [784, 1, .8]], 260);
      else if (st.id === "dSprinkle") [0, .12, .24, .36, .48, .6].forEach((t, i) => snd.tone(1200 + i * 120, .25 + t, .05, { vol: .22 }));
      else if (st.id === "dTopper") { snd.tone(520, .4, .12, { type: "triangle", slide: 380 }); }
      else snd.tone(660, 0, .14, { type: "triangle" });
      later(() => host.say(el.querySelector("#bk-cup") || $("bk-stage"), [st.say[Math.floor(Math.random() * st.say.length)]]), red ? 0 : 500);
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
        pop = "done"; paint();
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

  // three stands; options are read when asked, so they follow the cupcakes found (a getter)
  const standSlot = (n) => ({ id: `stand${n}`, label: ["Left Stand", "Middle Stand", "Right Stand"][n - 1], tile: cakeTile, pickTitle: "Pick a cupcake for this stand",
    get options() { return standOptions([1, 2, 4][n - 1]); } });

  // the little bakery for the top bar
  const MARK = `<svg viewBox="0 0 60 46" width="56" height="43" aria-hidden="true"><path d="M8,22 L14,8 H46 L52,22Z" fill="#b8643e" ${S(1.8)}/>` +
    `<rect x="11" y="22" width="38" height="20" rx="1" fill="#efe4cc" ${S(1.8)}/><path d="M25,42 V30 H35 V42" fill="#8a5a3a" ${S(1.6)}/><rect x="14" y="27" width="8" height="8" fill="#cfe3e6" ${S(1.4)}/><rect x="38" y="27" width="8" height="8" fill="#cfe3e6" ${S(1.4)}/>` +
    `<path d="M11,22 C15,26 19,26 23,22 C27,26 33,26 37,22 C41,26 45,26 49,22" fill="#c98478" ${S(1.4)}/><rect x="38" y="2" width="6" height="9" fill="#8a5a3a" ${S(1.4)}/></svg>`;

  R.add({
    id: ROOM, title: "The Bakery", sub: "in the back kitchen", building: "bakery", view: [W, H], mark: MARK, needs: ["cupcakes", "plush", "ffart"],
    scripts: ["../cake-stacks/js/art.js?v=20261226rooms2"],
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
      // the cupcake you decorate (the activity), saved as hidden picks
      { id: "dLiner", hidden: true, label: "Liner", options: LINERS, tile: () => "" }, { id: "dFrost", hidden: true, label: "Frosting", options: FROSTS, tile: () => "" },
      { id: "dSprinkle", hidden: true, label: "Sprinkles", options: SPRINKLES, tile: () => "" }, { id: "dTopper", hidden: true, label: "Topper", options: TOPPERS, tile: () => "" },
      { id: "dMade", hidden: true, label: "Made", options: MADE, tile: () => "" },
    ],
    activities: [{ id: "decorate", label: "Decorate", title: "Cupcake Time", sub: "decorate a cupcake", icon: CUP_ICON, pin: { x: 38, y: 99 }, open: decorate }],
    groups: [
      { id: "display", label: "Display", slots: ["stand1", "stand2", "stand3", "cake", "treat"] },
      { id: "kitchen", label: "Kitchen", slots: ["oven", "teapot", "tins", "bowl", "apron"] },
      { id: "room", label: "Room", slots: ["wall", "floor", "awning", "shelves"] },
    ],
    draw,
  });
})();
