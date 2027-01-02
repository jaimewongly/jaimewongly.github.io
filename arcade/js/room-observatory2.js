/* Cozy Arcade rooms: the Star Dome, REFINED STUDY (room.html?b=observatory2). Unlisted (Jaime, 2026-12-26).
 *
 * The same room as room-observatory.js (the same slots), redrawn by REFINED.md: deep night skies and muted
 * starlight, walnut and brass, moonlight falling through the glass, a shade side, more on the walls.
 *
 * Round 2 (Jaime: "less but better constellations, like one really well drawn gorgeous one"): a glass dome on a
 * wooden frame, the night outside, and ONE big constellation across it: tonight's constellation, which you pick (the
 * Lion, Rosie's Teapot, the Whale, the Moon Rabbit, the Cowboy Boot). Stars at its joints, fine threads of starlight
 * between them, the figure itself drawn faintly behind. The stars twinkle; a shooting star crosses now and then.
 * Below: the big brass telescope aimed up at it, a cozy chair with a friend, a desk with a star map and an orrery
 * that turns, a shelf with a moon lamp, and a rug. Wall and floor (the shared slots) are picks too.
 *
 * The observatory's games, each with a little nod:
 *   Little Constellations  the open Star Chart book on the desk, the moon cushion (its mascot)
 *   Noon & Moon            the sun cushion beside the moon one
 *   Snowfall Stars         the snow globe with a snow star in it on the shelf
 *
 * Scene: 390 x 600. The dome's foot is at y 300; the floor starts at y 470. */
(function () {
  "use strict";
  const R = window.COZY_ROOMS, INK = R.INK, S = R.S;
  const C = { wood: "#8a5a3a", woodLight: "#c48e58", woodDark: "#74482d", gold: "#c9a050", soft: "#9a7a60" };
  const ROOM = "observatory2", W = 390, H = 600, FOOT = 300, FLOOR = 470;
  const g = (x, y, k, s) => `<g transform="translate(${x} ${y})${k === 1 ? "" : ` scale(${k})`}">${s}</g>`;
  const star = (x, y, ro, ri) => { let d = ""; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? ri : ro; d += (i ? "L" : "M") + (x + r * Math.cos(a)).toFixed(1) + "," + (y + r * Math.sin(a)).toFixed(1); } return d + "Z"; };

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

  // ---------- tonight's constellation: one big figure, drawn in a box from -110,-80 to 110,80 ----------
  // art: the faint figure behind (its shapes), st: the stars at its joints, ln: the threads between them
  const FIGS = [
    { id: "lion", name: "The Lion",
      art: `<path d="M-50,-62 C-36,-64 -20,-56 -14,-44 C-2,-40 2,-22 -8,-12 C-2,0 -10,16 -24,18 C-30,30 -48,32 -58,22 C-74,26 -88,14 -86,0 C-98,-10 -96,-30 -82,-36 C-82,-52 -66,-62 -50,-62Z"/>` +
        `<ellipse cx="34" cy="20" rx="56" ry="28"/><path d="M-16,30 V58 M2,36 V58 M58,36 V58 M74,30 V58" stroke-width="10" stroke-linecap="round"/><path d="M86,10 C104,0 104,-22 96,-30" fill="none" stroke-width="5" stroke-linecap="round"/><circle cx="96" cy="-34" r="7"/>`,
      st: [[-50, -62], [-92, -22], [-44, 26], [-12, -24], [40, -8], [86, 8], [98, -34], [74, 58], [58, 58], [2, 58], [-16, 58]],
      ln: [[0, 1], [1, 2], [0, 3], [3, 2], [3, 4], [4, 5], [5, 6], [5, 7], [4, 8], [2, 9], [2, 10]] },
    { id: "teapot", name: "Rosie's Teapot",
      art: `<ellipse cx="0" cy="14" rx="62" ry="50"/><path d="M-36,-30 C-36,-54 36,-54 36,-30Z"/><circle cx="0" cy="-60" r="8"/><path d="M-56,22 C-80,14 -92,-8 -102,-30 C-94,-36 -88,-30 -84,-22 C-76,-8 -66,-2 -54,0Z"/><path d="M60,-14 C96,-18 100,36 56,40" fill="none" stroke-width="10" stroke-linecap="round"/>`,
      st: [[0, -64], [-36, -32], [36, -32], [-102, -32], [-58, 22], [-42, 58], [42, 58], [62, -16], [94, 10], [58, 40]],
      ln: [[0, 1], [0, 2], [1, 3], [3, 4], [4, 5], [5, 6], [6, 9], [9, 8], [8, 7], [7, 2], [1, 2]] },
    { id: "whale", name: "The Whale",
      art: `<path d="M-104,12 C-104,-38 -44,-58 18,-50 C58,-44 78,-20 84,0 L108,-30 C116,-10 112,8 98,14 L110,40 C92,42 80,32 76,22 C50,52 -62,60 -104,12Z"/><path d="M-46,-56 C-52,-66 -62,-72 -72,-70 M-46,-56 C-42,-68 -36,-74 -26,-76" fill="none" stroke-width="4" stroke-linecap="round"/>`,
      st: [[-104, 12], [-46, -54], [18, -50], [84, 0], [108, -30], [110, 40], [22, 40], [-60, 42], [-72, -72], [-26, -76]],
      ln: [[0, 1], [1, 2], [2, 3], [3, 4], [3, 5], [3, 6], [6, 7], [7, 0], [1, 8], [1, 9]] },
    { id: "rabbit", name: "The Moon Rabbit",
      art: `<ellipse cx="-4" cy="-62" rx="9" ry="24" transform="rotate(-14 -4 -62)"/><ellipse cx="20" cy="-60" rx="9" ry="24" transform="rotate(16 20 -60)"/><circle cx="10" cy="-26" r="26"/><ellipse cx="-10" cy="28" rx="52" ry="34"/><circle cx="-64" cy="30" r="12"/><ellipse cx="20" cy="58" rx="20" ry="8"/>` +
        ``,
      st: [[-10, -84], [28, -82], [8, -50], [36, -24], [-46, 0], [-72, 30], [40, 58], [-40, 58], [30, 14]],
      ln: [[0, 2], [1, 2], [2, 3], [3, 8], [8, 6], [6, 7], [7, 5], [5, 4], [4, 2]] },
    { id: "boot", name: "The Cowboy Boot",
      art: `<path d="M-44,-78 H22 C18,-50 18,-26 26,-10 C40,10 70,22 96,34 C108,40 104,62 90,62 H-10 L-14,52 H-30 L-34,62 H-46 C-48,30 -50,0 -44,-78Z"/><path d="M-50,40 H-68 M-64,32 L-72,48" fill="none" stroke-width="4" stroke-linecap="round"/>`,
      st: [[-44, -78], [22, -78], [24, -12], [96, 34], [90, 62], [-10, 62], [-46, 62], [-46, 20], [-72, 40]],
      ln: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 0], [7, 8]] },
  ];
  // the figure, refined like an old star atlas: the faint engraved figure behind, fine threads, stars of three sizes,
  // each with a soft flat halo (they twinkle, each a little out of step)
  // the figures drawn like old star-atlas engravings (line drawings with a little hatching), where we have one
  const ENGRAVE = { lion: (() => {
    let mane = ""; const cx = -54, cy = -20, Rr = 38, n = 14;
    for (let i = 0; i < n; i++) { const a0 = i / n * Math.PI * 2, a1 = (i + 1) / n * Math.PI * 2, am = (a0 + a1) / 2;
      mane += (i ? " " : `M${f1(cx + Rr * Math.cos(a0))},${f1(cy + Rr * Math.sin(a0))}`) + ` Q${f1(cx + (Rr + 9) * Math.cos(am))},${f1(cy + (Rr + 9) * Math.sin(am))} ${f1(cx + Rr * Math.cos(a1))},${f1(cy + Rr * Math.sin(a1))}`; }
    return `<path d="${mane}Z"/>` +
      `<path d="M-28,8 C-8,-6 24,-10 50,-8 C74,-6 90,2 92,20 C93,32 86,38 78,38 H-6 C-18,38 -26,30 -28,8Z"/>` +
      `<path d="M-21,30 C-21,42 -20,50 -22,56 H-10 C-11,50 -10,42 -8,34Z M-2,34 C-2,44 0,50 -2,56 H9 C8,50 9,42 11,34Z M50,34 C52,44 54,50 52,56 H63 C62,48 62,40 64,32Z M68,30 C72,40 74,50 72,56 H83 C83,46 83,36 81,28Z"/>` +
      `<circle cx="-60" cy="-18" r="20"/><ellipse cx="-76" cy="-8" rx="11" ry="8"/><path d="M-50,-38 C-52,-46 -40,-46 -42,-36"/>` +
      `<path d="M90,10 C104,0 104,-16 96,-26" fill="none"/><path d="M96,-26 C90,-30 92,-40 98,-41 C104,-38 104,-30 96,-26Z"/>` +
      `<path d="M-68,-23 q3,-2 6,0 M-86,-11 l4,2 M-82,-3 q4,3 8,0 M-22,56 h12 M-2,56 h11 M52,56 h11 M72,56 h11 M-19,53 v3 M-14,53 v3 M0,53 v3 M5,53 v3 M55,53 v3 M60,53 v3 M75,53 v3 M80,53 v3" fill="none"/>` +
      `<path d="M-26,-4 l6,4 M-24,-12 l7,3 M-28,5 l5,4 M-30,-30 l7,1 M-70,6 l5,5 M-84,-30 l6,3 M12,34 l4,3 M22,34 l4,3 M32,34 l4,3 M42,34 l4,3 M60,-4 l5,3 M70,-2 l5,3" fill="none" opacity=".6"/>`; })(),
    // refined (2026-12-27): the other four engraved too, each with its details and a little hatching on the shade side
    teapot: `<ellipse cx="0" cy="14" rx="62" ry="50"/><path d="M-36,-30 C-36,-54 36,-54 36,-30Z"/><path d="M-42,-30 H42" fill="none"/><circle cx="0" cy="-60" r="8"/>` +
      `<path d="M-56,22 C-80,14 -92,-8 -102,-30 C-94,-36 -88,-30 -84,-22 C-76,-8 -66,-2 -54,0Z"/><path d="M60,-14 C96,-18 100,36 56,40 L57,30 C86,28 84,-4 61,-4Z"/>` +
      `<path d="M-40,58 L-34,64 H34 L40,58 M-58,-6 C-20,2 20,2 58,-6 M-60,34 C-20,42 20,42 60,34" fill="none"/>` +
      `<path d="M0,14 m-4,0 a4,4 0 1,1 8,0 a7,7 0 1,1 -12,2 a10,10 0 1,1 16,4" fill="none"/><path d="M-12,20 c-8,-3 -13,2 -17,5 c6,3 12,1 17,-5Z M12,20 c8,-3 13,2 17,5 c-6,3 -12,1 -17,-5Z"/>` +
      `<path d="M40,-20 l8,6 M47,-9 l8,6 M51,3 l8,6 M51,17 l8,6 M47,30 l7,5 M-14,-44 l4,6 M-4,-46 l4,6" fill="none" opacity=".6"/>`,
    whale: `<path d="M-104,12 C-104,-38 -44,-58 18,-50 C58,-44 78,-20 84,0 L108,-30 C116,-10 112,8 98,14 L110,40 C92,42 80,32 76,22 C50,52 -62,60 -104,12Z"/>` +
      `<path d="M-46,-56 C-52,-66 -62,-72 -72,-70 M-46,-56 C-42,-68 -36,-74 -26,-76 M-104,12 C-80,14 -60,18 -40,15 M-92,24 C-70,32 -40,36 -10,34 M-80,32 C-60,38 -36,42 -12,40 M-66,38 C-48,44 -30,46 -14,45 M84,0 L97,14" fill="none"/>` +
      `<circle cx="-72" cy="-6" r="4"/><path d="M-34,26 C-30,36 -22,42 -12,44 C-16,36 -20,30 -26,26Z"/><circle cx="-76" cy="-78" r="2.4"/><circle cx="-22" cy="-82" r="2.4"/>` +
      `<path d="M-20,-48 l4,8 M-4,-50 l4,8 M12,-50 l4,8 M28,-46 l4,8 M44,-40 l4,8 M60,-30 l4,7" fill="none" opacity=".6"/>`,
    rabbit: `<ellipse cx="-4" cy="-62" rx="9" ry="24" transform="rotate(-14 -4 -62)"/><ellipse cx="20" cy="-60" rx="9" ry="24" transform="rotate(16 20 -60)"/>` +
      `<ellipse cx="-4" cy="-62" rx="4" ry="16" transform="rotate(-14 -4 -62)" fill="none"/><ellipse cx="20" cy="-60" rx="4" ry="16" transform="rotate(16 20 -60)" fill="none"/>` +
      `<ellipse cx="-10" cy="28" rx="52" ry="34"/><circle cx="10" cy="-26" r="26"/><circle cx="-64" cy="30" r="12"/><ellipse cx="20" cy="58" rx="20" ry="8"/>` +
      `<circle cx="20" cy="-30" r="3.4"/><path d="M33,-20 l3,2 l-3,2 M36,-18 l12,-3 M36,-17 l12,2 M-26,36 C-30,20 -18,6 0,10 M4,40 C10,46 10,54 6,58 M-70,24 l-4,-3 M-70,34 l-5,2" fill="none"/>` +
      `<path d="M-40,52 l5,6 M-28,56 l5,6 M-16,58 l5,6 M-56,44 l5,6 M30,2 l6,4 M34,14 l6,4" fill="none" opacity=".6"/>`,
    boot: `<path d="M-44,-78 H22 C18,-50 18,-26 26,-10 C40,10 70,22 96,34 C106,40 104,50 92,50 H-46 C-48,20 -50,0 -44,-78Z"/>` +
      `<path d="M2,52 H92 C100,52 100,62 90,62 H4Z"/><path d="M-46,50 H-12 L-10,62 H-46Z"/>` +
      `<path d="M-44,-68 H20 M-6,-78 V-90 H6 V-78 M-30,-58 C-20,-48 -6,-48 4,-58 C6,-44 -4,-34 -14,-28 C-24,-34 -32,-44 -30,-58 M30,2 C46,16 66,24 86,34" fill="none"/>` +
      `<path d="M-46,40 H-66"/><circle cx="-72" cy="40" r="6" fill="none"/><path d="M-72,32 V48 M-80,40 H-64 M-77,35 l10,10 M-77,45 l10,-10" fill="none"/>` +
      `<path d="M8,-70 l6,6 M10,-56 l6,6 M10,-42 l6,6 M12,-28 l6,6 M40,18 l5,6 M56,26 l5,6 M72,32 l5,6" fill="none" opacity=".6"/>` };
  function figure(f, st, dm, anim, k = 1, tw = true) {
    const sketch = ENGRAVE[f.id] || f.art.replace(/stroke-width="\d+(\.\d+)?"/g, `stroke-width="${(1.3 / k).toFixed(2)}"`);
    const art = `<g fill="${dm.far}" fill-opacity=".14" stroke="${dm.far}" stroke-opacity=".75" stroke-width="${(1.4 / k).toFixed(2)}" stroke-linejoin="round" stroke-linecap="round">${sketch}</g>`;
    const ln = f.ln.map(([a, b]) => `<path d="M${f.st[a][0]},${f.st[a][1]} L${f.st[b][0]},${f.st[b][1]}" stroke="${st.line}" stroke-width="${(1.3 / k).toFixed(2)}" stroke-linecap="round" opacity=".8"/>`).join("");
    const stars = f.st.map(([x, y], i) => {
      const size = i === 0 ? 2 : hash(i, f.st.length) > .62 ? 2 : hash(i + 9, f.st.length) > .45 ? 1 : 0, r = [3.6, 5, 7][size] / Math.sqrt(k), q = Math.sqrt(k);
      // a faint four-point twinkle behind each star (long thin rays, never a round halo)
      const R2 = r * 2.4, w2 = r * .16, halo = `<path d="M${x},${f1(y - R2)} L${f1(x + w2)},${f1(y - w2)} L${f1(x + R2)},${y} L${f1(x + w2)},${f1(y + w2)} L${x},${f1(y + R2)} L${f1(x - w2)},${f1(y + w2)} L${f1(x - R2)},${y} L${f1(x - w2)},${f1(y - w2)}Z" fill="${st.star}" opacity=".3"/>`;
      const shape = size === 0
        ? `<path d="M${x},${f1(y - r * 1.3)} Q${x},${y} ${f1(x + r * 1.3)},${y} Q${x},${y} ${x},${f1(y + r * 1.3)} Q${x},${y} ${f1(x - r * 1.3)},${y} Q${x},${y} ${x},${f1(y - r * 1.3)}Z" fill="${st.star}" stroke="${INK}" stroke-width="${f1(1 / q)}" stroke-linejoin="round"/>`
        : `<path d="${star(x, y, r, r * .46)}" fill="${st.star}" stroke="${INK}" stroke-width="${f1(1.2 / q)}" stroke-linejoin="round"/>`;
      return halo + (tw ? `<g class="${anim}ob-tw" style="animation-delay:${(-i * .53).toFixed(2)}s">${shape}</g>` : shape); }).join("");
    return art + ln + stars;
  }
  // depth in the night sky, all flat tones: lighter bands toward the horizon, the Milky Way across, two faint nebula
  // tints, and far dim stars (small four-point sparkles, not dots)
  function SKY(dm) {
    let s = `<path d="M0,180 C120,166 270,166 390,180 V300 H0Z" fill="${dm.far}" opacity=".08"/><path d="M0,228 C120,218 270,218 390,228 V300 H0Z" fill="${dm.far}" opacity=".08"/>`;
    s += `<path d="M-20,250 C60,180 150,120 250,70 C300,46 350,30 410,22 L410,74 C350,84 300,102 252,124 C162,170 72,230 -20,304Z" fill="#f5ecd6" opacity=".06"/>` +
      `<path d="M4,256 C80,198 160,146 250,98 C300,74 350,58 404,50 L404,64 C350,74 300,88 254,110 C166,154 86,208 10,268Z" fill="#f5ecd6" opacity=".07"/>`;
    // two faint nebulae: drifts of layered wisps, each a few soft-edged bands (no round blobs)
    { const wisp = (cx, cy, rx, ry, rot, c, op) => [0, 1, 2].map((i) => `<path d="M${f1(cx - rx * (1 - i * .2))},${f1(cy + i * ry * .2)} C${f1(cx - rx * .4)},${f1(cy - ry * (1 - i * .3))} ${f1(cx + rx * .3)},${f1(cy - ry * (.8 - i * .2))} ${f1(cx + rx * (1 - i * .25))},${f1(cy - ry * .1 + i * ry * .15)} C${f1(cx + rx * .4)},${f1(cy + ry * (.5 - i * .1))} ${f1(cx - rx * .3)},${f1(cy + ry * (.6 - i * .1))} ${f1(cx - rx * (1 - i * .2))},${f1(cy + i * ry * .2)}Z" transform="rotate(${rot} ${cx} ${cy})" fill="${c}" opacity="${op}"/>`).join("");
      s += wisp(300, 196, 60, 24, -18, "#7fa3a0", .07) + wisp(64, 96, 44, 16, -22, "#a8879c", .06); }
    for (let k = 0; k < 30; k++) { const x = f1(10 + hash(k, 1) * 370), y = f1(20 + hash(k, 2) * 250), r = 1.8 + hash(k, 3) * 1.4;
      s += `<path d="M${x},${f1(y - r)} Q${x},${y} ${f1(+x + r)},${y} Q${x},${y} ${x},${f1(+y + r)} Q${x},${y} ${f1(x - r)},${y} Q${x},${y} ${x},${f1(y - r)}Z" fill="#f5ecd6" opacity="${(.3 + hash(k, 4) * .3).toFixed(2)}"/>`; }
    return s;
  }

  // ---------- options ----------
  const DOMES = [
    { id: "midnight", name: "Midnight", sky: "#2f3d5c", rib: "#45557a", far: "#8796b4" },
    { id: "dusk", name: "Dusk", sky: "#4f4466", rib: "#675a80", far: "#a898b8" },
    { id: "teal", name: "Deep Teal", sky: "#2f5a60", rib: "#3f6e74", far: "#8fb4b4" },
    { id: "plum", name: "Plum", sky: "#4a3450", rib: "#634866", far: "#b89ab4" },
    { id: "navy", name: "Ink Blue", sky: "#253048", rib: "#38466a", far: "#8090b0" },
  ];
  const STARS = [
    { id: "gold", name: "Gold", star: "#e8c46a", line: "#f5e6b8" }, { id: "cream", name: "Cream", star: "#f5ecd6", line: "#f5ecd6" },
    { id: "pink", name: "Pink", star: "#e2b3a8", line: "#ecd2cc" }, { id: "mint", name: "Mint", star: "#b9cfa6", line: "#dfe6d0" },
    { id: "sky", name: "Sky", star: "#a9c2d8", line: "#d6e0e6" },
  ];
  const SCOPES = [
    { id: "brass", name: "Brass", a: "#d4a843", b: "#a8823a" }, { id: "rose", name: "Rose", a: "#c98478", b: "#ad6a5f" },
    { id: "mint", name: "Mint", a: "#a3b58e", b: "#5d8a50" }, { id: "sky", name: "Sky", a: "#9fb7cc", b: "#66809e" },
    { id: "plum", name: "Plum", a: "#a8879c", b: "#8a6a80" }, { id: "copper", name: "Copper", a: "#b87048", b: "#9e5c38" },
  ];
  const CHAIRS = [
    { id: "arm", name: "Midnight Velvet", uph: true, kind: "tufted", base: "#2f3d5c", a: "#24304a", arm: "#3e4e72", pipe: "#c4a066" },
    { id: "wing", name: "Starry Wingback", uph: true, kind: "stars", base: "#34466a", a: "#d4a843", b: "#e6d8b8", arm: "#45597e", pipe: "#d4a843" },
    { id: "rose", name: "Dusty Rose Velvet", uph: true, kind: "tufted", base: "#b8766c", a: "#9a5e56", arm: "#c98478", pipe: "#efe4cc" },
    { id: "rocker", name: "Rocking Chair", a: "#c48e58", b: "#8a5a3a" },
    { id: "lounge", name: "Stargazing Lounger", a: "#a8879c", b: "#8a6a80" }, { id: "bean", name: "Beanbag", a: "#7d8f55", b: "#687a44" },
  ];
  const RUGS = [
    { id: "moon", name: "Crescent Moon" }, { id: "round", name: "Round Planet" }, { id: "star", name: "Big Star" },
    { id: "comet", name: "Comet" }, { id: "sun", name: "Sunny" },
  ];
  // the wall below the dome, and the floor (Jaime: "wall and floor goes without saying now for all of them")
  const WALLS = [
    { id: "cream", name: "Olive Panelling", kind: "panel", b: "#8f9a63", s: "#7b8653", l: "#a4ae78", p: "#8a5a3a", pl: "#9e6c48", ps: "#74482d" },
    { id: "sky", name: "Dusty Teal", kind: "plaster", b: "#7fa3a0", s: "#6a8e8b", l: "#94b6b2" },
    { id: "lilac", name: "Indigo Damask", kind: "damask", b: "#4f6688", s: "#45597a", l: "#6a7fa0" },
    { id: "mint", name: "Sage Sprig", kind: "sprig", b: "#b9c4a0", s: "#a3af8b", l: "#cdd5b6", a: "#c98478" },
    { id: "peach", name: "Ochre Plaster", kind: "plaster", b: "#d9b878", s: "#c4a263", l: "#e6cc96" },
    { id: "panel", name: "Old Brick", kind: "brick", b: "#b8643e", s: "#9e5434", l: "#c98a6a", m: "#c9b994" },
  ];
  const FLOORS = [
    { id: "oak", name: "Walnut Boards", kind: "planks", a: "#8a5a3a", b: "#7e5034", l: "#9e6c48", s: "#664028" },
    { id: "honey", name: "Honey Oak", kind: "planks", a: "#c48e58", b: "#b8824e", l: "#d8a874", s: "#a0703e" },
    { id: "cherry", name: "Weathered Boards", kind: "planks", a: "#a89a84", b: "#9c8e78", l: "#bdb09a", s: "#857864" },
    { id: "ash", name: "Linen Tiles", kind: "tiles", a: "#e6d8b8", b: "#ddcfae", l: "#efe4cc", s: "#c4b48e" },
    { id: "stone", name: "Moonstone Flags", kind: "flags", a: "#9aa2a0", b: "#8d9693", l: "#aeb6b2", s: "#6f7774" },
    { id: "carpet", name: "Terracotta", kind: "tiles", a: "#c87e5c", b: "#b86f4e", l: "#d99a78", s: "#9e5a3e" },
  ];
  const FRIENDS = [
    { id: "lion", name: "Lion" }, { id: "hazel", name: "Hazel" }, { id: "baba", name: "Baba" },
    { id: "jingles", name: "Jingles" }, { id: "skunky", name: "Skunky" }, { id: "snowpig", name: "Snowball" },
  ];

  // ---------- drawing bits ----------
  // the big telescope: a wooden tripod standing on the floor at (x, y), the mount at its top, the tube aimed up and to
  // the left at the dome (the eyepiece low on the right, where you'd look)
  // the big telescope, refined: a wooden tripod with brass hinges and feet, a yoke mount with a lock knob, a tube with
  // brass bands, a dew shield over the lens, a focuser and eyepiece at the low end, and a little finder scope on top
  function telescope(o, x, y, k = 1, aim = -124) {
    const LL = "#c48e58";
    const leg = (dx, dy) => { const at = (t) => [f1(dx * t), f1(-148 + (dy + 148) * t)];
      return `<path d="M0,-148 L${dx},${dy}" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M0,-148 L${dx},${dy}" stroke="${LL}" stroke-width="4.4" stroke-linecap="round"/>` +
        `<path d="M${at(.08).join(",")} L${at(.92).join(",")}" stroke="#a8743f" stroke-width="1.1" opacity=".6"/>` +
        `<g transform="translate(${at(.42).join(" ")}) rotate(${f1(Math.atan2(dy + 148, dx) * 180 / Math.PI)})"><rect x="-4" y="-5.4" width="8" height="10.8" rx="1.6" fill="${o.b}" ${S(1.3)}/></g>` +
        `<path d="M${at(.97).join(",")} L${dx},${dy + 4}" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M${at(.97).join(",")} L${dx},${dy + 4}" stroke="${o.b}" stroke-width="3.6" stroke-linecap="round"/>`; };
    const band = (bx, h) => `<rect x="${bx - 3}" y="${f1(-h - 1.6)}" width="6" height="${f1(2 * h + 3.2)}" rx="1.4" fill="${o.b}" ${S(1.4)}/><path d="M${bx - 1.2},${f1(-h)} V${f1(h)}" stroke="#f5e6b8" stroke-width="1" opacity=".6"/>`;
    const hgt = (xx) => 12 + (xx + 46) / 158 * 6;
    const tube = `<g transform="rotate(${aim})">` +
      `<rect x="-90" y="-5" width="14" height="10" rx="2" fill="#5a3826" ${S(1.5)}/><rect x="-78" y="-7" width="16" height="14" rx="2" fill="${o.b}" ${S(1.5)}/>` +
      `<rect x="-64" y="-9" width="20" height="18" rx="3" fill="${o.a}" ${S(1.6)}/><rect x="-58" y="9" width="6" height="9" rx="1.6" fill="${o.b}" ${S(1.2)}/><rect x="-58" y="-18" width="6" height="9" rx="1.6" fill="${o.b}" ${S(1.2)}/>` +
      `<path d="M-46,-12 L112,-18 V18 L-46,12Z" fill="${o.a}" ${S(2)}/><path d="M-46,6 L112,9 V18 L-46,12Z" fill="#3a2a1a" opacity=".16"/><path d="M-40,-8.4 L106,-13.4" stroke="#f5e6b8" stroke-width="2" opacity=".55" stroke-linecap="round"/>` +
      band(-30, hgt(-30)) + band(20, hgt(20)) + band(70, hgt(70)) + band(104, hgt(104)) +
      `<path d="M110,-22 L148,-24 V24 L110,22Z" fill="${o.b}" ${S(1.9)}/><path d="M112,-20 L146,-21.6" stroke="#f5e6b8" stroke-width="1.4" opacity=".5"/>` +
      `<ellipse cx="148" cy="0" rx="5" ry="24" fill="#2f3d5c" ${S(1.6)}/><path d="M147,-15 Q150,-8 149,-1" stroke="#a9c2d8" stroke-width="1.6" fill="none" stroke-linecap="round"/>` +
      `<path d="M8,-14 V-25 M50,-16 V-27" ${S(1.6)}/><path d="M-4,-31 L60,-33.4 V-23.4 L-4,-25Z" fill="${o.a}" ${S(1.5)}/>${band(8, 4.4).replace(/y="[^"]*"/, 'y="-33.4"')}` +
      `<rect x="58" y="-37" width="9" height="17" rx="2.4" fill="${o.b}" ${S(1.4)}/><rect x="-11" y="-31.6" width="8" height="7.6" rx="1.6" fill="#5a3826" ${S(1.2)}/></g>`;
    return g(x, y, k, leg(-46, 0) + leg(48, 0) +
      `<path d="M-23,-50 L0,-58 L23,-50 M0,-58 L4,-46" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><path d="M-23,-50 L0,-58 L23,-50 M0,-58 L4,-46" fill="none" stroke="${o.b}" stroke-width="1.8" stroke-linecap="round"/>` + leg(6, 8) +
      `<rect x="-13" y="-170" width="26" height="26" rx="4" fill="${o.b}" ${S(1.8)}/><path d="M-9,-160 H9" stroke="#f5e6b8" stroke-width="1.2" opacity=".5"/>` +
      `<g transform="translate(0 -176)">${tube}<circle r="11" fill="${o.a}" ${S(1.8)}/><circle r="5" fill="${o.b}" ${S(1.4)}/><path d="M-3,-3 L3,3" stroke="${INK}" stroke-width="1.2"/><rect x="10" y="-3" width="12" height="6" rx="2.4" fill="${o.b}" ${S(1.3)}/></g>`);
  }

  // the orrery on the desk (its foot at x, y): the sun on a stem, two planets going round on their rings
  function orrery(x, y, anim) {
    const ring = (rx, ry, c, r, dur) => `<ellipse cx="${x}" cy="${y - 40}" rx="${rx}" ry="${ry}" fill="none" stroke="${C.gold}" stroke-width="2.4"/>` +
      `<circle r="${r}" fill="${c}" ${S(1.8)}${anim ? "" : ` cx="${x - rx}" cy="${y - 40}"`}>${anim ? `<animateMotion dur="${dur}s" repeatCount="indefinite" path="M${x - rx},${y - 40} A${rx},${ry} 0 1,0 ${x + rx},${y - 40} A${rx},${ry} 0 1,0 ${x - rx},${y - 40}"/>` : ""}</circle>`;
    return `<path d="M${x - 14},${y} C${x - 14},${y - 8} ${x + 14},${y - 8} ${x + 14},${y}Z" fill="${C.woodDark}" ${S(1.7)}/><path d="M${x},${y - 6} V${y - 32}" stroke="${INK}" stroke-width="5"/><path d="M${x},${y - 6} V${y - 32}" stroke="${C.gold}" stroke-width="2"/>` +
      ring(30, 9, "#9fb7cc", 5, 9) + ring(18, 5.4, "#c98478", 4, 5.5) + `<circle cx="${x}" cy="${y - 40}" r="8" fill="#e8c46a" ${S(1.7)}/>`;
  }
  // a cozy chair; its seat top is at y - 52 (the friend sits there), x is its middle on the floor
  function chair(o, x, y) {
    // refined (2026-12-27): a beanbag sewn from panels: curved seams down from the crown, a
    // stitch line beside each seam, the dip where the friend sits, a sheen on the lit side, the shade side on the right,
    // a few soft creases at the foot and a stitched cloth label
    if (o.id === "bean") { const body = `M${x - 62},${y} C${x - 70},${y - 60} ${x - 30},${y - 96} ${x + 6},${y - 92} C${x + 50},${y - 88} ${x + 72},${y - 50} ${x + 62},${y} C${x + 30},${y + 8} ${x - 30},${y + 8} ${x - 62},${y}Z`;
      const bid = R.uid("obbn");
      return `<clipPath id="${bid}"><path d="${body}"/></clipPath><path d="${body}" fill="${o.a}"/><g clip-path="url(#${bid})">` +
        `<path d="M${x + 40},${y - 84} C${x + 62},${y - 70} ${x + 72},${y - 40} ${x + 62},${y} C${x + 52},${y + 4} ${x + 44},${y + 5} ${x + 36},${y + 6} C${x + 48},${y - 30} ${x + 50},${y - 60} ${x + 40},${y - 84}Z" fill="#1e1a2a" opacity=".14"/>` +
        `<path d="M${x + 2},${y - 91} C${x - 30},${y - 74} ${x - 46},${y - 36} ${x - 38},${y + 4} M${x + 10},${y - 91} C${x + 32},${y - 70} ${x + 42},${y - 34} ${x + 34},${y + 5}" fill="none" stroke="${o.b}" stroke-width="2.4" stroke-linecap="round"/>` +
        `<path d="M${x - 2},${y - 88} C${x - 32},${y - 70} ${x - 46},${y - 34} ${x - 42},${y + 2} M${x + 14},${y - 88} C${x + 36},${y - 66} ${x + 45},${y - 32} ${x + 38},${y + 4}" fill="none" stroke="#a3b072" stroke-width="1" stroke-dasharray="2.4 2" stroke-linecap="round"/>` +
        `<path d="M${x - 52},${y - 50} C${x - 46},${y - 66} ${x - 32},${y - 80} ${x - 16},${y - 86}" fill="none" stroke="#a3b072" stroke-width="3.4" stroke-linecap="round" opacity=".75"/>` +
        `<path d="M${x - 40},${y - 30} C${x - 20},${y - 40} ${x + 20},${y - 40} ${x + 44},${y - 28}" fill="none" stroke="${o.b}" stroke-width="3" stroke-linecap="round"/>` +
        `<path d="M${x - 50},${y - 4} q6,-6 12,-3 M${x + 44},${y - 3} q-5,-6 -11,-3" fill="none" stroke="${o.b}" stroke-width="1.6" stroke-linecap="round"/></g><path d="${body}" fill="none" ${S(1.7)}/>` +
        `<rect x="${x - 58}" y="${y - 22}" width="12" height="9" rx="1.4" fill="#efe4cc" ${S(1.2)} transform="rotate(-8 ${x - 52} ${y - 17})"/><path d="M${x - 55},${y - 18} h6" stroke="${o.b}" stroke-width="1.2" stroke-linecap="round" transform="rotate(-8 ${x - 52} ${y - 17})"/>`; }
    // refined (2026-12-27): a reclining chaise in plum velvet: a channel-tufted back (each channel with a soft sheen),
    // a bolster headrest embroidered with little gold stars, a piped box cushion, an apron with brass nailheads, the
    // shade side on the right, a walnut rail and tapered walnut legs in brass cups
    if (o.id === "lounge") { const L = "#5a3c28", B = "#d4a843", BD = "#8a6a2e", PI = "#efe4cc", SH = `fill="#1e1a2a" opacity=".14"`;
      const leg = (lx, top, foot) => `<path d="M${lx - 4.6},${top} H${lx + 4.6} L${lx + 2.6},${foot - 3} H${lx - 2.6}Z" fill="${L}" ${S(1.4)}/><rect x="${lx - 3.2}" y="${foot - 3.4}" width="6.4" height="3.6" rx="1" fill="${B}" ${S(1)}/>`;
      let c = leg(x - 56, y - 22, y) + leg(x + 54, y - 22, y);
      c += `<path d="M${x - 62},${y - 64} L${x - 76},${y - 142} C${x - 80},${y - 160} ${x + 18},${y - 168} ${x + 22},${y - 150} L${x + 30},${y - 64}Z" fill="${o.a}" ${S(1.7)}/>`;
      for (const f of [.2, .4, .6, .8]) { const tx = x - 73.5 + 97.5 * f, bx = x - 62 + 92 * f;
        c += `<path d="M${(tx - 5).toFixed(1)},${y - 126} L${(bx - 5).toFixed(1)},${y - 68}" stroke="#fff3d6" stroke-width="2.6" stroke-linecap="round" opacity=".16"/><path d="M${tx.toFixed(1)},${y - 128} L${bx.toFixed(1)},${y - 66}" stroke="${o.b}" stroke-width="2.2" stroke-linecap="round"/>`; }
      c += `<path d="M${x + 12},${y - 154} C${x + 18},${y - 154} ${x + 21},${y - 152} ${x + 22},${y - 150} L${x + 30},${y - 64} H${x + 14}Z" ${SH}/>`;
      c += `<path d="M${x - 72},${y - 140} C${x - 74},${y - 156} ${x + 16},${y - 162} ${x + 20},${y - 146} L${x + 21},${y - 132} C${x - 10},${y - 140} ${x - 46},${y - 136} ${x - 70},${y - 126}Z" fill="${o.b}" ${S(1.7)}/>` +
        `<path d="M${x - 70},${y - 133} C${x - 46},${y - 145} ${x - 10},${y - 149} ${x + 19},${y - 140}" fill="none" stroke="${PI}" stroke-width="1.3" stroke-dasharray="3 2.4" opacity=".8"/>` +
        `<ellipse cx="${x + 20}" cy="${y - 139}" rx="4.4" ry="7.4" fill="${o.b}" ${S(1.4)}/><circle cx="${x + 20}" cy="${y - 139}" r="1.6" fill="${B}" stroke="${BD}" stroke-width=".7"/>` +
        [[x - 50, y - 143, 4.6], [x - 22, y - 148, 5.2], [x + 4, y - 148, 4.2]].map(([sx, sy, r]) => `<path d="${star(sx, sy, r, r * .42)}" fill="${B}" stroke="${BD}" stroke-width=".8"/>`).join("");
      c += `<rect x="${x - 68}" y="${y - 48}" width="132" height="26" rx="5" fill="${o.a}" ${S(1.7)}/><path d="M${x + 36},${y - 47} H${x + 60} C${x + 62},${y - 47} ${x + 63},${y - 46} ${x + 63},${y - 44} V${y - 23} H${x + 36}Z" ${SH}/>` +
        Array.from({ length: 17 }, (_, i) => `<circle cx="${x - 62 + i * 7.5}" cy="${y - 27}" r="1.5" fill="${B}" stroke="${BD}" stroke-width=".7"/>`).join("");
      c += `<rect x="${x - 70}" y="${y - 66}" width="134" height="20" rx="8" fill="${o.a}" ${S(1.7)}/><path d="M${x - 67},${y - 61} H${x + 61} M${x - 67},${y - 51} H${x + 61}" stroke="${PI}" stroke-width="1.3" opacity=".75"/>` +
        `<path d="M${x - 58},${y - 63.4} C${x - 30},${y - 65} ${x},${y - 65} ${x + 20},${y - 63.4}" fill="none" stroke="#fff3d6" stroke-width="1.8" stroke-linecap="round" opacity=".3"/><path d="M${x + 40},${y - 65} H${x + 56} C${x + 60},${y - 65} ${x + 63},${y - 62} ${x + 63},${y - 58} V${y - 47} H${x + 40}Z" ${SH}/>`;
      c += `<rect x="${x - 70}" y="${y - 24}" width="136" height="5" rx="2" fill="${L}" ${S(1.4)}/>`;
      return c; }
    // the rocking chair: a spindle back, a real seat (a thick board with a front apron and a cushion on it, wider than
    // the plush cushions beside it), legs down from under the seat to the rockers, a stretcher between them. It used to
    // have no seat, so the sun and moon cushions sat on bare sticks like lollipops.
    if (o.id === "rocker") return `<path d="M${x - 70},${y - 6} Q${x},${y + 14} ${x + 70},${y - 6}" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M${x - 70},${y - 6} Q${x},${y + 14} ${x + 70},${y - 6}" fill="none" stroke="${o.a}" stroke-width="5" stroke-linecap="round"/>` +
      `<path d="M${x - 46},${y + 2} L${x - 50},${y - 40} M${x + 46},${y + 2} L${x + 50},${y - 40} M${x - 48},${y - 20} H${x + 48}" ${S(7)} stroke="${INK}"/><path d="M${x - 46},${y + 2} L${x - 50},${y - 40} M${x + 46},${y + 2} L${x + 50},${y - 40} M${x - 48},${y - 20} H${x + 48}" stroke="${o.a}" stroke-width="3.4"/>` +
      `<path d="M${x - 50},${y - 128} C${x - 50},${y - 146} ${x + 50},${y - 146} ${x + 50},${y - 128} V${y - 54} H${x - 50}Z" fill="${o.a}" ${S(1.6)}/>` +
      `<path d="M${x - 36},${y - 126} V${y - 58} M${x - 12},${y - 132} V${y - 58} M${x + 12},${y - 132} V${y - 58} M${x + 36},${y - 126} V${y - 58}" stroke="${o.b}" stroke-width="3"/>` +
      `<path d="M${x - 42},${y - 134} C${x - 20},${y - 141} ${x + 20},${y - 141} ${x + 42},${y - 134}" fill="none" stroke="#e0b07c" stroke-width="2" stroke-linecap="round"/>` +
      `<rect x="${x - 68}" y="${y - 54}" width="136" height="16" rx="4" fill="${o.a}" ${S(1.8)}/><path d="M${x - 64},${y - 44} H${x + 64}" stroke="${o.b}" stroke-width="2"/>` +
      `<rect x="${x - 58}" y="${y - 64}" width="116" height="13" rx="6" fill="#efe4cc" ${S(1.8)}/><path d="M${x - 52},${y - 58} H${x + 52}" stroke="#d9c9a6" stroke-width="1.4" stroke-dasharray="3 3"/>` +
      // refined (2026-12-27): finials on the back posts, grain on the back and the seat board, the shade side on the right
      `<path d="M${x + 30},${y - 138} C${x + 42},${y - 136} ${x + 50},${y - 132} ${x + 50},${y - 128} V${y - 64} H${x + 38}Z" fill="#3a2a1a" opacity=".14"/>` +
      `<path d="M${x - 44},${y - 120} C${x - 42},${y - 104} ${x - 46},${y - 90} ${x - 44},${y - 72} M${x + 24},${y - 124} C${x + 26},${y - 108} ${x + 22},${y - 92} ${x + 24},${y - 76} M${x - 60},${y - 49} C${x - 30},${y - 51} ${x + 10},${y - 47} ${x + 60},${y - 49}" fill="none" stroke="#a8743f" stroke-width="1.1" stroke-linecap="round"/>` +
      [x - 50, x + 50].map((fx) => `<circle cx="${fx}" cy="${y - 132}" r="5" fill="${o.a}" ${S(1.5)}/><circle cx="${fx - 1.4}" cy="${y - 133.4}" r="1.4" fill="#e0b07c"/>`).join("");
    return chairUph(o, x, y);
  }
  // the upholstered chairs, at the Reading Corner's level: a wing chair whose fabric has its own pattern, piped
  // edges, a deep-buttoned back, a plump seat cushion, rolled arms with scrolled fronts, brass nailheads along the
  // apron and the arm fronts, and turned walnut legs with brass cups. Seat top at y - 52 (the friend sits there).
  let chairN = 0;
  function chairPattern(id, o) {
    const open = (sz) => `<pattern id="${id}" width="${sz}" height="${sz}" patternUnits="userSpaceOnUse"><rect width="${sz}" height="${sz}" fill="${o.base}"/>`;
    if (o.kind === "stars") {
      // a starry chintz: a gold five-point star and a four-point twinkle, set on a half-drop
      const tw = (x, y, r) => `<path d="M${x},${y - r} Q${x + r * .22},${y - r * .22} ${x + r},${y} Q${x + r * .22},${y + r * .22} ${x},${y + r} Q${x - r * .22},${y + r * .22} ${x - r},${y} Q${x - r * .22},${y - r * .22} ${x},${y - r}Z" fill="${o.b}"/>`;
      return open(26) + `<path d="${star(7, 7, 4.4, 2)}" fill="${o.a}"/><path d="${star(20, 20, 4.4, 2)}" fill="${o.a}"/>` + tw(20, 6, 2.8) + tw(6, 19, 2.8) + `</pattern>`;
    }
    // deep-buttoned velvet: the diamond pleats between the buttons, each button with its dimple
    return open(20) + `<path d="M0,0 L10,10 L20,0 M0,20 L10,10 L20,20" stroke="${o.a}" stroke-width="1.3" fill="none"/>` +
      [[10, 10], [0, 0], [20, 0], [0, 20], [20, 20]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.3" fill="${o.a}"/><circle cx="${x - .6}" cy="${y - .6}" r=".9" fill="${o.arm}"/>`).join("") + `</pattern>`;
  }
  function chairUph(o, x, y) {
    const id = "obch" + (chairN++), F = `url(#${id})`, P = o.pipe, L = "#5a3c28", LH = "#8a5e40", B = "#d4a843", BD = "#8a6a2e";
    const r = (n) => (+n).toFixed(1);
    // a turned leg: a collar, a swelling, a taper to a brass cup on the floor
    const leg = (lx, top, foot, k = 1) => `<path d="M${r(lx - 5 * k)},${top} H${r(lx + 5 * k)} L${r(lx + 4 * k)},${top + 3} C${r(lx + 6 * k)},${top + 5} ${r(lx + 4.4 * k)},${foot - 6} ${r(lx + 2.6 * k)},${foot - 3} H${r(lx - 2.6 * k)} C${r(lx - 4.4 * k)},${foot - 6} ${r(lx - 6 * k)},${top + 5} ${r(lx - 4 * k)},${top + 3}Z" fill="${L}" ${S(1.4)}/>` +
      `<path d="M${r(lx - 1.6 * k)},${top + 4} V${foot - 5}" stroke="${LH}" stroke-width="1.2" stroke-linecap="round"/><rect x="${r(lx - 3.2 * k)}" y="${foot - 3.4}" width="${r(6.4 * k)}" height="3.6" rx="1" fill="${B}" ${S(1)}/>`;
    const studs = (pts) => pts.map(([sx, sy]) => `<circle cx="${r(sx)}" cy="${r(sy)}" r="1.5" fill="${B}" stroke="${BD}" stroke-width=".7"/>`).join("");
    let s = `<defs>${chairPattern(id, o)}</defs>`;
    // the back legs, half hidden
    s += leg(x - 40, y - 14, y - 1, .8) + leg(x + 40, y - 14, y - 1, .8);
    // the wings, curving forward from the back's shoulders down to the arms
    const wingL = `M${x - 44},${y - 128} C${x - 62},${y - 132} ${x - 74},${y - 116} ${x - 72},${y - 92} L${x - 70},${y - 80} H${x - 46}Z`;
    const wingR = `M${x + 44},${y - 128} C${x + 62},${y - 132} ${x + 74},${y - 116} ${x + 72},${y - 92} L${x + 70},${y - 80} H${x + 46}Z`;
    s += `<path d="${wingL}" fill="${F}" ${S(1.7)}/><path d="${wingR}" fill="${F}" ${S(1.7)}/><path d="${wingR}" fill="#1e1a2a" opacity=".16"/>` +
      `<path d="M${x - 46},${y - 125} C${x - 60},${y - 127} ${x - 69},${y - 114} ${x - 68},${y - 94}" fill="none" stroke="${P}" stroke-width="1.4" opacity=".8"/><path d="M${x + 46},${y - 125} C${x + 60},${y - 127} ${x + 69},${y - 114} ${x + 68},${y - 94}" fill="none" stroke="${P}" stroke-width="1.4" opacity=".55"/>`;
    // the back: a camel crest, deep-buttoned, piped round its edge, the far side in shade, a velvet sheen
    const back = `M${x - 46},${y - 54} V${y - 124} C${x - 46},${y - 140} ${x - 30},${y - 146} ${x - 16},${y - 144} C${x - 8},${y - 152} ${x + 8},${y - 152} ${x + 16},${y - 144} C${x + 30},${y - 146} ${x + 46},${y - 140} ${x + 46},${y - 124} V${y - 54}Z`;
    s += `<path d="${back}" fill="${F}" ${S(1.8)}/>` +
      `<path d="M${x + 14},${y - 143} C${x + 30},${y - 145} ${x + 46},${y - 140} ${x + 46},${y - 124} V${y - 54} H${x + 22} C${x + 26},${y - 90} ${x + 24},${y - 124} ${x + 14},${y - 143}Z" fill="#1e1a2a" opacity=".14"/>` +
      `<path d="M${x - 41},${y - 58} V${y - 123} C${x - 41},${y - 135} ${x - 28},${y - 141} ${x - 15},${y - 139} C${x - 7},${y - 146} ${x + 7},${y - 146} ${x + 15},${y - 139} C${x + 28},${y - 141} ${x + 41},${y - 135} ${x + 41},${y - 123} V${y - 58}" fill="none" stroke="${P}" stroke-width="1.6" opacity=".85"/>` +
      `<path d="M${x - 34},${y - 128} C${x - 36},${y - 110} ${x - 35},${y - 92} ${x - 32},${y - 76}" fill="none" stroke="#fff3d6" stroke-width="3" opacity=".16" stroke-linecap="round"/>`;
    // the seat cushion: a plump top, a boxed front with piping along both edges
    s += `<path d="M${x - 50},${y - 52} C${x - 50},${y - 62} ${x - 44},${y - 64} ${x - 36},${y - 64} H${x + 36} C${x + 44},${y - 64} ${x + 50},${y - 62} ${x + 50},${y - 52}Z" fill="${o.arm}" ${S(1.6)}/>` +
      `<rect x="${x - 51}" y="${y - 53}" width="102" height="15" rx="4" fill="${F}" ${S(1.6)}/><path d="M${x - 49},${y - 50.5} H${x + 49} M${x - 49},${y - 40.5} H${x + 49}" stroke="${P}" stroke-width="1.3" opacity=".8"/>` +
      `<path d="M${x + 24},${y - 52} H${x + 50} V${y - 39} H${x + 24}Z" fill="#1e1a2a" opacity=".1"/>`;
    // the apron under the seat, nailheads along its foot
    s += `<rect x="${x - 54}" y="${y - 38}" width="108" height="26" rx="3" fill="${F}" ${S(1.7)}/><path d="M${x + 22},${y - 37} H${x + 53} V${y - 13} H${x + 22}Z" fill="#1e1a2a" opacity=".14"/>` +
      studs(Array.from({ length: 15 }, (_, i) => [x - 49 + i * 7, y - 17]));
    // the rolled arms: the arm's side, its top rolling outward, a scrolled front panel with nailheads round it
    const arm = (sd) => {
      const ax = x + sd * 60, o1 = x + sd * 50, o2 = x + sd * 72;
      let a = `<path d="M${o1},${y - 12} V${y - 80} C${o1},${y - 88} ${o2},${y - 90} ${o2 + sd * 2},${y - 80} V${y - 12}Z" fill="${F}" ${S(1.7)}/>`;
      // the front scroll: a rounded face, piped, with its curl
      a += `<path d="M${ax - 10},${y - 12} V${y - 76} C${ax - 10},${y - 86} ${ax + 10},${y - 86} ${ax + 10},${y - 76} V${y - 12}Z" fill="${o.arm}" ${S(1.6)}/>` +
        `<path d="M${ax - 7},${y - 15} V${y - 75} C${ax - 7},${y - 82} ${ax + 7},${y - 82} ${ax + 7},${y - 75} V${y - 15}" fill="none" stroke="${P}" stroke-width="1.2" opacity=".8"/>` +
        `<path d="M${ax},${y - 77} m-4.4,0 a4.4,4.4 0 1,1 8.8,0 a3,3 0 1,1 -6,0.6" fill="none" stroke="${o.a}" stroke-width="1.6" stroke-linecap="round"/>` +
        studs(Array.from({ length: 8 }, (_, i) => [ax + sd * -10.5, y - 70 + i * 7.6]));
      if (sd > 0) a += `<path d="M${ax},${y - 84} C${ax + 8},${y - 84} ${ax + 10},${y - 78} ${ax + 10},${y - 74} V${y - 12} H${ax + 2} Z" fill="#1e1a2a" opacity=".12"/>`;
      return a;
    };
    s += arm(-1) + arm(1);
    // the front legs
    s += leg(x - 50, y - 12, y + 3) + leg(x + 50, y - 12, y + 3);
    return s;
  }
  // the rug on the floor (its middle at x, y)
  // the rug: refined woven rugs in night-sky colours that stand off the walnut boards; flat = seen from above (the picker)
  const RUGC = {
    moon: { style: "persian", motif: "crescent", pal: { b: "#7e4a38", g: "#d8c8a0", f: "#2f3d5c", m: "#56668a", a: "#c4a066", e: "#e6d8b8", fr: "#e0d2b0" } },
    star: { style: "kilim", pal: { b: "#7e4a38", g: "#e6d8b8", f: "#c9b48a", m: "#4f5f7c", a: "#9a5a44", e: "#efe4cc", fr: "#e0d2b0" } },
    comet: { style: "runner", pal: { b: "#2f3d5c", g: "#c4a066", f: "#56668a", m: "#d8c8a0", a: "#9a5a44", e: "#efe4cc", fr: "#d8c8a0" } },
    sun: { style: "persian", motif: "sun", pal: { b: "#4f5f7c", g: "#e6d8b8", f: "#b88a52", m: "#8a4e3a", a: "#d8b878", e: "#efe4cc", fr: "#e0d2b0" } },
  };
  const ROUNDC = [["#7d8aa0", "#5f6e8a"], ["#d8c8a0", "#b8a67e"], ["#9a6a58", "#7e5444"]];
  // refined (2026-12-27): the Round Planet is its own round rug (no longer the shared braided rag rug): a slate border
  // with cream stitching, a cream guard, a slate-blue field with a ringed rust planet woven in its middle (its bands,
  // the ring passing behind and in front), a little moon and cream twinkles. Drawn in plan, laid flat by a squash.
  function planetRug(cx, cy, rx, ry) {
    const k = ry / rx, NS = ` vector-effect="non-scaling-stroke"`, id = R.uid("obpl"), r = rx;
    const tw = (tx, ty, q) => `<path d="M${tx},${ty - q} Q${tx + q * .2},${ty - q * .2} ${tx + q},${ty} Q${tx + q * .2},${ty + q * .2} ${tx},${ty + q} Q${tx - q * .2},${ty + q * .2} ${tx - q},${ty} Q${tx - q * .2},${ty - q * .2} ${tx},${ty - q}Z" fill="#e6d8b8"/>`;
    const pr = r * .26, PX = r * .2, ring = (front) => `<path d="M${-pr * 1.75},0 A${pr * 1.75},${pr * .5} 0 0 ${front ? 0 : 1} ${pr * 1.75},0" fill="none" stroke="#3a2a1a" stroke-opacity=".55" stroke-width="${r * .11}" transform="translate(${PX} 0) rotate(-14)"/><path d="M${-pr * 1.75},0 A${pr * 1.75},${pr * .5} 0 0 ${front ? 0 : 1} ${pr * 1.75},0" fill="none" stroke="#e6d8b8" stroke-width="${r * .075}" transform="translate(${PX} 0) rotate(-14)"/>`;
    let p = `<circle r="${r}" fill="#5f6e8a"/><circle r="${r * .925}" fill="none" stroke="#d8c8a0" stroke-width="1.3" stroke-dasharray="3 2.6"${NS}/><circle r="${r * .86}" fill="#d8c8a0"/><circle r="${r * .81}" fill="#7d8aa0"/>`;
    [[-.62, -.3, .07], [.6, -.42, .06], [-.4, .5, .055], [.5, .45, .07], [-.05, -.66, .05], [.1, .66, .05], [-.72, .12, .045], [.74, .08, .05]].forEach(([u, v, q]) => { p += tw(u * r, v * r, q * r); });
    p += `<circle cx="${-r * .3}" cy="${r * .3}" r="${r * .085}" fill="#e6d8b8"/><circle cx="${-r * .26}" cy="${r * .27}" r="${r * .07}" fill="#7d8aa0"/>`;
    p += ring(false) + `<g transform="translate(${PX} 0)"><clipPath id="${id}"><circle r="${pr}"/></clipPath><circle r="${pr}" fill="#9a6a58"/><g clip-path="url(#${id})"><path d="M${-pr},${-pr * .45} H${pr} V${-pr * .22} H${-pr}Z M${-pr},${pr * .18} H${pr} V${pr * .42} H${-pr}Z" fill="#7e5444"/><path d="M${-pr},${-pr * .08} H${pr} V${pr * .04} H${-pr}Z" fill="#c4a27e"/><circle cx="${pr * .35}" cy="0" r="${pr}" fill="#3a2a1a" opacity=".14"/></g></g>` + ring(true);
    p += `<circle r="${r}" fill="none" stroke="${INK}" stroke-width="1.6"${NS}/>`;
    return `<ellipse cx="${cx}" cy="${(cy + ry * .25).toFixed(1)}" rx="${(rx * .98).toFixed(1)}" ry="${(ry * .9).toFixed(1)}" fill="#3a2a1a" opacity=".14"/><g transform="translate(${cx} ${cy}) scale(1 ${k.toFixed(3)})">${p}</g>`;
  }
  // the Big Star and the Comet: the house woven rug (its border, fringe and guard), its field woven over with a big
  // motif in plan, set in the same perspective: a layered five-point star with twinkles round it, or a comet with a
  // ringed head and a long tapering tail across a field of little stars
  function motifRug(id, o, cx, cy, wf, wn, h, depth, bw) {
    const c = o.pal, W2 = (wf + wn) / 4, D2 = depth / 2, U = (px) => px / W2, V = (px) => px / D2;
    const P = (u, v) => { const t = (v + 1) / 2, hw = (wf + (wn - wf) * t) / 2; return f1(cx + u * hw) + "," + f1(cy - h / 2 + t * h); };
    const poly = (pts) => "M" + pts.map(([X, Y]) => P(U(X), V(Y))).join(" L") + "Z";
    const fu = 1 - U(bw + 3), fv = 1 - V(bw + 3), FX = fu * W2, FY = fv * D2;
    let s = rugW(Object.assign({ depth, bw }, o, { style: "kilim" }), cx, cy, wf, wn, h);   // the same border as the runner; the runner's field diamonds reach into the border
    const GX = (1 - U(bw)) * W2, GY = (1 - V(bw)) * D2;
    s += `<path d="${poly([[-GX, -GY], [GX, -GY], [GX, GY], [-GX, GY]])}" fill="${c.g}"/><path d="${poly([[-FX, -FY], [FX, -FY], [FX, FY], [-FX, FY]])}" fill="${c.f}"/>`;
    const st = (X, Y, R0, ri, fill) => { const pts = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? ri : R0; pts.push([X + rr * Math.cos(a), Y + rr * Math.sin(a)]); } return `<path d="${poly(pts)}" fill="${fill}"/>`; };
    const tw = (X, Y, q, fill) => { const pts = []; for (let i = 0; i < 8; i++) { const a = -Math.PI / 2 + i * Math.PI / 4, rr = i % 2 ? q * .28 : q; pts.push([X + rr * Math.cos(a), Y + rr * Math.sin(a)]); } return `<path d="${poly(pts)}" fill="${fill}"/>`; };
    const m = Math.min(FX, FY);
    if (id === "star") {
      const SX = FX * .2; s += st(SX, m * .06, m * .92, m * .4, c.m) + st(SX, m * .06, m * .66, m * .29, c.a) + st(SX, m * .06, m * .36, m * .16, c.e);
      [[-.7, -.6], [.7, -.6], [-.72, .6], [.72, .6], [-.86, 0], [.86, 0]].forEach(([a, b2], i) => { s += tw(a * FX, b2 * FY, m * (i > 3 ? .13 : .18), i > 3 ? c.a : c.m); });
    } else {
      const hx = FX * .5, hy = -FY * .2, L = FX * 1.3, n = 16, tail = (w0, fill, line) => { const top = [], bot = [];
        for (let i = 0; i <= n; i++) { const t = i / n, X = hx - t * L, Y = hy + FY * .5 * t * t, w = w0 * (1 - t) + w0 * .05; top.push([X, Y - w]); bot.unshift([X, Y + w]); }
        return `<path d="${poly(top.concat(bot))}" fill="${fill}"${line ? ` ${S(1.2)}` : ""}/>`; };
      s += tail(m * .3, c.g, 1) + tail(m * .17, c.m) + tail(m * .06, c.e);
      s += `<path d="${poly(Array.from({ length: 24 }, (_, i) => [hx + m * .34 * Math.cos(i * Math.PI / 12), hy + m * .34 * Math.sin(i * Math.PI / 12)]))}" fill="${c.g}" ${S(1.2)}/>` +
        `<path d="${poly(Array.from({ length: 24 }, (_, i) => [hx + m * .22 * Math.cos(i * Math.PI / 12), hy + m * .22 * Math.sin(i * Math.PI / 12)]))}" fill="${c.e}"/>`;
      [[-.75, -.62, .16], [-.2, -.7, .12], [.82, -.66, .14], [.84, .5, .16], [.3, .62, .13], [-.35, .66, .12], [-.86, .3, .1]].forEach(([a, b2, q]) => { s += tw(a * FX, b2 * FY, m * q, c.e); });
    }
    for (let k = 1; k < 14; k++) { const v = -1 + k * 2 / 14; s += `<path d="M${P(-fu, v * fv)} L${P(fu, v * fv)}" stroke="#3a2a1a" stroke-width=".9" opacity=".07"/>`; }
    return s;
  }
  function rug(id, x, y, flat) {
    if (id === "round") return flat ? planetRug(x, y, 32, 30) : planetRug(x, y + 2, 126, 30);
    const o = RUGC[id] || RUGC.moon;
    if (id === "star" || id === "comet") return flat ? motifRug(id, o, x, y, 66, 66, 54, 54, 8) : motifRug(id, o, x, y, 230, 262, 60, 150, 12);
    return flat ? rugW(Object.assign({ bw: 8, depth: 54 }, o), x, y, 66, 66, 54) : rugW(Object.assign({ depth: 150 }, o), x, y, 230, 262, 60);
  }
  // Noon & Moon's sun and Little Constellations' moon, as two soft stitched plushies (each about 40 across)
  const sunCushion = (x, y) => {
    let r = ""; for (let k = 0; k < 8; k++) { const a = k * 45 + 22.5;
      r += `<g transform="rotate(${a})"><path d="M16,-6.5 C21,-6 26.5,-2.6 27,0 C26.5,2.6 21,6 16,6.5Z" fill="#d49a48" ${S(1.5)}/><path d="M19,0 H24" stroke="#a8743f" stroke-width="1" stroke-dasharray="1.6 1.4" stroke-linecap="round"/></g>`; }
    return `<g transform="translate(${x} ${y}) scale(1.4)">${r}<circle r="18" fill="#e8c46a" ${S(1.7)}/><circle r="14.6" fill="none" stroke="#b8902f" stroke-width="1" stroke-dasharray="2.2 1.8"/>` +
      `<path d="M-9,-1.5 q2.6,-2.8 5.2,0 M3.8,-1.5 q2.6,-2.8 5.2,0" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/><path d="M-3,4 q3,3 6,0" fill="none" stroke="${INK}" stroke-width="1.4" stroke-linecap="round"/>` +
      `<ellipse cx="-10.5" cy="3.5" rx="3" ry="1.8" fill="#d89a8f"/><ellipse cx="10.5" cy="3.5" rx="3" ry="1.8" fill="#d89a8f"/><path d="M-12,-11 q3,-3 7,-3.6" fill="none" stroke="#f5e6b8" stroke-width="1.6" stroke-linecap="round"/></g>`;
  };
  const MOONP = "M42.69 6.99A27.2 27.2 0 1 0 54.97 46.57A20.8 20.8 0 0 1 42.69 6.99Z";
  const moonCushion = (x, y) => g(x - 30, y - 30, .97, `<path d="${MOONP}" fill="#efdca0" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>` +
    `<path d="${MOONP}" transform="translate(24 31) scale(.8) translate(-24 -31)" fill="none" stroke="#c9a050" stroke-width="1.4" stroke-dasharray="3 2.6"/>` +
    `<path d="M14,22 q4,-4 9,-4" fill="none" stroke="#fbf1d0" stroke-width="2.2" stroke-linecap="round"/>` +
    `<g transform="scale(1.6)"><ellipse cx="6.6" cy="24.4" rx="2.1" ry="1.4" fill="#d89a8f"/><ellipse cx="16.3" cy="24.4" rx="2.1" ry="1.4" fill="#d89a8f"/><path d="M6.9 20.6Q8.5 22.6 10.1 20.6M12.8 20.6Q14.4 22.6 16 20.6M10.6 24.2Q11.45 25.2 12.3 24.2" fill="none" stroke="${INK}" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/></g>` +
    `<path d="${star(18, 50, 4.6, 2.2)}" fill="#a8879c" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>`);

  const MARK = `<svg viewBox="0 0 60 46" width="56" height="43" aria-hidden="true"><path d="M10,42 V24 H50 V42Z" fill="#efe4cc" ${S(1.7)}/><path d="M8,25 C8,4 52,4 52,25Z" fill="#8796b4" ${S(1.8)}/>` +
    `<path d="M27,7 L33,7 L33,25 L27,25Z" fill="#2f3d5c" ${S(1.8)}/><path d="M34,14 L50,2" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M34,14 L50,2" stroke="#d4a843" stroke-width="3" stroke-linecap="round"/>` +
    `<path d="M26,42 V34 C26,30 34,30 34,34 V42" fill="#c48e58" ${S(1.8)}/></svg>`;

  // the dome's outline: a big round arch of glass from the floor's wall top
  const DOME = `M0,${FOOT} V140 C0,-30 390,-30 390,140 V${FOOT}Z`;
  function draw(api) {
    const wl = api.pick("wall"), fl = api.pick("floor"), dm = api.pick("dome"), st = api.pick("stars"), sc = api.pick("scope"), ch = api.pick("chair"), rg = api.pick("rug"), fr = api.pick("friend"), fg = api.pick("figure");
    const R0 = api.reduced ? "" : "rm-anim ";
    const domeClip = api.uid("dome");
    let s = `<defs><clipPath id="${domeClip}"><path d="${DOME}"/></clipPath>` +
      `<style>.rm-anim.ob-tw{animation:ob-tw 3.6s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 50%}` +
      `.rm-anim.ob-sway{animation:ob-sway 4s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}` +
      `.rm-anim.ob-shoot{animation:ob-shoot 11s ease-in infinite;opacity:0}@keyframes ob-shoot{0%,80%{transform:translate(30px,30px);opacity:0}82%{opacity:1}93%{transform:translate(220px,96px);opacity:1}95%,100%{transform:translate(236px,102px);opacity:0}}@keyframes ob-tw{0%,100%{transform:scale(1)}50%{transform:scale(.74)}}` +
      `@keyframes ob-sway{0%,100%{transform:rotate(-2deg)}50%{transform:rotate(2deg)}}</style></defs>`;

    // the wall below the dome and the floor (the shared walls and floors)
    s += `<g data-slot="wall">${wallR(wl, api.uid("ow"), 0, FOOT, W, FLOOR - FOOT)}</g>`;
    s += `<g data-slot="floor">${api.floor(fl, 0, FLOOR, W, H - FLOOR)}</g><path d="M0,${FLOOR} H${W}" ${S(1.6)}/>`;

    // the glass dome: the night outside (the picked sky), the moon, faraway sparkles, tonight's constellation, and the
    // wooden frame of the dome over it all: two big ribs, a ring rail, the crown at the top
    s += `<g data-slot="dome"><g clip-path="url(#${domeClip})"><rect width="${W}" height="${FOOT}" fill="${dm.sky}"/>${SKY(dm)}` +
      `<g transform="translate(252 14) scale(.72)"><path d="M42.69 6.99A27.2 27.2 0 1 0 54.97 46.57A20.8 20.8 0 0 1 42.69 6.99Z" fill="#f5e6b8" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/></g>`;
    [[30, 190], [360, 200], [120, 270], [268, 272], [330, 70], [196, 24], [52, 248], [350, 262]].forEach(([x, y], k) => {
      const r = k % 2 ? 5 : 7;
      s += `<g class="${R0}ob-tw" style="animation-delay:${(-k * .7).toFixed(1)}s"><path d="M${x},${y - r} Q${x},${y} ${x + r},${y} Q${x},${y} ${x},${y + r} Q${x},${y} ${x - r},${y} Q${x},${y} ${x},${y - r}Z" fill="${dm.far}"/></g>`;
    });
    s += `</g></g>`;
    s += `<g data-slot="figure" data-hop="figure" data-say="figure"><g transform="translate(196 146) scale(1.08)">${figure(fg, st, dm, R0)}</g></g>`;
    if (!api.reduced) s += `<g clip-path="url(#${domeClip})" pointer-events="none"><g class="rm-anim ob-shoot"><path d="M-40,-12 L0,0" stroke="${st.line}" stroke-width="3" stroke-linecap="round"/><path d="${star(0, 0, 6, 3)}" fill="${st.star}" ${S(1.4)}/></g></g>`;
    const rib = (d) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="11" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${C.wood}" stroke-width="6" stroke-linecap="round"/>`;
    s += `<g pointer-events="none" clip-path="url(#${domeClip})">` + rib(`M160,6 C70,30 34,140 36,${FOOT}`) + rib(`M230,6 C320,30 356,140 354,${FOOT}`) + rib(`M0,262 C120,244 270,244 390,262`) + `</g>`;
    s += `<path d="${DOME}" fill="none" stroke="${INK}" stroke-width="12" pointer-events="none"/><path d="${DOME}" fill="none" stroke="${C.wood}" stroke-width="7" pointer-events="none"/>` +
      `<path d="M166,12 C166,-2 224,-2 224,12Z" fill="${C.woodDark}" ${S(1.8)}/>`;
    s += `<rect x="-4" y="${FOOT - 4}" width="${W + 8}" height="16" rx="5" fill="${C.wood}" ${S(1.6)}/><path d="M-4,${FOOT + 4} H${W + 4}" stroke="${C.woodDark}" stroke-width="2.4"/>`;

    // the star map pinned on the wall: tonight's constellation, small, on parchment
    s += `<g data-say="map"><rect x="150" y="330" width="96" height="70" rx="4" fill="#fbf1dd" ${S(1.8)} transform="rotate(-3 198 365)"/>` +
      `<g transform="translate(198 366) rotate(-3) scale(.32)">${figure(fg, { star: "#e8c46a", line: "#a8823a" }, { rib: "#f0dfbd", far: "#e2c99e" }, "", 3.2, false)}</g>` +
      `<circle cx="156" cy="337" r="3.6" fill="#c98478" ${S(1.6)}/><circle cx="240" cy="333" r="3.6" fill="#c98478" ${S(1.6)}/></g>`;
    // the shelf on the left wall: the moon lamp, Snowfall Stars' snow globe, a trailing plant
    const sy = 356;
    s += `<path d="M24,${sy + 8} L32,${sy + 20} M122,${sy + 8} L114,${sy + 20}" fill="none" ${S(1.8)}/><rect x="14" y="${sy}" width="120" height="10" rx="3" fill="${C.wood}" ${S(1.8)}/>`;
    s += `<g data-say="lamp"><path d="M36,${sy} L40,${sy - 8} H52 L56,${sy}Z" fill="${C.woodDark}" ${S(1.6)}/><circle cx="46" cy="${sy - 24}" r="16" fill="#f5ecd6" ${S(1.8)}/>` +
      `<path d="M52,${sy - 38} C62,${sy - 32} 64,${sy - 16} 54,${sy - 10} C58,${sy - 18} 58,${sy - 30} 52,${sy - 38}Z" fill="#3a2a1a" opacity=".1"/>` + [[40, sy - 28, 4.2, 3.2], [52, sy - 19, 3.2, 2.4], [49.6, sy - 32.6, 2.6, 2]].map(([cx, cy, rx, ry]) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#e0cc94"/><path d="M${cx - rx},${cy} A${rx},${ry} 0 0 0 ${cx + rx},${cy}" fill="none" stroke="#fbf3e0" stroke-width="1.1"/><path d="M${cx - rx * .7},${cy - ry * .5} A${rx},${ry} 0 0 1 ${cx + rx * .7},${cy - ry * .5}" fill="none" stroke="#c9b27a" stroke-width="1"/>`).join("") + `<path d="M38,${sy - 8} H54" stroke="#c9a050" stroke-width="2" stroke-linecap="round"/></g>`;
    s += `<g data-say="globe"><rect x="70" y="${sy - 8}" width="24" height="8" rx="2.5" fill="${C.woodDark}" ${S(1.6)}/><circle cx="82" cy="${sy - 20}" r="13" fill="#dff1fb" ${S(1.7)}/>` +
      `<path d="M71,${sy - 14} C76,${sy - 11} 88,${sy - 11} 93,${sy - 14} L92,${sy - 9} H72Z" fill="#f5ecd6"/><path d="${star(82, sy - 23, 6, 3)}" fill="#9fb7cc" ${S(1.4)}/></g>`;
    s += `<path d="M106,${sy} L104,${sy - 14} H128 L126,${sy}Z" fill="#c98a62" ${S(1.7)}/><path d="M118,${sy - 13} H127 L125.6,${sy - 1} H119Z" fill="#3a2a1a" opacity=".14"/><path d="M104.6,${sy - 15.6} H127.4" stroke="#5a3e2a" stroke-width="2.4"/><rect x="102.6" y="${sy - 19}" width="26.8" height="5" rx="1.5" fill="#d8a06e" ${S(1.4)}/>` +
      `<path d="M110,${sy - 16} C104,${sy - 4} 108,${sy + 18} 102,${sy + 34} M122,${sy - 16} C130,${sy - 2} 124,${sy + 14} 130,${sy + 26}" fill="none" stroke="#5d8a50" stroke-width="1.6" stroke-linecap="round"/>` +
      [[103, sy + 6, -30], [106, sy + 22, 20], [101, sy + 34, -20], [128, sy + 4, 30], [126, sy + 18, -20], [131, sy + 27, 20], [112, sy - 24, -20], [122, sy - 25, 25]].map(([x, y, r], i) => { const c = ["#7d8f55", "#5d8a50", "#8a9a5a"][i % 3]; return x < 116 ? leafR(x + 5.5, y, 180 - r, .85, c) : leafR(x - 5.5, y, r, .85, c); }).join("");

    // refined: more on the wall: a moon-phase print, a small bookshelf with a brass globe, a hanging basket from the rail
    s += frameR(334, 316, 46, 28, C.woodDark, "#253048", [0, 1, 2, 3, 4].map((i) => { const x = 342 + i * 7.5; return i === 2 ? `<circle cx="${x}" cy="330" r="3.4" fill="#f5e6b8"/>` : `<path d="M${x},326.6 A3.4,3.4 0 1 ${i < 2 ? 0 : 1} ${x},333.4 A${i % 2 ? 1.6 : 2.6},3.4 0 1 ${i < 2 ? 1 : 0} ${x},326.6Z" fill="#f5e6b8"/>`; }).join(""));
    s += shelfPlank({ c: C.wood, d: C.woodDark, l: C.woodLight }, 298, 400, 90) +
      books(303, 395, [[7, 28, "#4f6688"], [8, 32, "#b85a4a"], [6, 26, "#7d8f55"], [8, 30, "#d4a843"], [7, 24, "#8a5a7a", -16]]) +
      `<g transform="translate(26 0)">` + bookFlat(330, 395, 30, 6, "#7d97b5") + `<circle cx="345" cy="377" r="10" fill="#7fa3a0" ${S(1.5)}/><path d="M337,373 C341,371 347,373 352,370 M336,381 C342,379 348,382 354,379" stroke="#7d8f55" stroke-width="2" fill="none"/><path d="M345,389 V395 M339,395 H351 M333,377 C333,368 357,368 357,377" fill="none" stroke="#c9a050" stroke-width="2"/></g>`;
    // the desk against the wall: the open Star Chart book (Little Constellations) and the orrery
    const dx = 146, dt = 430;
    s += `<path d="M${dx + 8},${dt + 8} V${dt + 50} M${dx + 104},${dt + 8} V${dt + 50}" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M${dx + 8},${dt + 8} V${dt + 49} M${dx + 104},${dt + 8} V${dt + 49}" stroke="${C.woodDark}" stroke-width="4.6" stroke-linecap="round"/>` +
      `<rect x="${dx + 4}" y="${dt + 8}" width="104" height="18" rx="3" fill="${C.wood}" ${S(1.7)}/><rect x="${dx + 42}" y="${dt + 14}" width="28" height="6" rx="3" fill="${C.gold}" ${S(1.6)}/>` +
      `<rect x="${dx - 2}" y="${dt}" width="116" height="10" rx="3" fill="${C.woodLight}" ${S(1.8)}/>`;
    const tx = dx + 34, ty = dt + 58;
    s += `<g data-say="book"><path d="M${tx - 30},${ty - 58} L${tx - 2},${ty - 62} L${tx - 2},${ty - 78} L${tx - 30},${ty - 74}Z" fill="#f5ecd6" ${S(1.6)}/><path d="M${tx - 2},${ty - 62} L${tx + 24},${ty - 58} L${tx + 24},${ty - 74} L${tx - 2},${ty - 78}Z" fill="#f5ecd6" ${S(1.6)}/>` +
      `<path d="M${tx - 30},${ty - 58} L${tx - 2},${ty - 60} L${tx + 24},${ty - 58} L${tx + 24},${ty - 55} L${tx - 2},${ty - 57} L${tx - 30},${ty - 55}Z" fill="#4f4466" ${S(1.8)}/>` +
      `<path d="${star(tx - 22, ty - 70, 3.6, 1.8)}" fill="#e8c46a" stroke="${INK}" stroke-width="1"/><path d="${star(tx - 10, ty - 66, 3.6, 1.8)}" fill="#e8c46a" stroke="${INK}" stroke-width="1"/><path d="M${tx - 22},${ty - 70} L${tx - 10},${ty - 66}" stroke="#a8823a" stroke-width="1.6"/>` +
      `<path d="${star(tx + 8, ty - 70, 3.6, 1.8)}" fill="#e8c46a" stroke="${INK}" stroke-width="1"/><path d="${star(tx + 16, ty - 64, 3.6, 1.8)}" fill="#e8c46a" stroke="${INK}" stroke-width="1"/><path d="M${tx + 8},${ty - 70} L${tx + 16},${ty - 64}" stroke="#a8823a" stroke-width="1.6"/></g>`;
    s += `<g data-say="orrery">${orrery(dx + 84, dt, !api.reduced)}</g>`;

    // refined: moonlight through the glass, falling to the floor (from under the rail band: never a pale box in the open sky); a stack of books and a mug left by the rug; a fern
    s += lightShaft({ x: 170, y: FOOT + 12, w: 120, h: 2 }, { x: 96, y: 504, w: 124, h: 62, skew: 30 }, api.reduced);
    // the mug left on the desk, by the star book
    s += shadowE(219, 430, 9, 2) + `<path d="M212,430 V415 H226 V430Z" fill="#efe4cc" ${S(1.5)}/><path d="M212,420 H226" stroke="#4f6688" stroke-width="2.2"/><path d="M226,418 C232,418 232,426 226,426" fill="none" ${S(1.5)}/>`;
    // the rug lies back by the desk, so the Stargazing pin (its approved place) never sits on the rug's medallion
    s += `<g data-slot="rug" data-hop="rug">${rug(rg.id, 190, 510)}</g>`;
    const cx = 82, cy = 552, cuy = ch.uph ? 70 : ch.id === "rocker" ? 74 : 62;   // the cushions sit on the seat
    s += shadowE(cx, cy + 1, 62, 4.6, .2) + shadowE(286, 575, 7, 2.2, .22) + shadowE(367, 575, 7, 2.2, .22) + shadowE(331, 581, 7, 2.2, .22);
    s += `<g data-slot="chair" data-hop="chair">${chair(ch, cx, cy)}</g>`;
    s += `<g data-slot="friend"><g data-hop="friend"><svg x="${cx - 52}" y="${cy - 156}" width="104" height="120" viewBox="-34 -50 268 306" overflow="visible">${api.plush(fr.id).replace(/^<svg[^>]*>|<\/svg>$/g, "")}</svg></g></g>`;
    s += `<g data-slot="chair">${sunCushion(cx - 43, cy - cuy)}<g class="${R0}ob-sway">${moonCushion(cx + 52, cy - cuy)}</g></g>`;
    // a fern in the front corner, in front of the chair (never under its legs)
    s += fernR(28, 606, 1.15);   // (picky run2: at 12, 616 the rounded corner cut the pot)
    s += `<g data-slot="scope" data-hop="scope" data-say="scope">${telescope(sc, 326, 574, .86)}</g>`;
    return s;
  }

  // ---------- the activity: Stargazing (room.html?b=observatory2&act=gaze) ----------
  // Look through the telescope (the room's pick, its brass rim) at the room's night sky and starlight. Tonight's
  // constellation is there as faint stars: tap the star in the ring, then the next, and a thread of starlight joins
  // them. Every thread drawn, the whole figure shows itself: the old star-atlas drawing fades in, each star rings a
  // music-box note, its name comes up on a ribbon and the stargazer from the room says so. Now and then a shooting star
  // crosses: tap it for a wish. No counters, nothing to get wrong: a tap on another star only makes it twinkle.
  // Reduced motion: no shooting stars, no movement; the threads and the figure appear at once.
  const GAZE_ICON = `<svg viewBox="0 0 24 24"><path d="M5,17 L16,7 L19,10 L8,20Z" fill="#d4a843" ${S(1.7)}/><path d="M16,7 L18,5 L21,8 L19,10" fill="#a8823a" ${S(1.7)}/><path d="M6,3.5 L7.1,6.4 L10,7.5 L7.1,8.6 L6,11.5 L4.9,8.6 L2,7.5 L4.9,6.4Z" fill="#ffe08a" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/></svg>`;
  const GAZE_SAY = {
    lion: ["It's the Lion! Look at his tail.", "The Lion, in the stars! Roar (softly)."], teapot: ["Rosie's Teapot! Time for star tea.", "A teapot in the sky. Who's pouring?"],
    whale: ["The Whale, spouting stardust!", "A whale swimming through the night!"], rabbit: ["The Moon Rabbit, right by the moon.", "Hop hop, Moon Rabbit!"],
    boot: ["The Cowboy Boot! Yeehaw!", "A boot made of stars. Giddy up!"],
  };
  function gaze(host) {
    const el = host.el, red = host.reduced, snd = host.sound;
    const dm = host.pick("dome"), st = host.pick("stars"), sc = host.pick("scope"), fr = host.pick("friend");
    let fi = Math.max(0, FIGS.findIndex((x) => x.id === host.pick("figure").id));
    const VW = 390, VH = 470, RAD = 166, K = 1.3, NS = "http://www.w3.org/2000/svg";
    const timers = [], later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); return t; };
    el.innerHTML = `<style>
      .sg-stage{flex:1 1 auto;min-height:0;display:flex;align-items:center;justify-content:center}
      .sg-stage svg{display:block;touch-action:manipulation;cursor:pointer;border:3px solid #7a4e32;border-radius:22px;background:${dm.rib}}
      .sg-hint{text-align:center;font-weight:900;font-size:15px;color:#7a4e32;margin:0;min-height:19px}
      .sg-row{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;min-height:50px}
      .sg-btn{height:46px;padding:0 18px;border-radius:23px;background:#fffdf8;border:2.5px solid #7a4e32;box-shadow:0 3px 0 #7a4e32;font:inherit;font-size:15px;font-weight:900;color:#7a4e32;cursor:pointer}
      .sg-btn.main{background:#ffe08a}.sg-btn:active{transform:translateY(3px);box-shadow:none}
      .sg-on .sg-tw{animation:sg-tw 3.4s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 50%}
      .sg-on .sg-next{animation:sg-next 1.6s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 50%}
      .sg-on .sg-pop{animation:sg-pop .5s ease-out;transform-box:fill-box;transform-origin:50% 50%}
      .sg-on .sg-wink{animation:sg-wink .45s ease-out;transform-box:fill-box;transform-origin:50% 50%}
      .sg-on .sg-fade{transition:opacity 1.8s ease-in-out}
      .sg-on .sg-rib{transition:transform .6s cubic-bezier(.3,1.5,.6,1),opacity .4s}
      .sg-on .sg-spark{animation:sg-spark 1.1s ease-out both;transform-box:fill-box;transform-origin:50% 50%}
      .sg-on .sg-shoot{animation:sg-shoot 1.9s ease-in both}
      .sg-on .sg-shine{animation:sg-shine 1.2s ease-in-out}
      @keyframes sg-tw{0%,100%{transform:scale(1)}50%{transform:scale(.72)}}
      @keyframes sg-next{0%,100%{transform:scale(1) rotate(0)}50%{transform:scale(1.22) rotate(22deg)}}
      @keyframes sg-pop{0%{transform:scale(1)}40%{transform:scale(1.7)}100%{transform:scale(1)}}
      @keyframes sg-wink{0%,100%{transform:scale(1)}50%{transform:scale(1.35)}}
      @keyframes sg-spark{0%{transform:scale(.2);opacity:0}25%{opacity:1}100%{transform:scale(1.1) translate(var(--dx),var(--dy));opacity:0}}
      @keyframes sg-shoot{0%{transform:translate(0,0);opacity:0}12%{opacity:1}80%{opacity:1}100%{transform:translate(var(--sx),var(--sy));opacity:0}}
      @keyframes sg-shine{0%,100%{stroke-width:2px}50%{stroke-width:3.6px}}
    </style><div class="sg-stage" id="sg-stage"></div><p class="sg-hint" id="sg-hint"></p><div class="sg-row" id="sg-row"></div>`;
    const stage = el.querySelector("#sg-stage"), hint = el.querySelector("#sg-hint"), row = el.querySelector("#sg-row");
    if (!red) el.classList.add("sg-on");
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", `0 0 ${VW} ${VH}`); svg.setAttribute("role", "img"); svg.setAttribute("aria-label", "The night sky through the telescope");
    stage.appendChild(svg);
    const clip = host.api.uid("sg"), RR = RAD + 13;
    // a four-point sparkle (the room's far stars)
    const spark = (x, y, r, fill, extra = "") => `<path d="M${f1(x)},${f1(y - r)} Q${f1(x)},${f1(y)} ${f1(x + r)},${f1(y)} Q${f1(x)},${f1(y)} ${f1(x)},${f1(y + r)} Q${f1(x)},${f1(y)} ${f1(x - r)},${f1(y)} Q${f1(x)},${f1(y)} ${f1(x)},${f1(y - r)}Z" fill="${fill}" ${extra}/>`;
    // the eyepiece: a round view of the sky in the telescope's rim, the dark of the tube around it. It is drawn round
    // (0, 0) and moved to the middle of whatever height the screen gives the picture.
    let far = "";
    for (let k = 0; k < 46; k++) { const a = hash(k, 5) * Math.PI * 2, d = Math.sqrt(hash(k, 6)) * (RAD - 8), r = 1.6 + hash(k, 7) * 1.8;
      far += spark(Math.cos(a) * d, Math.sin(a) * d, r, k % 4 ? "#f5ecd6" : dm.far, `opacity="${(.25 + hash(k, 8) * .35).toFixed(2)}"`); }
    const bolts = Array.from({ length: 8 }, (_, i) => { const a = i / 8 * Math.PI * 2 + .2; return `<circle cx="${f1(Math.cos(a) * RR)}" cy="${f1(Math.sin(a) * RR)}" r="2.6" fill="${sc.b}" stroke="${INK}" stroke-width="1.2"/>`; }).join("");
    svg.innerHTML = `<defs><clipPath id="${clip}"><circle r="${RAD}"/></clipPath></defs>` +
      `<rect x="0" y="-400" width="${VW}" height="${VH + 400}" fill="${dm.rib}"/><rect x="0" y="-400" width="${VW}" height="${VH + 400}" fill="#3a2a1a" opacity=".45"/>` +
      `<g id="sg-view"><g clip-path="url(#${clip})"><rect x="${-RAD}" y="${-RAD}" width="${RAD * 2}" height="${RAD * 2}" fill="${dm.sky}"/>` +
      // the Milky Way, two flat faint bands; far sparkles; the moon at the edge of the view
      `<path d="M${-RAD - 10},${RAD * .55} C${-RAD * .4},${RAD * .1} ${RAD * .2},${-RAD * .4} ${RAD + 10},${-RAD * .7} L${RAD + 10},${-RAD * .38} C${RAD * .3},${-RAD * .12} ${-RAD * .3},${RAD * .4} ${-RAD - 10},${RAD * .9}Z" fill="#f5ecd6" opacity=".06"/>` +
      `<path d="M${-RAD},${RAD * .72} C${-RAD * .4},${RAD * .3} ${RAD * .3},${-RAD * .2} ${RAD},${-RAD * .5} L${RAD},${-RAD * .44} C${RAD * .3},${-RAD * .12} ${-RAD * .4},${RAD * .38} ${-RAD},${RAD * .8}Z" fill="#f5ecd6" opacity=".07"/>` +
      far + `<g transform="translate(${f1(RAD * .48)} ${f1(-RAD * .9)}) scale(.62)"><path d="M42.69 6.99A27.2 27.2 0 1 0 54.97 46.57A20.8 20.8 0 0 1 42.69 6.99Z" fill="#f5e6b8" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/></g>` +
      `<g id="sg-art"></g><g id="sg-lines"></g><g id="sg-stars"></g><g id="sg-fx"></g></g>` +
      // the rim of the eyepiece in the telescope's colours: a lit edge, a shade edge, little bolts
      `<circle r="${RR}" fill="none" stroke="${INK}" stroke-width="30"/><circle r="${RR}" fill="none" stroke="${sc.a}" stroke-width="25"/>` +
      `<path d="M${f1(-RR * .7)},${f1(-RR * .7)} A${RR},${RR} 0 0 1 ${f1(RR * .7)},${f1(-RR * .7)}" fill="none" stroke="#f5e6b8" stroke-width="4" opacity=".5" stroke-linecap="round"/>` +
      `<path d="M${f1(RR * .7)},${f1(RR * .7)} A${RR},${RR} 0 0 1 ${f1(-RR * .7)},${f1(RR * .7)}" fill="none" stroke="${sc.b}" stroke-width="9" stroke-linecap="round"/>` +
      `<circle r="${RAD}" fill="none" ${S(2)}/><circle r="${RAD + 26}" fill="none" ${S(2)}/>${bolts}<g id="sg-ribbon"></g></g><g id="sg-friend"></g>`;
    const view = svg.querySelector("#sg-view"), artG = svg.querySelector("#sg-art"), linesG = svg.querySelector("#sg-lines"), starsG = svg.querySelector("#sg-stars"),
      fx = svg.querySelector("#sg-fx"), ribG = svg.querySelector("#sg-ribbon"), friendG = svg.querySelector("#sg-friend");
    // the stargazer from the room, peeking up from the bottom corner
    friendG.innerHTML = `<svg x="-8" y="${VH - 100}" width="92" height="106" viewBox="-34 -50 268 306" overflow="visible">${host.api.plush(fr.id).replace(/^<svg[^>]*>|<\/svg>$/g, "")}</svg>`;
    host.fit(stage, svg, { w: VW, h: VH, maxH: 600, onFit: (H) => view.setAttribute("transform", `translate(${VW / 2} ${f1(VH - H / 2)})`) });

    let f, steps, at, lit, busy = false, shown = false, skip = null;
    // the order to trace: a walk along the threads from the first star, every thread once
    function order(fg) {
      const left = fg.ln.map((e) => e.slice()), out = [], seen = new Set([0]);
      const walk = (a) => { for (let i = 0; i < left.length; i++) { const [p, q] = left[i]; if (p !== a && q !== a) continue; left.splice(i, 1); i = -1; const b = p === a ? q : p; out.push([a, b]); if (!seen.has(b)) { seen.add(b); walk(b); } } };
      walk(0);
      left.forEach((e) => out.push(e));
      return out;
    }
    const P = (i) => [f.st[i][0] * K, f.st[i][1] * K];
    const sizeOf = (i) => (i === 0 ? 2 : hash(i, f.st.length) > .62 ? 2 : hash(i + 9, f.st.length) > .45 ? 1 : 0);
    function starShape(i, on) {
      const [x, y] = P(i), r = [4.6, 6.2, 8][sizeOf(i)] * (on ? 1.15 : 1), R2 = r * 2.4, w2 = r * .16;
      const ray = on ? `<path d="M${f1(x)},${f1(y - R2)} L${f1(x + w2)},${f1(y - w2)} L${f1(x + R2)},${f1(y)} L${f1(x + w2)},${f1(y + w2)} L${f1(x)},${f1(y + R2)} L${f1(x - w2)},${f1(y + w2)} L${f1(x - R2)},${f1(y)} L${f1(x - w2)},${f1(y - w2)}Z" fill="${st.star}" opacity=".35"/>` : "";
      return ray + `<path d="${star(x, y, r, r * .46)}" fill="${on ? st.star : dm.far}" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round" opacity="${on ? 1 : .85}"/>`;
    }
    function drawStars() {
      starsG.innerHTML = f.st.map((_, i) => { const [x, y] = P(i);
        return `<g data-st="${i}"><circle cx="${f1(x)}" cy="${f1(y)}" r="24" fill="#000" opacity="0"/><g class="sg-tw" style="animation-delay:${(-i * .61).toFixed(2)}s"><g data-shape="${i}">${starShape(i, lit.has(i))}</g></g></g>`; }).join("");
      const nx = steps[at];
      if (nx && !shown) {   // the star to tap next: a dashed ring of starlight round it
        const [x, y] = P(nx[1]);
        starsG.insertAdjacentHTML("beforeend", `<g class="sg-next" pointer-events="none"><circle cx="${f1(x)}" cy="${f1(y)}" r="17" fill="none" stroke="${st.line}" stroke-width="2.4" stroke-dasharray="5 5" stroke-linecap="round"/></g>`);
      }
    }
    const setHint = () => { hint.textContent = shown ? `You found ${f.name}!` : at === 0 ? "Tap the star in the ring to begin." : "Now the next star in the ring."; };
    // a music-box note: a bright sine with a quieter octave above, a long gentle fall
    const NOTES = [1047, 1175, 1319, 1568, 1760, 2093, 2349, 2637];
    const chime = (n, when = 0, vol = .24) => { const fq = NOTES[((n % NOTES.length) + NOTES.length) % NOTES.length]; snd.tone(fq, when, .9, { type: "sine", vol }); snd.tone(fq * 2, when, .5, { type: "sine", vol: vol * .3 }); };
    function load(i, first) {
      timers.splice(0).forEach(clearTimeout); skip = null;
      fi = (i + FIGS.length) % FIGS.length; f = FIGS[fi]; steps = order(f); at = 0; shown = false; busy = false;
      lit = new Set([steps[0][0]]);
      artG.innerHTML = ""; linesG.innerHTML = ""; fx.innerHTML = ""; ribG.innerHTML = ""; row.innerHTML = "";
      drawStars(); setHint();
      if (!first) snd.notes([[1047, 0, .6], [1319, .5, .6], [1568, 1, 1]], 220, { type: "sine", vol: .2 });
      if (!red) later(shooting, 4000);
    }
    function thread(a, b) {
      const [x1, y1] = P(a), [x2, y2] = P(b), len = Math.hypot(x2 - x1, y2 - y1), p = document.createElementNS(NS, "path");
      p.setAttribute("d", `M${f1(x1)},${f1(y1)} L${f1(x2)},${f1(y2)}`); p.setAttribute("stroke", st.line); p.setAttribute("stroke-width", "2");
      p.setAttribute("stroke-linecap", "round"); p.setAttribute("opacity", ".9");
      if (!red) { p.setAttribute("stroke-dasharray", f1(len)); p.setAttribute("stroke-dashoffset", f1(len)); p.style.transition = "stroke-dashoffset .45s ease-out"; }
      linesG.appendChild(p);
      if (!red) requestAnimationFrame(() => requestAnimationFrame(() => p.setAttribute("stroke-dashoffset", "0")));
    }
    function burst(x, y, n = 5, col = st.star) {
      if (red) return;
      for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2 + hash(k, x) * .6, d = 22 + hash(k, y) * 14, g = document.createElementNS(NS, "g");
        g.setAttribute("class", "sg-spark"); g.style.setProperty("--dx", f1(Math.cos(a) * d) + "px"); g.style.setProperty("--dy", f1(Math.sin(a) * d) + "px");
        g.innerHTML = spark(x, y, 4 + hash(k, 3) * 2, col, `stroke="${INK}" stroke-width=".9"`); fx.appendChild(g); later(() => g.remove(), 1200); }
    }
    const replay = (node, cls) => { if (!node || red) return; node.classList.remove(cls); void node.getBBox(); node.classList.add(cls); };
    function tapStar(i) {
      if (shown || busy) return;
      const nx = steps[at];
      if (!nx || i !== nx[1]) {   // not the one in the ring: it only twinkles back
        replay(starsG.querySelector(`[data-shape="${i}"]`), "sg-wink");
        snd.tone(2637, 0, .25, { type: "sine", vol: .08 });
        return;
      }
      host.buzz("light"); thread(nx[0], nx[1]); chime(at); lit.add(i); at++;
      const [x, y] = P(i); burst(x, y, 4);
      drawStars(); replay(starsG.querySelector(`[data-shape="${i}"]`), "sg-pop"); setHint();
      if (at >= steps.length) { busy = true; later(reveal, red ? 250 : 700); }
    }
    // the reveal: the drawing fades in, the stars ring one by one, the threads shine, the name comes up on a ribbon
    function ribbon() {
      const w = Math.max(150, f.name.length * 11 + 44), y = -RAD - 6;   // over the top of the rim, clear of the stargazer's words
      ribG.innerHTML = `<g class="sg-rib" style="transform:translateY(${red ? 0 : -20}px);opacity:${red ? 1 : 0}">` +
        `<path d="M${-w / 2 - 18},${y + 2} L${-w / 2 + 4},${y - 2} L${-w / 2 + 4},${y + 24} L${-w / 2 - 18},${y + 28} L${-w / 2 - 9},${y + 15}Z M${w / 2 + 18},${y + 2} L${w / 2 - 4},${y - 2} L${w / 2 - 4},${y + 24} L${w / 2 + 18},${y + 28} L${w / 2 + 9},${y + 15}Z" fill="${sc.b}" ${S(1.8)}/>` +
        `<rect x="${-w / 2}" y="${y - 8}" width="${w}" height="32" rx="8" fill="#fffdf8" ${S(2)}/>` +
        `<text x="0" y="${y + 14}" text-anchor="middle" font-family="ui-rounded, 'SF Pro Rounded', Nunito, 'Varela Round', 'Segoe UI', system-ui, sans-serif" font-size="18" font-weight="900" fill="${INK}">${f.name}</text></g>`;
      const rb = ribG.firstChild;
      if (!red) requestAnimationFrame(() => requestAnimationFrame(() => { rb.style.transform = "translateY(0)"; rb.style.opacity = "1"; }));
    }
    function reveal() {
      shown = true; setHint();
      const sketch = ENGRAVE[f.id] || f.art.replace(/stroke-width="\d+(\.\d+)?"/g, `stroke-width="${(1.3 / K).toFixed(2)}"`);
      artG.innerHTML = `<g class="sg-fade" opacity="${red ? 1 : 0}"><g transform="scale(${K})" fill="${dm.far}" fill-opacity=".18" stroke="${st.line}" stroke-opacity=".75" stroke-width="${(1.5 / K).toFixed(2)}" stroke-linejoin="round" stroke-linecap="round">${sketch}</g></g>`;
      drawStars();
      const art = artG.firstChild;
      const end = () => {
        if (!skip) return; skip = null;
        timers.splice(0).forEach(clearTimeout);
        art.setAttribute("opacity", "1");
        if (!ribG.firstChild) ribbon(); else { ribG.firstChild.style.transform = "translateY(0)"; ribG.firstChild.style.opacity = "1"; }
        buttons(); busy = false;
        host.say(friendG, GAZE_SAY[f.id] || [`${f.name}, in the stars!`]);
        if (!red) later(shooting, 6000);
      };
      skip = end;
      if (red) { host.buzz("success"); chime(0); chime(2, .3); chime(4, .6); end(); return; }
      requestAnimationFrame(() => requestAnimationFrame(() => art.setAttribute("opacity", "1")));
      // each star, left to right, rings a note of a little tune; then the threads shine, the name, a shooting star
      const ord = f.st.map((_, i) => i).sort((a, b) => P(a)[0] - P(b)[0]);
      ord.forEach((i, n) => later(() => { replay(starsG.querySelector(`[data-shape="${i}"]`), "sg-pop"); chime(n, 0, .2); const [x, y] = P(i); burst(x, y, 3); }, 600 + n * 260));
      const t1 = 600 + ord.length * 260;
      later(() => linesG.querySelectorAll("path").forEach((p, k) => { p.style.animationDelay = (k * .06) + "s"; p.classList.add("sg-shine"); }), t1);
      later(ribbon, t1 + 300);
      later(() => { host.buzz("success"); snd.notes([[1568, 0, 1], [1319, 1, 1], [1568, 2, 1], [2093, 3, 3]], 200, { type: "sine", vol: .2 }); shooting(true); }, t1 + 600);
      later(() => { for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2 + .3, d = RAD * .66; burst(Math.cos(a) * d, Math.sin(a) * d * .82, 4, k % 2 ? st.star : "#f5ecd6"); } }, t1 + 1300);
      later(end, t1 + 3000);
    }
    function buttons() {
      const onDome = host.pick("figure").id === f.id;
      row.innerHTML = (onDome ? "" : `<button type="button" class="sg-btn" id="sg-hang">Hang it in the dome</button>`) + `<button type="button" class="sg-btn main" id="sg-next">Next constellation</button>`;
      const hang = row.querySelector("#sg-hang");
      if (hang) hang.addEventListener("click", () => { host.buzz("light"); host.setPick("figure", f.id); chime(4); chime(6, .15); hang.remove(); host.say(friendG, [`${f.name} is up in the dome now!`]); });
      row.querySelector("#sg-next").addEventListener("click", () => { host.buzz("light"); host.hush(); load(fi + 1); });
    }
    // a shooting star across the view now and then: tap it and make a wish
    function shooting(once) {
      if (red) return;
      const a = Math.random(), x0 = -RAD * .8 + a * RAD * .5, y0 = -RAD * .72 + a * 40, g = document.createElementNS(NS, "g");
      g.setAttribute("class", "sg-shoot"); g.style.setProperty("--sx", f1(RAD * 1.1) + "px"); g.style.setProperty("--sy", f1(RAD * .5) + "px");
      g.innerHTML = `<path d="M${f1(x0)},${f1(y0 - 1.5)} L${f1(x0 - 48)},${f1(y0 - 23)} L${f1(x0 - 46)},${f1(y0 - 26)} L${f1(x0 + 1)},${f1(y0 - 4)}Z" fill="#f5ecd6" opacity=".75"/>` +
        `<path d="${star(x0, y0, 6, 2.8)}" fill="#fff3d6" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/><circle cx="${f1(x0 - 8)}" cy="${f1(y0 - 3)}" r="28" fill="#000" opacity="0" data-wish="1"/>`;
      fx.appendChild(g);
      later(() => g.remove(), 1950);
      if (!once) later(shooting, 9000 + Math.random() * 6000);
    }
    function wish(e) {
      const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; const q = p.matrixTransform(view.getScreenCTM().inverse());
      const g = e.target.closest("g"); if (g) g.remove();
      host.buzz("medium");
      [2093, 2349, 2637, 3136].forEach((fq, k) => snd.tone(fq, k * .07, .6, { type: "sine", vol: .16 }));
      burst(q.x, q.y, 7, "#fff3d6");
      host.say(friendG, ["Make a wish!", "A shooting star! Did you wish?", "Wish granted (probably)!"]);
    }
    svg.addEventListener("click", (e) => {
      if (skip && busy) { skip(); return; }
      if (e.target.closest && e.target.closest("[data-wish]")) { wish(e); return; }
      const s = e.target.closest && e.target.closest("[data-st]");
      if (s) tapStar(+s.getAttribute("data-st"));
    });
    load(fi, true);
    return () => timers.forEach(clearTimeout);
  }

  // ---------- picker tiles (viewBox 0 0 80 80) ----------
  const domeTile = (o) => `<path d="M6,70 V40 C6,6 74,6 74,40 V70Z" fill="${o.sky}" ${S(1.6)}/><path d="M34,10 C20,20 16,44 18,70 M46,10 C60,20 64,44 62,70" fill="none" stroke="${C.wood}" stroke-width="3.4"/>` +
    `<path d="M6,70 V40 C6,6 74,6 74,40 V70Z" fill="none" ${S(1.6)}/><path d="M24,30 A9,9 0 1 0 34,44 A7,7 0 0 1 24,30Z" fill="#f5e6b8" ${S(1.4)}/><path d="M52,40 Q52,46 58,46 Q52,46 52,52 Q52,46 46,46 Q52,46 52,40Z" fill="${o.far}"/>`;
  // a little constellation in the picked starlight: big outlined stars joined by a thick thread, so Gold, Cream, Pink,
  // Mint and Sky read apart at tile size (it used to be the lion figure, tiny, with the colour only in dots)
  const starTile = (o) => `<rect x="6" y="6" width="68" height="68" rx="16" fill="#2f3d5c" ${S(1.6)}/>` +
    `<path d="M19,52 L33,30 L52,40 L60,20" fill="none" stroke="${o.line}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/>` +
    [[19, 52, 6.4], [33, 30, 8.6], [52, 40, 6.4], [60, 20, 5.4]].map(([x, y, r]) => `<path d="${star(x, y, r, r * .46)}" fill="${o.star}" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>`).join("") +
    [[24, 18], [62, 60], [42, 62]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6" fill="${o.star}"/>`).join("");
  const figTile = (o) => `<rect x="4" y="4" width="72" height="72" rx="16" fill="#2f3d5c" ${S(1.6)}/><g transform="translate(40 41) scale(.29)">${figure(o, STARS[0], DOMES[0], "", 3.4, false)}</g>`;
  const scopeTile = (o) => telescope(o, 50, 78, .36);
  const chairTile = (o) => g(42, 74, .44, chair(o, 0, 0));
  const rugTile = (o) => rug(o.id, 40, 42, true);   // seen from above
  const plushTile = (o, api) => `<svg x="-2" y="0" width="84" height="80" viewBox="-34 -50 268 306">${api.plush(o.id).replace(/^<svg[^>]*>|<\/svg>$/g, "")}</svg>`;

  // a little something extra: a few things say a line when tapped
  const TALK = {
    lion: "Find his tail: it curls up to a bright star.", teapot: "Rosie says it's always tea time up there.", whale: "The Whale is spouting a little stardust.",
    rabbit: "The Moon Rabbit sits by the moon, as always.", boot: "Tonight: the Cowboy Boot. Yeehaw!",
  };
  const clipTile = (api, inner) => { const id = api.uid("tc"); return `<defs><clipPath id="${id}"><rect x="6" y="6" width="68" height="68" rx="14"/></clipPath></defs><g clip-path="url(#${id})">${inner}</g><rect x="6" y="6" width="68" height="68" rx="14" fill="none" ${S(2.2)}/>`; };

  // the room's music (room-music.js plays it; Jaime 2026-12-27: "add some music to all of the special rooms"):
  // a music box, slow and twinkly, with a celesta answering (Jaime: "a gentle music box for the Star Dome").
  // D major, 3/4 at 66; A, its second ending, B and a sparse C (the music box's tines just ringing); about 2.5 minutes
  const MUSIC = {
    bpm: 66, meter: 3, level: 3.74, echo: [2.6, 0.34], accLo: 50, pattern: "box3",
    inst: { lead: "musicbox", alt: "celesta", acc: "musicbox", bass: "musicbox" }, mix: { acc: 0.5, bass: 0.55 },
    sections: {
      A: { chords: "D F#m G D Bm G Em7 A7",
        tune: "F#5:1 A5:1 D6:1 | C#6:2 A5:1 | B5:1 D6:0.5 B5:0.5 G5:1 | A5:3 | F#5:1 B5:1 D6:1 | D6:1.5 C#6:0.5 B5:1 | B5:1 G5:1 E5:1 | A5:2 r:1" },
      A2: { chords: "D F#m G D Bm G A7 D",
        tune: "F#5:1 A5:1 D6:1 | C#6:2 A5:1 | B5:1 D6:0.5 B5:0.5 G5:1 | A5:3 | F#5:1 B5:1 D6:1 | D6:1.5 C#6:0.5 B5:1 | G5:1 E5:1 C#5:1 | D5:3" },
      B: { chords: "G A F#m Bm G A Bm A7",
        tune: "D6:1 B5:1 G5:1 | C#6:1 A5:1 E5:1 | A5:1 C#6:0.5 A5:0.5 F#5:1 | B5:3 | G5:1 B5:1 D6:1 | E6:1.5 D6:0.5 C#6:1 | D6:1 B5:1 F#5:1 | A5:2 r:1" },
      C: { chords: "D G D A Bm G Em7 A7",
        tune: "r:3 | D6:3 | r:3 | C#6:3 | r:3 | B5:3 | r:1 G5:1 E5:1 | A5:3" },
    },
    form: [{ s: "A" }, { s: "A2" }, { s: "B" }, { s: "A2", lead: "alt" }, { s: "C", lead: "alt", bass: false }, { s: "B", lead: "alt" }, { s: "A2" }],
  };
  R.add({
    music: MUSIC,
    id: ROOM, title: "The Star Dome", sub: "in the Observatory", building: "observatory", view: [W, H], mark: MARK, needs: ["plush"],
    slots: [
      { id: "figure", label: "Tonight's Stars", options: FIGS, tile: figTile, pickTitle: "Tonight's constellation" },
      { id: "dome", label: "Night Sky", options: DOMES, tile: domeTile, pickTitle: "Pick the night sky" },
      { id: "stars", label: "Starlight", options: STARS, tile: starTile, pickTitle: "Pick your starlight" },
      { id: "scope", label: "Telescope", options: SCOPES, tile: scopeTile, pickTitle: "Pick a telescope" },
      { id: "chair", label: "Chair", options: CHAIRS, tile: chairTile, pickTitle: "Pick a cozy chair" },
      { id: "friend", label: "Stargazer", get options() { return R.plushOptions(FRIENDS); }, tile: plushTile, pickTitle: "Who's stargazing?" },
      { id: "rug", label: "Rug", options: RUGS, tile: rugTile, pickTitle: "Pick a rug" },
      { id: "wall", label: "Wall", options: WALLS, tile: (o, api) => clipTile(api, wallR(o, api.uid("wt"), 0, 0, 80, 80)), pickTitle: "Pick the wall" },
      { id: "floor", label: "Floor", options: FLOORS, tile: (o, api) => clipTile(api, `<g transform="translate(0 6) scale(.62)">${floorR(o, 0, 0, 130, 120)}</g>`), pickTitle: "Pick the floor" },
    ],
    groups: [
      { id: "sky", label: "The Sky", slots: ["figure", "dome", "stars", "scope"] },
      { id: "cozy", label: "Cozy", slots: ["chair", "friend", "rug"] },
      { id: "room", label: "The Room", slots: ["wall", "floor"] },
    ],
    talk: {
      figure: (api) => [TALK[api.pick("figure").id] || "Tonight's constellation."],
      scope: (api) => ["Have a look: " + api.pick("figure").name + ", right overhead.", "Steady... there it is!"],
      map: ["A map of tonight's sky, pinned up so you don't forget."],
      lamp: ["A little moon for indoors."], globe: ["Give it a shake: snow stars!"],
      book: ["The Star Chart from Castles in the Sky."], orrery: ["Round and round they go."],
    },
    activities: [{ id: "gaze", label: "Stargazing", title: "Stargazing", sub: "through the telescope", icon: GAZE_ICON, pin: { x: 37, y: 99 }, open: gaze }],
    draw,
  });
})();
