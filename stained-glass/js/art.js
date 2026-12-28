/* Stained Glass: every drawing, as SVG strings. Flat fills, the house brown outline (#7a4e32), no gradients or glow:
 * light is drawn as flat lighter bands and simple ray shapes. Board units: one glass cell is 50 units.
 * The sun is Noon & Moon's (same rays, face and eyes). */
window.ART = (function () {
  "use strict";
  const INK = "#7a4e32", CREAM = "#fffdf8", BRASS = "#e7bd55", BLUSH = "#ffb0c0";
  const f = (n) => (Math.round(n * 100) / 100).toString();
  const ST = (w = 2) => `stroke="${INK}" stroke-width="${w}" vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-linecap="round"`;
  const U = 50;
  // the six light colours: the glass, the light band (beam), the soft spill around it
  // Jewel glass (bold, saturated): ruby, amber, sapphire, amethyst, tangerine, emerald. glass = the pane and the
  // chip; beam = the bright band of light; core = its pale flat centre line; spill = the deep flat halo around it
  // (on the dark unlit glass that reads as light without any glow or blur).
  const COL = {
    1: { name: "red", glass: "#d81e3c", beam: "#ff4a68", core: "#ffd0d8", spill: "#7c1a34" },
    2: { name: "yellow", glass: "#ffb81c", beam: "#ffd43b", core: "#fff6c4", spill: "#7a5512" },
    4: { name: "blue", glass: "#1f62e0", beam: "#3f8fff", core: "#d2e4ff", spill: "#1c3a86" },
    5: { name: "purple", glass: "#8a2be2", beam: "#b462ff", core: "#eedcff", spill: "#4a2385" },
    3: { name: "orange", glass: "#ff6a13", beam: "#ff8c2e", core: "#ffe0c4", spill: "#7f3412" },
    6: { name: "green", glass: "#10a35a", beam: "#22d47c", core: "#cff8de", spill: "#145c3a" },
    7: { name: "brown", glass: "#8a5a2b", beam: "#b98048", core: "#ecd3b4", spill: "#4a3222" },
    0: { name: "clear", glass: "#eaf6ff", beam: "#ffffff", core: "#ffffff", spill: "#80734f" },
  };
  const MIX = { 5: [1, 4], 3: [1, 2], 6: [2, 4] };
  // the unlit glass while you play: deep slate panes, a hand-made mix of three, with dark lead between them
  const CLEAR = "#2c3448", LEAD = "#1f1a22";
  const DARKS = ["#2c3448", "#313b52", "#283047"];
  const clearAt = (x, y) => DARKS[(x * 7 + y * 13 + ((x * y) % 3)) % 3];

  // ---------- the colour symbols (for colour-blind players): heart, star, drop, moon, flower, leaf ----------
  function sym(c, x, y, s, fill, sw = 1.5) {
    const t = `transform="translate(${f(x)} ${f(y)}) scale(${f(s)})"`, o = ST(sw);
    if (c === 1) return `<path ${t} d="M0,5 C-8,-1 -6,-8 0,-3.5 C6,-8 8,-1 0,5Z" fill="${fill}" ${o}/>`;
    if (c === 2) { let d = ""; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 2.9 : 6.6; d += (i ? "L" : "M") + f(r * Math.cos(a)) + "," + f(r * Math.sin(a)); } return `<path ${t} d="${d}Z" fill="${fill}" ${o}/>`; }
    if (c === 4) return `<path ${t} d="M0,-6.6 C3,-2 5,0.5 5,2.6 A5,5 0 0 1 -5,2.6 C-5,0.5 -3,-2 0,-6.6Z" fill="${fill}" ${o}/>`;
    if (c === 5) return `<path ${t} d="M1.6,-6.2 A6.3,6.3 0 1 0 5.8,3.4 A4.9,4.9 0 1 1 1.6,-6.2Z" fill="${fill}" ${o}/>`;
    if (c === 3) { let g = ""; for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + k * 2 * Math.PI / 5; g += `<circle cx="${f(3.6 * Math.cos(a))}" cy="${f(3.6 * Math.sin(a))}" r="2.9" fill="${fill}" ${o}/>`; } return `<g ${t}>${g}<circle r="1.9" fill="${INK}"/></g>`; }
    if (c === 6) return `<g ${t}><path d="M-5.2,5.2 C-6,-3 0,-6.2 6.2,-6.2 C6.2,1 2,6 -5.2,5.2Z" fill="${fill}" ${o}/><path d="M-4,4 L2.6,-2.6" fill="none" ${o}/></g>`;
    return "";
  }

  // ---------- the sun (Noon & Moon's), in 40-unit art ----------
  const sunRays = (() => {
    let d = ""; const n = 8, R = 19, cx = 20, cy = 20;
    for (let k = 0; k < n; k++) {
      const a = -Math.PI / 2 + (k * 2 * Math.PI) / n, w = 0.34, t = 0.07;
      const P = (ang, rr) => f(cx + rr * Math.cos(ang)) + " " + f(cy + rr * Math.sin(ang));
      d += `M${P(a - w, 10)} L${P(a - t, R - 1.6)} Q${P(a, R + 0.6)} ${P(a + t, R - 1.6)} L${P(a + w, 10)}Z`;
    }
    return d;
  })();
  const eye = (cx, cy, r = 1.6) => { const s = r / 6.2; return `<ellipse cx="${f(cx)}" cy="${f(cy - s)}" rx="${f(5.33 * s)}" ry="${f(10.4 * s)}" fill="${INK}"/>`; };
  function sunFace(happy) {
    const cheeks = `<ellipse cx="13.4" cy="23" rx="2.3" ry="1.5" fill="${BLUSH}"/><ellipse cx="26.6" cy="23" rx="2.3" ry="1.5" fill="${BLUSH}"/>`;
    const face = happy
      ? `<path d="M14.6 19.8 Q16.3 17.6 18 19.8 M22 19.8 Q23.7 17.6 25.4 19.8" fill="none" ${ST(1.5)}/><path d="M17.2 22.6 Q20 26.6 22.8 22.6 Z" fill="${INK}" ${ST(1.5)}/>`
      : eye(16.3, 19.6) + eye(23.7, 19.6) + `<path d="M18 22.8 Q20 25 22 22.8" fill="none" ${ST(1.5)}/>`;
    return `<circle cx="20" cy="20" r="12" fill="#ffd45e" ${ST(2)}/>` + cheeks + face;
  }
  // a sun centred at (x, y), about 44 units across; the rays turn slowly (css .sun-rays)
  function sun(x, y, happy) {
    return `<g class="sun" transform="translate(${f(x - 22)} ${f(y - 22)}) scale(1.1)"><g class="sun-rays"><path d="${sunRays}" fill="#ffa94d" ${ST(2)}/></g>${sunFace(happy)}</g>`;
  }

  // ---------- pieces ----------
  // a mirror on its round brass-and-wood turntable. The angle is set by the caller (rotate on .mirror-arm).
  function mirror(x, y, angle, id) {
    // a mirror: a silver-blue glass slab with a flat white glint, a thin wooden back and a small brass foot
    return `<g class="mirror" data-m="${id}">` +
      `<g class="mirror-arm" style="transform-origin:${f(x)}px ${f(y)}px;transform:rotate(${angle}deg)">` +
      `<rect x="${f(x - 24)}" y="${f(y + 2.5)}" width="48" height="4" rx="2" fill="#b98a66" ${ST(1.5)}/>` +
      `<rect x="${f(x - 24)}" y="${f(y - 5.5)}" width="48" height="9" rx="2.5" fill="#d3e6f4" ${ST(2)}/>` +
      `<path d="M${f(x - 18)},${f(y - 2.6)} h11 M${f(x - 3)},${f(y - 2.6)} h4 M${f(x + 9)},${f(y - 2.6)} h7" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" vector-effect="non-scaling-stroke"/></g>` +
      `<path d="M${f(x - 5)},${f(y + 13)} h10 l-2,-5 h-6Z" fill="${BRASS}" ${ST(1.5)}/></g>`;
  }
  // a prism: a clear glass triangle with a red, a yellow and a blue facet
  function prism(x, y) {
    const R = 20;
    return `<g class="prism"><polygon points="${f(x)},${f(y - R)} ${f(x + R)},${f(y + R * 0.78)} ${f(x - R)},${f(y + R * 0.78)}" fill="${CREAM}" ${ST(2)}/>` +
      `<polygon points="${f(x)},${f(y - R)} ${f(x + 6.5)},${f(y - R + 11.5)} ${f(x - 6.5)},${f(y - R + 11.5)}" fill="${COL[1].beam}" ${ST(1.5)}/>` +
      `<polygon points="${f(x - R)},${f(y + R * 0.78)} ${f(x - R + 12)},${f(y + R * 0.78)} ${f(x - R + 6.6)},${f(y + R * 0.78 - 10.5)}" fill="${COL[4].beam}" ${ST(1.5)}/>` +
      `<polygon points="${f(x + R)},${f(y + R * 0.78)} ${f(x + R - 12)},${f(y + R * 0.78)} ${f(x + R - 6.6)},${f(y + R * 0.78 - 10.5)}" fill="${COL[2].beam}" ${ST(1.5)}/>` +
      `<path d="M${f(x - 4)},${f(y + 2)} l4,-7" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" vector-effect="non-scaling-stroke"/></g>`;
  }
  // a fixed coloured pane, filling its cell, with a flat sheen and its symbol
  function pane(x0, y0, c, noSym) {
    return `<rect x="${f(x0 + 1.5)}" y="${f(y0 + 1.5)}" width="${U - 3}" height="${U - 3}" rx="3" fill="${COL[c].glass}" stroke="${LEAD}" stroke-width="2.5" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>` +
      `<path d="M${f(x0 + 6)},${f(y0 + 6)} h15 l-15,15Z" fill="#ffffff" opacity="0.6"/>` +
      `<path d="M${f(x0 + 25)},${f(y0 + 6)} h5 l-24,24 v-5Z" fill="#ffffff" opacity="0.32"/>` +
      (noSym ? "" : paneSym(x0, y0, c));
  }
  // the pane's symbol, in its corner (drawn over the light so a beam never hides it)
  const paneSym = (x0, y0, c) => sym(c, x0 + U - 12, y0 + U - 12, 1.05, CREAM, 1.5);
  // a little hanging lantern: lit (its colour, with flat light rays) or waiting (cream, a tint and its symbol)
  function lantern(x, y, c, lit) {
    let s = "";
    if (lit) {
      for (let k = 0; k < 8; k++) {
        const a = k * Math.PI / 4 + Math.PI / 8, r0 = 16, r1 = 24;
        s += `<polygon points="${f(x + r0 * Math.cos(a - 0.24))},${f(y + r0 * Math.sin(a - 0.24))} ${f(x + r1 * Math.cos(a))},${f(y + r1 * Math.sin(a))} ${f(x + r0 * Math.cos(a + 0.24))},${f(y + r0 * Math.sin(a + 0.24))}" fill="${COL[c].beam}" ${ST(1.5)}/>`;
      }
      s = `<g class="rays">${s}</g>`;
    }
    // waiting: a dark glass lantern with a big roundel of the colour it wants; lit: the whole lantern in its colour
    const body = lit ? COL[c].beam : COL[c].spill;
    return `<g class="lantern${lit ? " lit" : ""}" style="transform-origin:${f(x)}px ${f(y - 21)}px">${s}` +
      `<path d="M${f(x)},${f(y - 22)} V${f(y - 16)}" fill="none" ${ST(2)}/>` +
      `<rect x="${f(x - 8)}" y="${f(y - 17)}" width="16" height="5" rx="2" fill="${BRASS}" ${ST(1.5)}/>` +
      `<rect x="${f(x - 12.5)}" y="${f(y - 12)}" width="25" height="25" rx="10" fill="${body}" ${ST(2)}/>` +
      (lit ? `<path d="M${f(x - 8)},${f(y - 4)} Q${f(x - 8)},${f(y - 8.5)} ${f(x - 3.5)},${f(y - 8.5)}" fill="none" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" vector-effect="non-scaling-stroke"/>`
        : `<circle cx="${f(x)}" cy="${f(y + 0.5)}" r="10.4" fill="${COL[c].glass}" ${ST(1.5)}/>`) +
      `<rect x="${f(x - 8)}" y="${f(y + 13)}" width="16" height="5" rx="2" fill="${BRASS}" ${ST(1.5)}/>` +
      sym(c, x, y + 0.5, 1.1, CREAM, 1.5) + `</g>`;
  }

  // ---------- light ----------
  // one beam piece: a soft flat spill and a bright flat band, square ends (light, not a tube). Clear sunlight is
  // white with a thin brown edge and little yellow ray ticks, so it reads as different from the yellow light.
  function beam(pts, col, ox, oy) {
    const P = pts.map(([x, y]) => `${f(ox + x * U)},${f(oy + y * U)}`).join(" ");
    if (col === 0) {
      let ticks = "";
      for (let i = 1; i < pts.length; i++) {
        const [ax, ay] = pts[i - 1], [bx, by] = pts[i], len = Math.hypot(bx - ax, by - ay) * U;
        const ux = (bx - ax) * U / len, uy = (by - ay) * U / len;
        for (let t = 14; t < len - 8; t += 16) {
          const px = ox + ax * U + ux * t, py = oy + ay * U + uy * t;
          ticks += `M${f(px - uy * 10)},${f(py + ux * 10)} l${f(ux * 4 - uy * 5)},${f(uy * 4 + ux * 5)} M${f(px + uy * 10)},${f(py - ux * 10)} l${f(ux * 4 + uy * 5)},${f(uy * 4 - ux * 5)}`;
        }
      }
      // sunlight: a warm pale spill, a white band, yellow ray ticks and a few flat sparkle motes. No outline.
      let motes = "";
      for (let i = 1; i < pts.length; i++) {
        const [ax, ay] = pts[i - 1], [bx, by] = pts[i], len = Math.hypot(bx - ax, by - ay) * U;
        for (let t = 30; t < len - 10; t += 46) {
          const k = t / len;
          const mx = ox + (ax + (bx - ax) * k) * U, my = oy + (ay + (by - ay) * k) * U;
          motes += `<path d="M${f(mx)},${f(my - 4)} L${f(mx + 1.3)},${f(my - 1.3)} L${f(mx + 4)},${f(my)} L${f(mx + 1.3)},${f(my + 1.3)} L${f(mx)},${f(my + 4)} L${f(mx - 1.3)},${f(my + 1.3)} L${f(mx - 4)},${f(my)} L${f(mx - 1.3)},${f(my - 1.3)}Z" fill="#ffd45e"/>`;
        }
      }
      return `<polyline points="${P}" fill="none" stroke="${COL[0].spill}" stroke-width="24" stroke-linejoin="round" stroke-linecap="butt"/>` +
        `<polyline points="${P}" fill="none" stroke="#fff3c9" stroke-width="15" stroke-linejoin="round" stroke-linecap="butt"/>` +
        `<polyline points="${P}" fill="none" stroke="#ffffff" stroke-width="8" stroke-linejoin="round" stroke-linecap="butt"/>` +
        `<path d="${ticks}" stroke="#ffd43b" stroke-width="2.8" stroke-linecap="round" fill="none"/>` + motes;
    }
    // coloured light: a deep halo, the bright saturated band and a pale centre line
    return `<polyline points="${P}" fill="none" stroke="${COL[col].spill}" stroke-width="24" stroke-linejoin="round" stroke-linecap="butt"/>` +
      `<polyline points="${P}" fill="none" stroke="${COL[col].beam}" stroke-width="14" stroke-linejoin="round" stroke-linecap="butt"/>` +
      `<polyline points="${P}" fill="none" stroke="${COL[col].core}" stroke-width="4" stroke-linejoin="round" stroke-linecap="butt"/>`;
  }

  // ---------- the window: frame, transom and its motif ----------
  // geometry for a w x h window (all in board units)
  function geometry(w, h) {
    const GX = 36, F = 12, TOP = 14, TRH = 58;
    const GY = TOP + F + TRH + 10;
    const W = w * U, H = h * U;
    return { GX, GY, F, TOP, TRH, W, H, vw: GX * 2 + W, vh: GY + H + F + 18, trY: TOP + F, trB: TOP + F + TRH };
  }
  // the motif in the transom: drawn pale while you play, in the window's own colours once it's lit
  function motif(id, x0, y0, wd, ht, tones, lit) {
    // while you play: the same glass, unlit (deep jewel tones); once the window is done: its own bright colours
    const a = lit ? tones[0] : "#93304e", b = lit ? tones[1] : "#a7782a", c = lit ? tones[2] : "#3c5ea6";
    const leaf = lit ? "#16a85a" : "#2f7a55", stem = lit ? "#0b6e3a" : "#3f6b62";
    const mid = y0 + ht * 0.55, n = Math.max(3, Math.round(wd / 60));
    let s = "";
    if (id === "vine" || id === "leaves") {
      s += `<path d="M${f(x0 + 4)},${f(mid)} ${[...Array(n)].map((_, i) => `Q${f(x0 + (i + 0.5) * wd / n)},${f(mid + (i % 2 ? 14 : -14))} ${f(x0 + (i + 1) * wd / n)},${f(mid)}`).join(" ")}" fill="none" stroke="${stem}" stroke-width="3" stroke-linecap="round" vector-effect="non-scaling-stroke"/>`;
      for (let i = 0; i < n * 2; i++) {
        const x = x0 + (i + 0.5) * wd / (n * 2), y = mid + (i % 2 ? 8 : -8), ang = i % 2 ? 35 : -35;
        s += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="6" ry="11" transform="rotate(${ang} ${f(x)} ${f(y)})" fill="${leaf}" ${ST(1.5)}/>`;
      }
      if (id === "vine") for (let i = 0; i < n; i++) s += flower(x0 + (i + 0.5) * wd / n, mid - (i % 2 ? -12 : 12) * 0.2, [a, b, c][i % 3]);
    } else if (id === "tulips") {
      for (let i = 0; i < n; i++) {
        const x = x0 + (i + 0.5) * wd / n, y = mid;
        s += `<path d="M${f(x)},${f(y0 + ht)} V${f(y - 4)}" stroke="${stem}" stroke-width="3" vector-effect="non-scaling-stroke"/>` +
          `<ellipse cx="${f(x - 7)}" cy="${f(y + 10)}" rx="4" ry="9" transform="rotate(-30 ${f(x - 7)} ${f(y + 10)})" fill="${leaf}" ${ST(1.5)}/>` +
          `<path d="M${f(x - 9)},${f(y - 14)} L${f(x - 4.5)},${f(y - 8)} L${f(x)},${f(y - 16)} L${f(x + 4.5)},${f(y - 8)} L${f(x + 9)},${f(y - 14)} L${f(x + 9)},${f(y - 4)} Q${f(x)},${f(y + 4)} ${f(x - 9)},${f(y - 4)}Z" fill="${[a, b, c][i % 3]}" ${ST(1.5)}/>`;
      }
    } else if (id === "waves") {
      for (let row = 0; row < 3; row++) {
        const y = y0 + ht * (0.28 + row * 0.3);
        s += `<path d="M${f(x0)},${f(y)} ${[...Array(n * 2)].map((_, i) => `q${f(wd / (n * 4))},${row % 2 ? 9 : -9} ${f(wd / (n * 2))},0`).join(" ")} V${f(y0 + ht)} H${f(x0)}Z" fill="${[a, b, c][row]}" ${ST(1.5)}/>`;
      }
    } else if (id === "diamonds") {
      const k = n * 2;
      for (let i = 0; i < k; i++) {
        const x = x0 + (i + 0.5) * wd / k, y = mid, r = Math.min(wd / k / 2 - 2, ht * 0.38);
        s += `<path d="M${f(x)},${f(y - r)} L${f(x + r * 0.8)},${f(y)} L${f(x)},${f(y + r)} L${f(x - r * 0.8)},${f(y)}Z" fill="${[a, b, c][i % 3]}" ${ST(1.5)}/>`;
      }
    } else if (id === "berries") {
      s += `<path d="M${f(x0 + 4)},${f(y0 + 14)} Q${f(x0 + wd / 2)},${f(y0 + 34)} ${f(x0 + wd - 4)},${f(y0 + 14)}" fill="none" stroke="${stem}" stroke-width="3" vector-effect="non-scaling-stroke"/>`;
      for (let i = 0; i < n; i++) {
        const x = x0 + (i + 0.5) * wd / n, y = y0 + 22 + 6 * Math.sin((i + 0.5) / n * Math.PI);
        s += `<ellipse cx="${f(x + 9)}" cy="${f(y - 4)}" rx="5" ry="9" transform="rotate(60 ${f(x + 9)} ${f(y - 4)})" fill="${leaf}" ${ST(1.5)}/>`;
        [[-5, 10], [5, 10], [0, 18]].forEach(([dx, dy], j) => { s += `<circle cx="${f(x + dx)}" cy="${f(y + dy)}" r="5.5" fill="${[a, b, c][(i + j) % 3]}" ${ST(1.5)}/>`; });
      }
    }
    return s;
  }
  function flower(x, y, fill) {
    let s = "";
    for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + k * 2 * Math.PI / 5; s += `<circle cx="${f(x + 6 * Math.cos(a))}" cy="${f(y + 6 * Math.sin(a))}" r="5" fill="${fill}" ${ST(1.5)}/>`; }
    return s + `<circle cx="${f(x)}" cy="${f(y)}" r="3.4" fill="#ffd43b" ${ST(1.5)}/>`;
  }
  let clipN = 0;
  // the frame, transom and sill for a w x h window. d = the window's design (null while playing: plain paint)
  function frame(w, h, d, lit) {
    if (LOOK && LOOKS[LOOK]) return lookFrame(LOOKS[LOOK], w, h, d, lit);
    const g = geometry(w, h), { GX, GY, F, TOP, W, H } = g;
    const paint = d ? d.frame : "#fffdf8";
    const x0 = GX - F, x1 = GX + W + F, yb = GY + H + F, cid = "sg-tr" + (++clipN);
    const tr = `M${GX},${g.trB} V${g.trY + 8} Q${GX + W / 2},${g.trY - 22} ${GX + W},${g.trY + 8} V${g.trB}Z`;
    return `<path d="M${x0},${yb} V${TOP + 10} Q${GX + W / 2},${TOP - 30} ${x1},${TOP + 10} V${yb}Z" fill="${paint}" ${ST(3)}/>` +
      `<clipPath id="${cid}"><path d="${tr}"/></clipPath>` +
      `<path class="transom" d="${tr}" fill="${lit && d ? "#ffe8a3" : "#2a3246"}" ${ST(2)}/>` +
      `<g clip-path="url(#${cid})">${motif(d ? d.motif : "vine", GX, g.trY, W, g.trB - g.trY, d ? d.tones : ["#eee", "#eee", "#eee"], !!(lit && d))}</g>` +
      `<path d="${tr}" fill="none" ${ST(2)}/>` +
      `<rect x="${x0}" y="${g.trB}" width="${x1 - x0}" height="10" fill="${paint}" ${ST(2)}/>` +
      `<rect x="${x0 - 10}" y="${yb}" width="${x1 - x0 + 20}" height="14" rx="5" fill="#f9dfb0" ${ST(2)}/>`;
  }

  // ---------- frame looks to try (2026-12-28, ?look=a|b|c; not the default) ----------
  // A: a dark carved walnut frame set into a walnut wall. B: a gilded casement in a mahogany wall.
  // C: a honey-oak frame set deep in an arched niche built into the panelling.
  let LOOK = null;
  const LOOKS = {
    a: { pad: 12, base: "#7f4f30", line: "#24140b", light: "#a6714a", groove: "#3a2214", sill: "#8a5735", lip: "#3a2214", tr: "#24140b",
      rule: "#d9a440", ros: { fill: "#e3ab3c", cut: "#9c6a18", eye: "#f8dc8a" } },
    b: { pad: 28, gilt: true, base: "#dca236", line: INK, light: "#f6d77f", groove: "#ad7a1e", sill: "#cf952c", lip: "#946414", tr: INK, seat: "#3d2414", rule: "#3a2418",
      ros: { fill: "#f8dc8a", cut: "#b98222", eye: "#e3ab3c" } },
    c: { pad: 32, base: "#a96f38", line: INK, light: "#d4a066", groove: "#74471f", sill: "#b27840", lip: "#74471f", tr: INK, niche: true,
      ros: { fill: "#e3ab3c", cut: "#9c6a18", eye: "#f8dc8a" } },
  };
  function setLook(l) { LOOK = LOOKS[l] ? l : null; }
  function lookPad() { return LOOK ? LOOKS[LOOK].pad : 0; }
  function lookPadBottom() { return LOOK ? (LOOKS[LOOK].gilt ? 26 : 8) : 0; }
  // an arch-topped shape grown by o units all round (o < 0 shrinks it)
  function archPath(g, o, yb) {
    const x0 = g.GX - g.F - o, x1 = g.GX + g.W + g.F + o, ye = g.TOP + 10 - o * 0.5, c = g.TOP - 30 - o * 1.5;
    return `M${f(x0)},${f(yb)} V${f(ye)} Q${f(g.GX + g.W / 2)},${f(c)} ${f(x1)},${f(ye)} V${f(yb)}Z`;
  }
  // a little carved rosette: eight cut petals round a raised eye
  function rosette(x, y, r, R, line) {
    let p = `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${R.fill}" stroke="${line}" stroke-width="1.6" vector-effect="non-scaling-stroke"/>`;
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4;
      p += `<path d="M${f(x)},${f(y)} L${f(x + r * 0.82 * Math.cos(a - 0.24))},${f(y + r * 0.82 * Math.sin(a - 0.24))} L${f(x + r * 0.82 * Math.cos(a + 0.24))},${f(y + r * 0.82 * Math.sin(a + 0.24))}Z" fill="${R.cut}"/>`;
    }
    return p + `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * 0.34)}" fill="${R.eye}" stroke="${line}" stroke-width="1.2" vector-effect="non-scaling-stroke"/>`;
  }
  // B only: a pearl-bead moulding round the gilded arch, and a little gilt crest on top
  function giltExtras(L, g, x0, x1, yb, mid, S) {
    let s = "";
    const o = -4, ax0 = g.GX - g.F - o, ye = g.TOP + 10 - o * 0.5, c = g.TOP - 30 - o * 1.5, ax1 = g.GX + g.W + g.F + o;
    // beads along the arch (a quadratic) and down both sides, on the outer band of the frame
    const bead = (x, y) => `<circle cx="${f(x)}" cy="${f(y)}" r="2.6" fill="${L.light}" ${S(L.line, 1.1)}/>`;
    const n = Math.round((ax1 - ax0) / 19);
    for (let i = 1; i < n; i++) {
      const t = i / n, x = (1 - t) * (1 - t) * ax0 + 2 * t * (1 - t) * mid + t * t * ax1, y = (1 - t) * (1 - t) * ye + 2 * t * (1 - t) * c + t * t * ye;
      if (Math.abs(x - mid) > 14) s += bead(x, y + 0.5);
    }
    // the crest: a gilt shell-fan with a jewel, standing on the top of the arch
    const ty = g.TOP - 10 - 2;
    let fan = "";
    for (let k = -2; k <= 2; k++) {
      const a = (-90 + k * 26) * Math.PI / 180;
      fan += `<path d="M${f(mid)},${f(ty)} L${f(mid + 24 * Math.cos(a - 0.2))},${f(ty + 24 * Math.sin(a - 0.2))} Q${f(mid + 29 * Math.cos(a))},${f(ty + 29 * Math.sin(a))} ${f(mid + 24 * Math.cos(a + 0.2))},${f(ty + 24 * Math.sin(a + 0.2))}Z" fill="${k % 2 ? L.light : L.base}" ${S(L.line, 1.6)}/>`;
    }
    s += fan + `<circle cx="${f(mid)}" cy="${f(ty - 1)}" r="6.2" fill="#d81e3c" ${S(L.line, 1.6)}/>` +
      `<path d="M${f(mid - 2.4)},${f(ty - 3)} l2,-1.4" stroke="#ffd0d8" stroke-width="1.6" stroke-linecap="round" vector-effect="non-scaling-stroke"/>`;
    return s;
  }
  function lookFrame(L, w, h, d, lit) {
    const g = geometry(w, h), { GX, GY, F, W, H } = g;
    const x0 = GX - F, x1 = GX + W + F, yb = GY + H + F, cid = "sg-tr" + (++clipN), mid = GX + W / 2;
    const S = (c, wd) => `stroke="${c}" stroke-width="${wd}" vector-effect="non-scaling-stroke" stroke-linejoin="round"`;
    const tr = `M${GX},${g.trB} V${g.trY + 8} Q${mid},${g.trY - 22} ${GX + W},${g.trY + 8} V${g.trB}Z`;
    let s = "";
    if (L.niche) {
      // the niche: an oak moulding round a deep, dark reveal, with a carved keystone at the top
      const N = 25;
      s += `<path d="${archPath(g, N, yb + 8)}" fill="#b47c42" ${S(L.line, 2.5)}/>` +
        `<path d="${archPath(g, N - 3.5, yb + 8)}" fill="none" ${S("#dcae72", 1.6)}/>` +
        `<path d="${archPath(g, N - 8, yb + 8)}" fill="#6e4322" ${S(L.line, 2)}/>` +
        `<path d="${archPath(g, 7, yb + 8)}" fill="#5a3419"/>`;
      const top = g.TOP - 10 - N;   // the niche arch's peak (archPath's peak is TOP - 10 - o)
      s += `<path d="M${f(mid - 12)},${f(top - 8)} h24 l-4,${f(21)} h-16Z" fill="#b27840" ${S(L.line, 2)}/>` + rosette(mid, top + 2.5, 6.5, L.ros, L.line);
    } else if (L.seat) {
      // a dark wooden reveal the gilded casement sits in
      s += `<path d="${archPath(g, 9, yb)}" fill="${L.seat}" ${S(L.line, 2)}/>`;
    } else {
      // walnut: a deep groove round the frame, so it is carved into the wall rather than stuck on it
      s += `<path d="${archPath(g, 8, yb)}" fill="${L.groove}" ${S(L.line, 2)}/>` +
        `<path d="${archPath(g, 6, yb)}" fill="none" ${S(L.light, 1.4)}/>`;
    }
    // the frame itself, with a raised bead and a cut groove running round it
    s += `<path d="${archPath(g, 0, yb)}" fill="${L.base}" ${S(L.line, 2.5)}/>` +
      `<path d="${archPath(g, -3.5, yb - 3.5)}" fill="none" ${S(L.light, 2)}/>` +
      `<path d="${archPath(g, -7, yb - 7)}" fill="none" ${S(L.groove, 1.6)}/>`;
    // a fine rule where the frame meets the glass (A: brass, B: dark lead), so the glass edge stays crisp
    if (L.rule) s += `<rect x="${GX - 2.5}" y="${GY - 2.5}" width="${W + 5}" height="${H + 5}" fill="none" ${S(L.rule, 2.6)}/>` +
      `<path d="${tr}" fill="none" transform="translate(0 0)" ${S(L.rule, 4.5)}/>`;
    s += `<clipPath id="${cid}"><path d="${tr}"/></clipPath>` +
      `<path class="transom" d="${tr}" fill="${lit && d ? "#ffe8a3" : "#2a3246"}" ${S(L.tr, 2)}/>` +
      `<g clip-path="url(#${cid})">${motif(d ? d.motif : "vine", GX, g.trY, W, g.trB - g.trY, d ? d.tones : ["#eee", "#eee", "#eee"], !!(lit && d))}</g>` +
      `<path d="${tr}" fill="none" ${S(L.tr, 2)}/>`;
    // the transom bar, with a rosette at each end; a keystone rosette at the top of the arch
    s += `<rect x="${x0}" y="${g.trB}" width="${x1 - x0}" height="10" fill="${L.base}" ${S(L.line, 2)}/>` +
      `<path d="M${x0 + 12},${g.trB + 5} H${x1 - 12}" ${S(L.groove, 1.4)}/>` +
      rosette(x0 + 6, g.trB + 5, 7.5, L.ros, L.line) + rosette(x1 - 6, g.trB + 5, 7.5, L.ros, L.line);
    if (!L.niche && !L.gilt) s += rosette(mid, 0.5 * (g.TOP + 10) + 0.5 * (g.TOP - 30) + 4, 7, L.ros, L.line);
    s += rosette(x0 + 6, yb - 6, 6, L.ros, L.line) + rosette(x1 - 6, yb - 6, 6, L.ros, L.line);
    if (L.gilt) s += giltExtras(L, g, x0, x1, yb, mid, S);
    // the sill: a moulded ledge with a darker lip under it
    const sx = L.niche ? 27 : 12;
    s += `<rect x="${x0 - sx}" y="${yb}" width="${x1 - x0 + sx * 2}" height="16" rx="4" fill="${L.sill}" ${S(L.line, 2)}/>` +
      `<path d="M${x0 - sx + 6},${yb + 5} H${x1 + sx - 6}" ${S(L.light, 1.6)}/>` +
      `<rect x="${x0 - sx + 8}" y="${yb + 16}" width="${x1 - x0 + sx * 2 - 16}" height="5" fill="${L.lip}" ${S(L.line, 1.5)}/>`;
    if (L.gilt) [x0 - 2, x1 + 2].forEach((cx) => {
      s += `<path d="M${f(cx - 11)},${f(yb + 16)} h22 v4 q0,11 -11,15 q-11,-4 -11,-15Z" fill="${L.base}" ${S(L.line, 1.8)}/>` +
        `<path d="M${f(cx - 6)},${f(yb + 22)} q6,7 12,0" fill="none" ${S(L.groove, 1.4)}/>` +
        `<circle cx="${f(cx)}" cy="${f(yb + 26)}" r="2.6" fill="${L.light}" ${S(L.line, 1.2)}/>`;
    });
    return s;
  }

  // ---------- the shapes set into a finished window's glass ----------
  // kind 1 diamond, 2 circle, 3 corners, 4 flower, 5 leaf; (x0, y0) the cell's corner, u its size
  function glyph(kind, x0, y0, u, fill, sw) {
    const cx = x0 + u / 2, cy = y0 + u / 2, o = `stroke="${LEAD}" stroke-width="${sw}" stroke-linejoin="round"`;
    if (kind === 1) { const r = u * 0.36; return `<path d="M${f(cx)},${f(cy - r)} L${f(cx + r)},${f(cy)} L${f(cx)},${f(cy + r)} L${f(cx - r)},${f(cy)}Z" fill="${fill}" ${o}/>`; }
    if (kind === 2) return `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(u * 0.27)}" fill="${fill}" ${o}/>`;
    if (kind === 3) { const r = u * 0.3, x1 = x0 + u, y1 = y0 + u;
      return `<path d="M${f(x0)},${f(y0 + r)} A${f(r)},${f(r)} 0 0 0 ${f(x0 + r)},${f(y0)} L${f(x0)},${f(y0)}Z M${f(x1 - r)},${f(y0)} A${f(r)},${f(r)} 0 0 0 ${f(x1)},${f(y0 + r)} L${f(x1)},${f(y0)}Z M${f(x1)},${f(y1 - r)} A${f(r)},${f(r)} 0 0 0 ${f(x1 - r)},${f(y1)} L${f(x1)},${f(y1)}Z M${f(x0 + r)},${f(y1)} A${f(r)},${f(r)} 0 0 0 ${f(x0)},${f(y1 - r)} L${f(x0)},${f(y1)}Z" fill="${fill}" ${o}/>`; }
    if (kind === 4) { const r = u * 0.17; let s = "";
      [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach(([dx, dy]) => { s += `<circle cx="${f(cx + dx * r)}" cy="${f(cy + dy * r)}" r="${f(r)}" fill="${fill}" ${o}/>`; });
      return s + `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r * 0.6)}" fill="#fffdf8" ${o}/>`; }
    if (kind === 5) { const r = u * 0.34; return `<path d="M${f(cx - r)},${f(cy + r)} C${f(cx - r)},${f(cy - r * 0.4)} ${f(cx - r * 0.2)},${f(cy - r)} ${f(cx + r)},${f(cy - r)} C${f(cx + r)},${f(cy + r * 0.2)} ${f(cx + r * 0.4)},${f(cy + r)} ${f(cx - r)},${f(cy + r)}Z" fill="${fill}" ${o}/>`; }
    return "";
  }
  // a glass shape's colour: a stored colour (a lantern's jewel), cream, or one of the window's tones
  const glyphFill = (d, ci) => {
    const g = d.gcol ? d.gcol[ci] : 0;
    if (typeof g === "string") return g;
    if (g === 3) return "#fffdf8";
    const t = d.tones[g % 3];
    return t === d.colours[ci] ? "#fffdf8" : t;
  };
  // the lead between a finished window's pieces: heavy where two colours meet, none inside one colour, so
  // neighbouring cells of one colour read as one bigger piece of glass
  function leads(d, gx, gy, u, heavy, light) {
    const { w, h } = d; let s = "";
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const ci = y * w + x, c = d.colours[ci];
      if (x < w - 1 && d.colours[ci + 1] !== c) s += `M${f(gx + (x + 1) * u)},${f(gy + y * u)} v${f(u)} `;
      if (y < h - 1 && d.colours[ci + w] !== c) s += `M${f(gx + x * u)},${f(gy + (y + 1) * u)} h${f(u)} `;
    }
    return `<path d="${s}" fill="none" stroke="${LEAD}" stroke-width="${heavy}" stroke-linecap="round" ${light ? 'vector-effect="non-scaling-stroke"' : ""}/>`;
  }

  // ---------- a small picture of a finished window, for the win card and the gallery ----------
  function thumb(d, px) {
    const { w, h } = d, u = 10, gx = 6, gy = 20, W = w * u, H = h * u, vw = W + 12, vh = H + 30;
    let s = `<rect x="1.5" y="6" width="${vw - 3}" height="${vh - 7.5}" rx="3" fill="${d.frame}" stroke="${INK}" stroke-width="1.5"/>`;
    s += `<path d="M${gx},${gy - 3} V${gy - 9} Q${gx + W / 2},${gy - 17} ${gx + W},${gy - 9} V${gy - 3}Z" fill="#ffe8a3" stroke="${INK}" stroke-width="1"/>`;
    const n = Math.max(3, Math.round(w / 1.6));
    for (let i = 0; i < n; i++) s += `<circle cx="${f(gx + (i + 0.5) * W / n)}" cy="${gy - 8}" r="2.2" fill="${d.tones[i % 3]}" stroke="${INK}" stroke-width="0.7"/>`;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const ci = y * w + x;
      s += `<rect x="${gx + x * u}" y="${gy + y * u}" width="${u}" height="${u}" fill="${d.colours[ci]}"/>`;
      if (d.glyphs && d.glyphs[ci]) s += glyph(d.glyphs[ci], gx + x * u, gy + y * u, u, glyphFill(d, ci), 0.6);
    }
    s += leads(d, gx, gy, u, 1.3, false) + `<rect x="${gx}" y="${gy}" width="${W}" height="${H}" fill="none" stroke="${LEAD}" stroke-width="1.6"/>`;
    return `<svg viewBox="0 0 ${vw} ${vh}"${px ? ` width="${f(px)}"` : ""} aria-hidden="true">${s}</svg>`;
  }

  // the plate ornament: a little lit lantern on its chain
  function ornament() {
    return `<svg viewBox="-20 -30 40 52" aria-hidden="true"><g class="orn-swing">${lantern(0, 0, 2, true)}</g></svg>`;
  }
  // a small chip for the colour key: a glass circle with its symbol
  function chip(c, r = 11) {
    return `<svg viewBox="-13 -13 26 26" aria-hidden="true"><circle r="${r}" fill="${COL[c].glass}" ${ST(1.5)}/>${sym(c, 0, 0.5, 0.85, CREAM, 1.3)}</svg>`;
  }

  return { U, INK, CREAM, CLEAR, LEAD, COL, clearAt, MIX, ST, f, glyph, glyphFill, leads, sym, sun, mirror, prism, pane, paneSym, lantern, beam, geometry, frame, setLook, lookPad, lookPadBottom, thumb, ornament, chip, flower };
})();
