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
      `<path d="M-26,-4 l6,4 M-24,-12 l7,3 M-28,5 l5,4 M-30,-30 l7,1 M-70,6 l5,5 M-84,-30 l6,3 M12,34 l4,3 M22,34 l4,3 M32,34 l4,3 M42,34 l4,3 M60,-4 l5,3 M70,-2 l5,3" fill="none" opacity=".6"/>`; })() };
  function figure(f, st, dm, anim, k = 1, tw = true) {
    const sketch = ENGRAVE[f.id] || f.art.replace(/stroke-width="\d+(\.\d+)?"/g, `stroke-width="${(1.3 / k).toFixed(2)}"`);
    const art = `<g fill="${dm.far}" fill-opacity=".14" stroke="${dm.far}" stroke-opacity=".75" stroke-width="${(1.4 / k).toFixed(2)}" stroke-linejoin="round" stroke-linecap="round">${sketch}</g>`;
    const ln = f.ln.map(([a, b]) => `<path d="M${f.st[a][0]},${f.st[a][1]} L${f.st[b][0]},${f.st[b][1]}" stroke="${st.line}" stroke-width="${(1.3 / k).toFixed(2)}" stroke-linecap="round" opacity=".8"/>`).join("");
    const stars = f.st.map(([x, y], i) => {
      const size = i === 0 ? 2 : hash(i, f.st.length) > .62 ? 2 : hash(i + 9, f.st.length) > .45 ? 1 : 0, r = [3.6, 5, 7][size] / Math.sqrt(k), q = Math.sqrt(k);
      const halo = `<circle cx="${x}" cy="${y}" r="${f1(r * 1.8)}" fill="${st.star}" opacity=".16"/>`;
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
    s += `<ellipse cx="92" cy="112" rx="62" ry="30" transform="rotate(-24 92 112)" fill="#c98478" opacity=".09"/><ellipse cx="312" cy="196" rx="56" ry="26" transform="rotate(-18 312 196)" fill="#7fa3a0" opacity=".1"/>`;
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
    { id: "arm", name: "Armchair", a: "#c98478", b: "#ad6a5f" }, { id: "rocker", name: "Rocking Chair", a: "#c48e58", b: "#8a5a3a" },
    { id: "lounge", name: "Stargazing Lounger", a: "#a8879c", b: "#8a6a80" }, { id: "bean", name: "Beanbag", a: "#7d8f55", b: "#687a44" }, { id: "wing", name: "Wingback", a: "#4f6688", b: "#3e5374" },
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
    if (o.id === "bean") return `<path d="M${x - 62},${y} C${x - 70},${y - 60} ${x - 30},${y - 96} ${x + 6},${y - 92} C${x + 50},${y - 88} ${x + 72},${y - 50} ${x + 62},${y} C${x + 30},${y + 8} ${x - 30},${y + 8} ${x - 62},${y}Z" fill="${o.a}" ${S(1.7)}/>` +
      `<path d="M${x - 40},${y - 30} C${x - 20},${y - 40} ${x + 20},${y - 40} ${x + 44},${y - 28}" fill="none" stroke="${o.b}" stroke-width="3" stroke-linecap="round"/>`;
    if (o.id === "lounge") return `<path d="M${x - 58},${y} L${x - 52},${y - 22} M${x + 52},${y} L${x + 46},${y - 22}" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M${x - 58},${y} L${x - 52},${y - 22} M${x + 52},${y} L${x + 46},${y - 22}" stroke="#a8743f" stroke-width="3" stroke-linecap="round"/>` +
      `<path d="M${x - 62},${y - 64} L${x - 76},${y - 142} C${x - 80},${y - 160} ${x + 18},${y - 168} ${x + 22},${y - 150} L${x + 30},${y - 64}Z" fill="${o.a}" ${S(1.7)}/>` +
      `<rect x="${x - 68}" y="${y - 64}" width="132" height="44" rx="14" fill="${o.a}" ${S(1.7)}/><rect x="${x - 60}" y="${y - 62}" width="118" height="16" rx="8" fill="${o.b}" ${S(1.7)}/>` +
      `<path d="M${x - 72},${y - 140} C${x - 74},${y - 156} ${x + 16},${y - 162} ${x + 20},${y - 146} L${x + 21},${y - 132} C${x - 10},${y - 140} ${x - 46},${y - 136} ${x - 70},${y - 126}Z" fill="${o.b}" ${S(1.7)}/>`;
    if (o.id === "rocker") return `<path d="M${x - 70},${y - 6} Q${x},${y + 14} ${x + 70},${y - 6}" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M${x - 70},${y - 6} Q${x},${y + 14} ${x + 70},${y - 6}" fill="none" stroke="${o.a}" stroke-width="5" stroke-linecap="round"/>` +
      `<path d="M${x - 44},${y + 2} V${y - 46} M${x + 44},${y + 2} V${y - 46}" ${S(7)} stroke="${INK}"/><path d="M${x - 44},${y + 2} V${y - 46} M${x + 44},${y + 2} V${y - 46}" stroke="${o.a}" stroke-width="3.4"/>` +
      `<path d="M${x - 50},${y - 128} C${x - 50},${y - 146} ${x + 50},${y - 146} ${x + 50},${y - 128} V${y - 50} H${x - 50}Z" fill="${o.a}" ${S(1.6)}/>` +
      `<path d="M${x - 36},${y - 126} V${y - 56} M${x - 12},${y - 132} V${y - 56} M${x + 12},${y - 132} V${y - 56} M${x + 36},${y - 126} V${y - 56}" stroke="${o.b}" stroke-width="3"/>` +
      `<rect x="${x - 58}" y="${y - 58}" width="116" height="16" rx="6" fill="#efe4cc" ${S(1.8)}/>`;
    const wing = o.id === "wing";
    return `<rect x="${x - 54}" y="${y - 8}" width="10" height="12" rx="3" fill="#8a5a3a" ${S(1.6)}/><rect x="${x + 44}" y="${y - 8}" width="10" height="12" rx="3" fill="#8a5a3a" ${S(1.6)}/>` +
      `<path d="M${x - 48},${y - 48} V${wing ? y - 136 : y - 124} C${x - 48},${y - 150} ${x + 48},${y - 150} ${x + 48},${wing ? y - 136 : y - 124} V${y - 48}Z" fill="${o.a}" ${S(1.7)}/>` +
      (wing ? `<path d="M${x - 48},${y - 128} C${x - 74},${y - 128} ${x - 74},${y - 84} ${x - 60},${y - 60} M${x + 48},${y - 128} C${x + 74},${y - 128} ${x + 74},${y - 84} ${x + 60},${y - 60}" fill="${o.a}" ${S(1.6)}/>` : "") +
      `<rect x="${x - 56}" y="${y - 60}" width="112" height="52" rx="12" fill="${o.a}" ${S(1.7)}/><rect x="${x - 42}" y="${y - 62}" width="84" height="18" rx="8" fill="${o.b}" ${S(1.8)}/>` +
      `<path d="M${x - 70},${y - 8} V${y - 76} C${x - 70},${y - 90} ${x - 46},${y - 90} ${x - 46},${y - 76} V${y - 8}Z M${x + 46},${y - 8} V${y - 76} C${x + 46},${y - 90} ${x + 70},${y - 90} ${x + 70},${y - 76} V${y - 8}Z" fill="${o.a}" ${S(1.7)}/>`;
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
  function rug(id, x, y, flat) {
    if (id === "round") return flat ? braidRug(x, y, 32, 30, ROUNDC, 7) : braidRug(x, y + 2, 126, 30, ROUNDC);
    const o = RUGC[id] || RUGC.moon;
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
      `<circle cx="40" cy="${sy - 28}" r="4" fill="#e0cc94"/><circle cx="52" cy="${sy - 20}" r="3" fill="#e0cc94"/><circle cx="50" cy="${sy - 32}" r="2.6" fill="#e0cc94"/></g>`;
    s += `<g data-say="globe"><rect x="70" y="${sy - 8}" width="24" height="8" rx="2.5" fill="${C.woodDark}" ${S(1.6)}/><circle cx="82" cy="${sy - 20}" r="13" fill="#dff1fb" ${S(1.7)}/>` +
      `<path d="M71,${sy - 14} C76,${sy - 11} 88,${sy - 11} 93,${sy - 14} L92,${sy - 9} H72Z" fill="#f5ecd6"/><path d="${star(82, sy - 23, 6, 3)}" fill="#9fb7cc" ${S(1.4)}/></g>`;
    s += `<path d="M106,${sy} L104,${sy - 16} H128 L126,${sy}Z" fill="#c98a62" ${S(1.7)}/>` +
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

    // refined: moonlight through the glass, falling to the floor; a stack of books and a mug left by the rug; a fern
    s += lightShaft({ x: 170, y: 262, w: 120, h: 8 }, { x: 96, y: 504, w: 124, h: 62, skew: 30 }, api.reduced);
    // the mug left on the desk, by the star book
    s += shadowE(219, 430, 9, 2) + `<path d="M212,430 V415 H226 V430Z" fill="#efe4cc" ${S(1.5)}/><path d="M212,420 H226" stroke="#4f6688" stroke-width="2.2"/><path d="M226,418 C232,418 232,426 226,426" fill="none" ${S(1.5)}/>`;
    s += `<g data-slot="rug" data-hop="rug">${rug(rg.id, 190, 556)}</g>`;
    const cx = 82, cy = 552, armed = ch.id === "arm" || ch.id === "wing";
    s += shadowE(cx, cy + 1, 62, 4.6, .2) + shadowE(286, 575, 7, 2.2, .22) + shadowE(367, 575, 7, 2.2, .22) + shadowE(331, 581, 7, 2.2, .22);
    s += `<g data-slot="chair" data-hop="chair">${chair(ch, cx, cy)}</g>`;
    s += `<g data-slot="friend"><g data-hop="friend"><svg x="${cx - 52}" y="${cy - 156}" width="104" height="120" viewBox="-34 -50 268 306" overflow="visible">${api.plush(fr.id).replace(/^<svg[^>]*>|<\/svg>$/g, "")}</svg></g></g>`;
    s += `<g data-slot="chair">${armed ? sunCushion(cx - 43, cy - 70) : sunCushion(cx - 43, cy - 62)}<g class="${R0}ob-sway">${armed ? moonCushion(cx + 52, cy - 70) : moonCushion(cx + 52, cy - 62)}</g></g>`;
    // a fern in the front corner, in front of the chair (never under its legs)
    s += R.refined.fern({ x: 12, y: 616, k: 1.15 });
    s += `<g data-slot="scope" data-hop="scope" data-say="scope">${telescope(sc, 326, 574, .86)}</g>`;
    return s;
  }

  // ---------- picker tiles (viewBox 0 0 80 80) ----------
  const domeTile = (o) => `<path d="M6,70 V40 C6,6 74,6 74,40 V70Z" fill="${o.sky}" ${S(1.6)}/><path d="M34,10 C20,20 16,44 18,70 M46,10 C60,20 64,44 62,70" fill="none" stroke="${C.wood}" stroke-width="3.4"/>` +
    `<path d="M6,70 V40 C6,6 74,6 74,40 V70Z" fill="none" ${S(1.6)}/><path d="M24,30 A9,9 0 1 0 34,44 A7,7 0 0 1 24,30Z" fill="#f5e6b8" ${S(1.4)}/><path d="M52,40 Q52,46 58,46 Q52,46 52,52 Q52,46 46,46 Q52,46 52,40Z" fill="${o.far}"/>`;
  const starTile = (o) => `<rect x="6" y="6" width="68" height="68" rx="16" fill="#2f3d5c" ${S(1.6)}/><g transform="translate(40 42) scale(.27)">${figure(FIGS[0], o, DOMES[0], "", 3.6, false)}</g>`;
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

  R.add({
    id: ROOM, title: "The Star Dome", sub: "in the Observatory", building: "observatory", view: [W, H], mark: MARK, needs: ["plush"],
    slots: [
      { id: "figure", label: "Tonight's Stars", options: FIGS, tile: figTile, pickTitle: "Tonight's constellation" },
      { id: "dome", label: "Night Sky", options: DOMES, tile: domeTile, pickTitle: "Pick the night sky" },
      { id: "stars", label: "Starlight", options: STARS, tile: starTile, pickTitle: "Pick your starlight" },
      { id: "scope", label: "Telescope", options: SCOPES, tile: scopeTile, pickTitle: "Pick a telescope" },
      { id: "chair", label: "Chair", options: CHAIRS, tile: chairTile, pickTitle: "Pick a cozy chair" },
      { id: "friend", label: "Stargazer", options: FRIENDS, tile: plushTile, pickTitle: "Who's stargazing?" },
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
      book: ["The Star Chart from Little Constellations."], orrery: ["Round and round they go."],
    },
    draw,
  });
})();
