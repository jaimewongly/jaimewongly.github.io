/* Spot of Tea's copy of the Sweet Sleuth chocolates (sweet-sleuth/js/truffles.js), for the truffle stand on Rosie's counter.
   A straight copy of the real drawings: only the global's name (TEA_TRUF) and the id prefix differ, so the two games
   never share a file. Re-copy this if the chocolates are redrawn in Sweet Sleuth (last: round 3, 2026-12-31).
   TEA_TRUF.inner(kind, face) -> the drawing alone, in a 60 x 60 box, its base resting at y 47. */
/* Sweet Sleuth chocolates, drawn in house style (round 3 redraw, 2026-12-31, Jaime approved): flat colour, flecks, one crisp
   gloss shape, outline #7a4e32, real-ingredient finishes, never pure white, and the original simple face (dot eyes, smile, blush).
   TRUF.svg(kind, {face, size}) -> <svg> string, 60 x 60 box. TRUF.inner(kind, face) -> the drawing alone. */
window.TEA_TRUF = (function () {
  "use strict";
  const O = "#7a4e32";
  let uid = 0;
  const f1 = (v) => (+v).toFixed(1);
  // the shells
  const SH = {
    white: { b: "#f5e6c6", d: "#e3cba1", hi: "#fff6e4", fl: "#e9d5ae" },
    milk:  { b: "#ad6d41", d: "#8c522f", hi: "#d9a26f", fl: "#9a5d36" },
    dark:  { b: "#55301f", d: "#3d2014", hi: "#8b5a40", fl: "#47271a" },
    blond: { b: "#d49448", d: "#b0712e", hi: "#f3c886", fl: "#c2803a" },
  };
  const P = (d, f, w = 2.4, x = "") => `<path d="${d}" fill="${f}" stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${x}/>`;
  const L = (d, c, w = 1.6, x = "") => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
  const F = (d, c, x = "") => `<path d="${d}" fill="${c}" ${x}/>`;
  function rnd(seed) { let a = seed >>> 0; return () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; }; }
  // the clean patch behind the face (round 3 note from Jaime: texture never runs under the face). FACE[kind] = [cx, cy, s];
  // CLR is set while a chocolate with a face is drawn. Flecks skip it, and line textures get a patch of the body colour painted over them.
  const FACE = { caramel: [30, 36.5, 1], pbcup: [30, 38.5, 1], rose: [30, 31.5, 0.78], cherry: [30, 44.5, 1], coffee: [30, 39.5, 1], coconut: [30, 33, 1],
    pistachio: [30, 42, 1], hazelnut: [30, 41, 1], mint: [30, 40.5, 1], orange: [30, 41, 1], sakura: [30, 37, 0.82], chestnut: [30, 36, 1],
    bark: [30, 41.5, 1], truffle: [30, 37, 1], maple: [30, 30, 1], vanilla: [30, 39.5, 1] };
  const PATCH = { caramel: 1, pbcup: 1, cherry: 1, coffee: 1, coconut: 1, hazelnut: 1, mint: 1, orange: 1, sakura: 1, chestnut: 1, bark: 1, truffle: 1 };
  let CLR = null, PAT = false;
  const inClear = (x, y) => CLR && ((x - CLR[0]) / (13.6 * CLR[2])) ** 2 + ((y - CLR[1] - 1.3 * CLR[2]) / (6 * CLR[2])) ** 2 < 1;
  const patch = (fill) => (CLR && PAT ? `<ellipse cx="${CLR[0]}" cy="${f1(CLR[1] + 1.3 * CLR[2])}" rx="${f1(13.6 * CLR[2])}" ry="${f1(6 * CLR[2])}" fill="${fill}"/>` : "");
  // flecks scattered in a box (clipped by the caller): [r0, r1], colours
  function flecks(seed, n, x0, y0, x1, y1, cols, r0 = 0.45, r1 = 0.8) {
    const r = rnd(seed); let s = "";
    for (let i = 0; i < n; i++) {
      const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0), rr = r0 + r() * (r1 - r0);
      if (!inClear(x, y)) s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(rr)}" fill="${cols[i % cols.length]}"/>`;
    }
    return s;
  }
  // a filled body: the outline, the fill, the inside details clipped to it, then the outline again on top
  function body(d, fill, inside, k, w = 2.4) {
    const id = `sot-t-c${k}${Math.random().toString(36).slice(2, 6)}`;
    return `<defs><clipPath id="${id}"><path d="${d}"/></clipPath></defs>` +
      `<path d="${d}" fill="${fill}"/>` + `<g clip-path="url(#${id})">${inside}${patch(fill)}</g>` + P(d, "none", w);
  }
  // the face: exactly today's game (dot eyes, blush, smile)
  const face = (cx, cy, dark, s = 1) => {
    const e = dark ? "#fbf0d9" : O;
    return `<circle cx="${cx - 5.5 * s}" cy="${cy}" r="${1.8 * s}" fill="${e}"/><circle cx="${cx + 5.5 * s}" cy="${cy}" r="${1.8 * s}" fill="${e}"/>` +
      `<ellipse cx="${cx - 9.5 * s}" cy="${cy + 3.2 * s}" rx="${2.5 * s}" ry="${1.5 * s}" fill="#ffb0a8"/><ellipse cx="${cx + 9.5 * s}" cy="${cy + 3.2 * s}" rx="${2.5 * s}" ry="${1.5 * s}" fill="#ffb0a8"/>` +
      `<path d="M${cx - 2 * s} ${cy + 2.2 * s} Q${cx} ${cy + 4.2 * s} ${cx + 2 * s} ${cy + 2.2 * s}" fill="none" stroke="${e}" stroke-width="${1.4 * s}" stroke-linecap="round"/>`;
  };
  const ring = (cx, cy, rf, steps = 160, ry = 1) => {
    let d = "";
    for (let i = 0; i <= steps; i++) { const t = (i / steps) * Math.PI * 2, r = rf(t); d += (i ? " L" : "M") + f1(cx + Math.cos(t) * r) + " " + f1(cy + Math.sin(t) * r * ry); }
    return d + " Z";
  };
  const crystal = (x, y, s, a, c) => `<path d="M0 ${-s} L${s * 0.8} 0 L0 ${s * 0.9} L${-s * 0.75} 0 Z" fill="${c}" transform="translate(${f1(x)} ${f1(y)}) rotate(${a})"/>`;

  const D = {
    // salted caramel: a blond (caramelised) chocolate square, a dark caramel drizzle corner to corner, sea-salt flakes
    caramel: (f, k) => {
      const S = SH.blond, d = "M18 15 H42 C46 15 49 18 49 22 V43 C49 47 46 50 42 50 H18 C14 50 11 47 11 43 V22 C11 18 14 15 18 15 Z";
      const drz = "M2 46 L34 6 M14 60 L52 8 M30 64 L64 22";
      return body(d, S.b,
        flecks(11, 22, 11, 15, 49, 50, [S.fl, S.d, "#e0a75c"], 0.4, 0.75) +
        L("M11 44.5 H49", S.d, 2.2) +
        L(drz, "#8a4a1e", 4.2) + L(drz, "#b8692c", 2) +
        F("M14.6 37 C14 31 14.6 24 18.4 19.6 C17.4 25 17 31 17.6 37 Z", S.hi), k) +
        crystal(20, 21.5, 2.3, 20, "#fbf2e2") + crystal(38.5, 20.6, 2.1, -15, "#fbf2e2") + crystal(29.5, 18.6, 1.8, 40, "#f3e5cc") + crystal(44, 25.5, 1.5, 10, "#fbf2e2") +
        `<path d="M18.8 20.4 L20.4 19.6" stroke="#fffaf0" stroke-width=".8" stroke-linecap="round"/>` +
        (f ? face(30, 36.5) : "");
    },
    // peanut butter cup: milk chocolate fluted cup, filled to the brim with peanut butter, chopped peanuts on top
    pbcup: (f, k) => {
      const S = SH.milk, cup = "M8 25 L52 25 L46.5 50 L13.5 50 Z";
      return body(cup, S.b,
        L("M14.5 28 L17.5 50 M21.5 28 L23.8 50 M30 28 V50 M38.5 28 L36.2 50 M45.5 28 L42.5 50", S.d, 1.8) +
        L("M15.6 28 L18.6 50 M22.6 28 L24.8 50", "#c2845a", 0.9) +
        F("M10.5 31 L12.2 31 L15.6 49 L14 49 Z", S.hi), k) +
        `<ellipse cx="30" cy="24" rx="22.5" ry="7.6" fill="#e2a052" stroke="${O}" stroke-width="2.4"/>` +
        `<path d="M14 24.5 C17 20 26 19 31 20 C38 21 43 23 42 25.5 C36 23 24 22.6 14 24.5 Z" fill="#c9843a"/>` +
        F("M11.6 23.4 C12.4 20.8 15 19 18.6 18.6 C16 20 14.2 21.6 13.6 23.6 Z", "#f6cf92") +
        [[19, 25.5, 20], [25.5, 27.2, -30], [35, 26.6, 50], [41.5, 24.4, -10], [23, 22.2, 70], [37.5, 21.8, 0], [30.5, 25.8, 15]].map(([x, y, a], i) =>
          `<path d="M-1.9 -1 L1.6 -1.5 L2 1.2 L-1.4 1.6 Z" fill="${i % 3 ? "#f1d6a0" : "#c98e50"}" stroke="${O}" stroke-width=".7" stroke-linejoin="round" transform="translate(${x} ${y}) rotate(${a})"/>`).join("") +
        `<ellipse cx="30" cy="19.3" rx="5.4" ry="3.7" fill="#f3d79e" stroke="${O}" stroke-width="1.8"/>` + L("M30 16.3 V22.3", "#c9955b", 1.2) + F("M26.6 18.2 C27.2 17 28 16.5 29 16.3 C28.4 17.2 28 18 27.8 19 Z", "#fcecc8") +
        (f ? face(30, 38.5) : "");
    },
    // rose water: white chocolate heart, the moulded inner heart (Jaime's favourite), a dried-rose cocoa-butter splash and a rosebud
    rose: (f, k) => {
      const S = SH.white, H = "M30 51 C15 42 8 34 8 24 C8 16 14 11 20.5 11 C25 11 28 14 30 18 C32 14 35 11 39.5 11 C46 11 52 16 52 24 C52 34 45 42 30 51 Z";
      const inner = (dx, dy) => `transform="translate(${30 + dx} ${32 + dy}) scale(0.5) translate(-30 -31)"`;
      return body(H, S.b,
        flecks(21, 18, 8, 11, 52, 51, [S.fl, "#efdcba"], 0.45, 0.8) +
        // the cocoa-butter splash: a brushed sweep and drops, in dried rose
        [[44.5, 33, 1.6], [47.6, 29.4, 0.9], [41.4, 38.8, 1.1], [46.4, 37.2, 0.6], [38.2, 43.4, 0.8], [43.8, 41.6, 0.5], [15.4, 33.6, 0.7], [18.6, 37.4, 1], [13.4, 29.6, 0.5]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#c98a7e"/>`).join("") +
        // the moulded heart: a shadowed lower-right edge and a lit upper-left edge, like a real mould line
        `<path d="${H}" fill="none" stroke="#d8bb8e" stroke-width="2" ${inner(0.5, 0.6)} vector-effect="non-scaling-stroke"/>` +
        `<path d="${H}" fill="none" stroke="#fff4e0" stroke-width="1.2" ${inner(-0.5, -0.5)} vector-effect="non-scaling-stroke"/>` +
        F("M12.2 27.5 C11.2 22 12.8 17.2 17.2 15 C15.2 18.2 14.4 22.6 14.6 27.5 Z", S.hi), k) +
        // the rosebud in the top dip, with two leaves and a scatter of dried petals
        `<g transform="translate(30 15)">` +
          P("M-4.5 1 C-9 -1.5 -13 0 -14 2.6 C-10.5 4 -7 3.4 -4.5 1 Z M4.5 1 C9 -1.5 13 0 14 2.6 C10.5 4 7 3.4 4.5 1 Z", "#7f9a58", 1.5) +
          L("M-5.5 1.6 L-11.5 2.4 M5.5 1.6 L11.5 2.4", "#5f7b3e", 0.9) +
          `<circle r="5.4" fill="#c97b78" stroke="${O}" stroke-width="1.8"/>` +
          L("M-1.8 0.6 C-2.4 -2.4 1.8 -3 2.2 -0.4 C2.4 1.8 -0.6 2.6 -1.4 0.8 M-3.6 -1.4 C-2 -4.6 3.4 -4.6 4 -0.8", "#9c4f52", 1.2) +
          F("M-3.4 -0.8 C-3.2 -2.6 -2 -3.6 -0.6 -3.9 C-1.6 -2.9 -2.2 -1.9 -2.4 -0.6 Z", "#e2a8a0") +
        `</g>` +
        crystal(22, 41.5, 1.4, 30, "#c97b78") + crystal(39.5, 22.5, 1.2, -20, "#b8696a") +
        (f ? face(30, 31.5, false, 0.78) : "");
    },
    // cherry cordial: a dark chocolate piped swirl kiss with a glossy real cherry and its stem
    cherry: (f, k) => {
      const S = SH.dark, d = "M30 17 C34 24 46 28 48.5 39 C50 46 48.5 51 43 51.5 L17 51.5 C11.5 51 10 46 11.5 39 C14 28 26 24 30 17 Z";
      return body(d, S.b,
        flecks(31, 14, 11, 17, 49, 52, [S.fl, "#6b3e29"], 0.45, 0.75) +
        // the piped ridges: a shadow under each, a lit edge on top
        L("M15 34 C24 37.4 36 37.4 45 34 M12.5 43 C24 47.4 36 47.4 47.5 43", S.d, 2.6) +
        L("M15.4 32.6 C24 35.8 36 35.8 44.6 32.6 M12.8 41.6 C24 45.8 36 45.8 47.2 41.6", "#764631", 1.3) +
        F("M18 35 C18.8 31 21.6 27.6 25 25.6 C23.4 28.4 22 31.6 21.4 35 Z", S.hi), k) +
        `<g transform="translate(0 3)">` + L("M30 11 C31 6 34 3 39 2", O, 2.2) + L("M30.6 9 C31.4 6 33.6 3.8 37 3", "#8a9a50", 1) +
        `<circle cx="29" cy="13" r="6.1" fill="#b3302d" stroke="${O}" stroke-width="2.2"/>` +
        F("M25 12.4 C25 10 26.6 8.6 28.6 8.4 C27.6 9.6 27.2 11 27.3 12.6 Z", "#e8806e") + `<circle cx="31.8" cy="16" r="1.1" fill="#8a2224"/>` + `</g>` +
        (f ? face(30, 44.5, true) : "");
    },
    // coffee bean: a low dark dome, marbled through with milk chocolate, a roasted coffee bean on top
    coffee: (f, k) => {
      const S = SH.dark, d = "M8 48 C8 30 18 20 30 20 C42 20 52 30 52 48 Z";
      return body(d, S.b,
        F("M6 31 C12 27.6 16 30.4 21 28.6 C26 26.8 28 22.6 34 22.4 C30 24.6 28.6 28.4 23.4 30.6 C17.6 33 13.6 30.6 6 33.6 Z", SH.milk.b) +
        F("M30 31.4 C35 29.4 40 31.6 44.6 29.4 C48 27.8 50.4 28.4 54 30.6 C50 30.4 48.4 31.4 45.4 33 C40.6 35.4 36 33 30 31.4 Z", SH.milk.b) +
        F("M8 44.4 C13 41.6 16.4 44 20.6 43.2 C17 46 12.6 44.6 8 46.6 Z M38.4 44 C42.6 41.2 47 42.8 52 40.4 C49 44 44 44.6 38.4 44 Z", SH.milk.b) +
        L("M8 37.4 C12 35.4 14.6 36.6 16.8 35.2 M43 37.6 C46.4 36.2 48.4 37.2 51 35.6 M24.4 28 C27 27.6 29.6 28.6 31.6 27.4 M33 42.6 C35 44 37.6 44 39.6 42.4", "#9a6040", 1.1) +
        L("M7.6 32.2 C13 29.6 17.4 31.6 21.8 29.6 C25 28.2 27.4 25 31 23.6 M31.6 31.6 C36 30.8 40.6 32.6 45 30.8", "#cf9566", 0.8) +
        flecks(41, 14, 8, 20, 52, 48, ["#6b3e29", S.fl], 0.45, 0.75) +
        L("M9 46.6 H51", S.d, 2.4) +
        F("M12.4 40 C12.6 34 15 29.2 19.2 26 C17.4 29.4 16.2 34.4 16 40 Z", S.hi), k) +
        `<g transform="rotate(-12 30 25.6)"><ellipse cx="30" cy="25.6" rx="8.6" ry="5.7" fill="#7a4526" stroke="${O}" stroke-width="2"/>` +
        L("M22.4 26.6 C26.6 23.4 33 28.6 37.6 24.8", "#3a1f12", 1.9) +
        F("M23.6 24.4 C24.4 22.4 26.4 21.2 28.6 21 C27 22 25.8 23.2 25.2 24.6 Z", "#b07a50") + `</g>` +
        (f ? face(30, 39.5, true) : "");
    },
    // coconut snow: a white chocolate ball rolled in shredded coconut, so its edge is shaggy
    coconut: (f, k) => {
      const S = SH.white, r = rnd(5);
      const jag = Array.from({ length: 40 }, () => r());
      const d = ring(30, 32, (t) => 18.3 + 1.9 * Math.cos(t * 14) + 0.5 * jag[Math.floor((t / (Math.PI * 2)) * 40) % 40] * Math.sin(t * 41), 280);
      const sh = rnd(9); let shreds = "";
      for (let i = 0; i < 30; i++) {
        const x = 13 + sh() * 34, y = 15 + sh() * 34, a = sh() * 180, l = 1.6 + sh() * 1.8;
        shreds += `<path d="M${-l} 0 Q0 ${-0.9} ${l} 0" fill="none" stroke="${i % 3 ? "#dcc296" : "#fff8ea"}" stroke-width="1.25" stroke-linecap="round" transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(a)})"/>`;
      }
      return body(d, S.b,
        F("M48.5 31 C49 42 41 51 30 51 C24 51 19.5 48.6 16.4 45 C21 47.6 27 48.4 32.6 46.4 C40.6 43.4 46.4 37.6 48.5 31 Z", "#e7d1a6") +
        shreds +
        F("M15.6 32 C15.6 25 19.6 19.4 25.4 17.4 C21.8 21.2 19.6 26 19.4 32 Z", S.hi), k, 2.3) +
        (f ? face(30, 33) : "");
    },
    // pistachio: a dark pyramid, the tip heaped with chopped pistachios (green, the yellow-tan insides, purple-brown skins)
    pistachio: (f, k) => {
      const S = SH.dark, d = "M30 10 C32 10 33 11 34 13 L51 45 C52.5 48 51 50.5 47.5 50.5 H12.5 C9 50.5 7.5 48 9 45 L26 13 C27 11 28 10 30 10 Z";
      const G = "#b7d487", M = "#8fb85c", Y = "#e3cf8c", B = "#8a5a48";
      const chunks = [
        [M, "26.5,13.5 31,11 35,15 33,19.5 28,18.5"], [G, "21,23.5 25.5,20 29.5,23.5 27,28.5 21.5,28"], [G, "31,21 36.5,19.5 39,24.5 34.5,28 30.5,25.5"],
        [Y, "28.5,18.5 32.5,19 32,23 28.5,22.5"], [B, "24.5,17.5 27.5,16.5 27.5,20 24.5,20.5"], [M, "35,15.5 37.5,17 36.5,20 34,19"],
        [G, "16.5,30 20.5,26.5 24,29.5 20.5,33"], [Y, "38.5,27.5 42.5,28.5 41.5,32 37.5,31"], [M, "26,29.5 30.5,27.5 32.5,31.5 27.5,33"],
        [B, "33,28.5 36,28.5 35.5,31.5 32.5,31.5"], [G, "35.5,31 40,32.5 38,36 34.5,34"], [M, "21,33 24.5,32 25,35.5 21.5,35.5"],
        [G, "29,33.5 32,33 32.5,35.5 29.5,36"],
      ];
      return body(d, S.b,
        F("M30 10 L52 50 H38 Z", "#4a2919") +
        flecks(51, 12, 9, 30, 51, 50, [S.fl, "#6b3e29"], 0.45, 0.7) +
        `<g stroke="${O}" stroke-width="1.05" stroke-linejoin="round">` + chunks.map(([c, p]) => `<polygon points="${p}" fill="${c}"/>`).join("") + `</g>` +
        [[23, 22], [33, 23.4], [18.6, 29.4], [29, 30.2], [37, 33.2]].map(([x, y]) => `<path d="M${x} ${y} l1.6 -.8" stroke="#e4f0c6" stroke-width=".9" stroke-linecap="round"/>`).join("") +
        F("M13.6 45.6 L20.4 32.4 C20 36.4 18.6 41 16.4 45.6 Z", S.hi), k) +
        (f ? face(30, 42, true) : "");
    },
    // hazelnut praline: milk chocolate in the original's crazy spiky rosette mould, a whole hazelnut dusted with gold
    hazelnut: (f, k) => {
      const S = SH.milk;
      const d = ring(30, 34, (t) => 18.8 + 2.1 * (0.55 * Math.cos(t * 11) + 0.45 * (1 - 2 * Math.abs(Math.sin(t * 5.5)))), 220, 0.82);
      let flutes = "";
      for (let i = 0; i < 11; i++) { const t = (i + 0.5) / 11 * Math.PI * 2; flutes += `M${f1(30 + Math.cos(t) * 8)} ${f1(34 + Math.sin(t) * 8 * 0.82)} L${f1(30 + Math.cos(t) * 17)} ${f1(34 + Math.sin(t) * 17 * 0.82)} `; }
      return body(d, S.b,
        L(flutes, S.d, 1.5) +
        flecks(61, 18, 10, 17, 50, 52, ["#c58a5a", S.fl], 0.45, 0.75) +
        F("M12.6 37 C11.6 31.6 13.4 27.4 17.4 24.6 C16 27.6 15.4 31.8 15.6 36.6 Z", S.hi), k, 2.3) +
        P("M30 14 C35.5 14.5 38.5 19 38 24 C37.5 28.5 34 31 30 31 C26 31 22.5 28.5 22 24 C21.5 19 24.5 14.5 30 14 Z", "#cf9a5c", 2) +
        L("M27 26 C27.8 28 29.4 29 31.4 29", "#a66e3a", 1.1) +
        F("M33.2 21.6 C34.8 22.6 35.6 24.8 35 27 C34.2 25.2 33.4 23.6 33.2 21.6 Z", "#f0c88e") +
        P("M30 14 C35 14.5 37.5 17 38 20 C34 18.5 26 18.5 22 20 C22.5 17 25 14.5 30 14 Z", "#7e4b2c", 2) +
        `<circle cx="25.4" cy="24" r=".8" fill="#e8b947"/><circle cx="28.4" cy="27" r=".6" fill="#e8b947"/><circle cx="34.6" cy="16.6" r=".7" fill="#f2d27a"/><circle cx="31.6" cy="23.4" r=".55" fill="#e8b947"/>` +
        `<circle cx="20" cy="31" r=".7" fill="#e8b947"/><circle cx="40.6" cy="30.6" r=".6" fill="#e8b947"/><circle cx="37.8" cy="33.6" r=".5" fill="#f2d27a"/>` +
        (f ? face(30, 41) : "");
    },
    // mint leaf: a dark disc, its top brushed with a green cocoa-butter swirl, a real mint leaf on it
    mint: (f, k) => {
      const S = SH.dark, side = "M9 27 V42 C9 47 18 50.5 30 50.5 C42 50.5 51 47 51 42 V27 Z";
      return body(side, S.b,
        flecks(71, 10, 9, 30, 51, 50, [S.fl, "#6b3e29"], 0.45, 0.7) +
        F("M12.2 31 C12.8 37 12.8 41 12.6 44.6 C11.4 41 11 36 11.2 31 Z", S.hi), k) +
        body("M9 27 A21 7.5 0 1 0 51 27 A21 7.5 0 1 0 9 27 Z", "#6c412b",
          F("M11 29.6 C13 22.4 26 19.8 38.4 21 C44.4 21.6 48.6 23.8 49.4 27.4 C45.6 25.2 40.4 24 34 24.2 C24.4 24.4 15.4 26.4 11 29.6 Z", "#a9c27f") +
          F("M33 32.8 C40 32.6 46 31 48.8 28.2 C48.4 31.6 43.6 34.2 36.6 34.2 C35 34.2 33.8 33.6 33 32.8 Z", "#a9c27f") +
          `<circle cx="16.4" cy="31.4" r="1.1" fill="#a9c27f"/><circle cx="20.4" cy="33" r=".7" fill="#a9c27f"/><circle cx="27.6" cy="33.4" r=".8" fill="#a9c27f"/>` +
          F("M13.4 25.2 C15 22.6 18.6 21 22.6 20.4 C19.6 21.8 17.2 23.4 15.6 25.6 Z", "#9a6a4f"), k + "b") +
        P("M21 27.6 C24 19.6 33.6 17.6 41.4 21.4 C37.6 28.6 27.8 31.6 21 27.6 Z", "#78a052", 2) +
        L("M22.6 27 C28.4 25.8 34.4 23.6 39.6 21.8 M27.6 25.8 L28.4 22.6 M32 24.4 L33.4 21.4 M35.6 23.2 L37.4 20.8", "#4f7134", 1.1) +
        F("M25 24 C26.6 21.4 29.4 20 32.4 19.6 C30 20.8 28 22.2 26.6 24 Z", "#b4cf8a") +
        (f ? face(30, 40.5, true) : "");
    },
    // candied orange: a dark round mould splashed with orange cocoa butter, a candied orange slice standing on top
    orange: (f, k) => {
      const S = SH.dark, d = "M30 24 C42 24 49 31 49 39 C49 46.5 41 51 30 51 C19 51 11 46.5 11 39 C11 31 18 24 30 24 Z";
      return body(d, S.b,
        flecks(81, 10, 11, 24, 49, 51, [S.fl, "#6b3e29"], 0.45, 0.7) +
        `<circle cx="43.5" cy="33" r="1.5" fill="#d9822e"/><circle cx="46" cy="38.5" r=".9" fill="#d9822e"/><circle cx="40" cy="47" r="1.1" fill="#d9822e"/><circle cx="45" cy="44" r=".6" fill="#e9a050"/>` +
        F("M37.5 29 C41 28.6 44 30.4 45 33 C43 31.6 40.4 30.8 37.5 29 Z", "#c8722a") +
        F("M14 40 C14 35 16.2 31.2 20 28.8 C18.4 32 17.6 35.6 17.6 40 Z", S.hi), k) +
        P("M17.6 26.5 A12.4 12.4 0 0 1 42.4 26.5 Z", "#e58a32", 2) +
        `<path d="M20.6 25.4 A9.4 9.4 0 0 1 39.4 25.4 Z" fill="#f3b14e"/>` +
        L("M30 25.4 V17 M30 25.4 L23.6 19.4 M30 25.4 L36.4 19.4 M30 25.4 L21.4 23.2 M30 25.4 L38.6 23.2", "#de8c34", 1.2) +
        `<circle cx="26" cy="21.6" r=".55" fill="#fbe1a0"/><circle cx="33.8" cy="20.8" r=".55" fill="#fbe1a0"/><circle cx="28.6" cy="18.8" r=".5" fill="#fbe1a0"/>` +
        crystal(24, 16.6, 1, 20, "#fbf0d8") + crystal(36.6, 17.4, 0.9, -10, "#fbf0d8") +
        (f ? face(30, 41, true) : "");
    },
    // cherry blossom: white chocolate in a five-petal mould, the centre brushed with a blush of cocoa butter
    sakura: (f, k) => {
      const S = SH.white;
      let d = "";
      for (let i = 0; i <= 200; i++) {
        const t = (i / 200) * Math.PI * 2, u = t + Math.PI / 2, lobe = Math.pow(Math.abs(Math.cos(2.5 * u)), 0.55);
        const near = Math.min(...[0, 1, 2, 3, 4].map((j) => Math.abs(Math.atan2(Math.sin(t - (-Math.PI / 2 + j * 2 * Math.PI / 5)), Math.cos(t - (-Math.PI / 2 + j * 2 * Math.PI / 5))))));
        const r = 22.5 * (0.68 + 0.32 * lobe) - 3.2 * Math.exp(-Math.pow(near / 0.11, 2));
        d += (i ? " L" : "M") + f1(30 + Math.cos(t) * r) + " " + f1(30.5 + Math.sin(t) * r);
      }
      d += " Z";
      const pv = (j, r) => { const t = -Math.PI / 2 + j * 2 * Math.PI / 5; return [30 + Math.cos(t) * r, 25.5 + Math.sin(t) * r]; };
      return body(d, S.b,
        flecks(91, 18, 8, 8, 52, 53, [S.fl, "#efdcba"], 0.45, 0.8) +
        [0, 1, 2, 3, 4].map((j) => { const t = -Math.PI / 2 + (j + 0.5) * 2 * Math.PI / 5; return L(`M${f1(30 + Math.cos(t) * 6)} ${f1(25.5 + Math.sin(t) * 6)} L${f1(30 + Math.cos(t) * 16)} ${f1(25.5 + Math.sin(t) * 16)}`, "#e2cba2", 1.2); }).join("") +
        `<circle cx="30" cy="25.5" r="7.4" fill="#ecc3b2"/>` +
        [0, 1, 2, 3, 4].map((j) => { const [x, y] = pv(j + 0.5, 7.6); return `<circle cx="${f1(x)}" cy="${f1(y)}" r="2" fill="#ecc3b2"/>`; }).join("") +
        F("M11.4 30 C10.6 25.4 12.2 21.2 15.8 18.8 C14.6 22.4 14.2 26 14.4 30 Z", S.hi), k) +
        [0, 1, 2, 3, 4].map((j) => { const [x, y] = pv(j, 3.2); return L(`M30 25.5 L${f1(x)} ${f1(y)}`, "#b9786a", 0.9) + `<circle cx="${f1(x)}" cy="${f1(y)}" r=".95" fill="#a8604e"/>`; }).join("") +
        `<circle cx="30" cy="25.5" r="1.4" fill="#d9a548"/>` +
        (f ? face(30, 37, false, 0.82) : "");
    },
    // chestnut crunch: a plump dark chestnut with its point and pale nut bottom, rolled in chopped hazelnuts (fuzzy and kooky)
    chestnut: (f, k) => {
      const S = SH.dark;
      let d = "";
      for (let i = 0; i <= 160; i++) {
        const t = (i / 160) * Math.PI * 2, x = Math.sin(t), y = -Math.cos(t);
        const tip = Math.pow(Math.max(0, y), 14) * 7, flat = y < -0.55 ? (y + 0.55) * 7 : 0, fuzz = 1.1 * Math.sin(t * 23) + 0.6 * Math.sin(t * 37);
        const r = 18 + tip + flat + fuzz;
        d += (i ? " L" : "M") + f1(30 + x * r * 1.08) + " " + f1(32.5 + y * r * -0.92);
      }
      d += " Z";
      const crumbs = [[22, 22, 20], [36, 20, -30], [17, 31, 50], [43, 30, -50], [27, 27, 0], [34, 27, 70], [14, 40, 30], [46, 39, -20], [30, 18, 10], [24, 34, 60], [38, 35, -40]];
      return body(d, S.b,
        `<path d="M0 44.5 Q30 41 60 44.5 V60 H0 Z" fill="#c9965e"/>` + flecks(101, 10, 8, 45, 52, 52, ["#b07e4c", "#ddb27c"], 0.45, 0.75) +
        crumbs.map(([x, y, r], i) => `<path d="M-2.2 .8 L-1 -1.8 L1.9 -1.2 L2.1 1.4 Z" fill="${i % 3 ? "#a8774b" : "#c9965e"}" transform="translate(${x} ${y}) rotate(${r})"/>`).join("") +
        F("M15 36 C15 29.6 18.4 23.6 23.6 20.2 C21 24.6 19.4 29.6 19 36 Z", S.hi), k) +
        (f ? face(30, 36, true) : "");
    },
    // peppermint bark: a broken shard, dark chocolate under white chocolate, crushed peppermint candy
    bark: (f, k) => {
      const body0 = "M9 24 L27 19 L45 16 L52 27 L50 47 L30 49.5 L11 47 L8 35 Z";
      const bits = [[15.5, 25, 15, 0], [24, 22.5, -20, 1], [33, 21, 40, 0], [42, 20.5, -10, 1], [47.5, 27, 60, 0], [21, 29.5, 80, 1], [38.5, 27.5, 25, 1], [29.5, 28, -35, 0]];
      return body(body0, SH.dark.b,
        flecks(111, 10, 8, 36, 52, 50, [SH.dark.fl, "#6b3e29"], 0.45, 0.7) +
        `<path d="M0 0 H60 V33 Q45 36 30 33.5 Q15 31 0 34 Z" fill="${SH.white.b}"/>` +
        L("M0 34 Q15 31 30 33.5 Q45 36 60 33", "#e3cba1", 1.4) +
        flecks(112, 10, 8, 16, 52, 32, [SH.white.fl], 0.4, 0.7) +
        bits.map(([x, y, r, w]) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M-3.2 -2 L2.8 -2.8 L3.4 2.2 L-2.4 3 Z" fill="${w ? "#f9efe0" : "#c23d38"}" stroke="${O}" stroke-width="1.05" stroke-linejoin="round"/>` + (w ? `<path d="M-1.6 -2.2 L-0.4 2.6 M1.2 -2.5 L2.2 2.3" stroke="#c23d38" stroke-width="1.3"/>` : `<path d="M-1.8 -1.2 L.4 -1.6" stroke="#e5776c" stroke-width=".9" stroke-linecap="round"/>`) + `</g>`).join("") +
        F("M11 30 L12.4 25.2 L16 24.2 L13.6 30.6 Z", SH.white.hi) + F("M12.4 45 L11.2 39.6 L13.6 39.6 L14.8 45.4 Z", SH.dark.hi), k) +
        (f ? face(30, 41.5, true) : "");
    },
    // cocoa truffle: a hand-rolled dark truffle (a little lumpy), cocoa powder settled on top, a flake of gold leaf
    truffle: (f, k) => {
      const S = SH.dark, d = ring(30, 32.5, (t) => 17.5 + 0.9 * Math.cos(t * 5) + 0.4 * Math.sin(t * 9), 160);
      return body(d, S.b,
        `<path d="M8 28 C14 23 19 26 24 23.5 C29 21 33 25 38 22.5 C43 20 47 25 52 26 V0 H8 Z" fill="#8f5d3d"/>` +
        flecks(121, 30, 10, 14, 50, 28, ["#a87a58", "#7a4a2e", "#b88a66"], 0.45, 0.8) +
        flecks(122, 14, 12, 30, 48, 50, ["#7a4a2e", "#6b3e29"], 0.4, 0.7) +
        F("M15.4 40 C14.6 35.6 15.4 31.6 18 28.6 C17.4 32 17.6 36 18.6 40 Z", S.hi) +
        F("M42 44 C40 46.6 36.4 48.6 32 49 C35.4 47.6 38.4 46 40.6 43.4 Z", "#6e4029"), k) +
        `<path d="M26.6 16.4 L31.4 13.8 L35.8 15.6 L35 19.6 L30.4 20.8 L27.2 19.6 Z" fill="#e2b23e" stroke="${O}" stroke-width="1.1" stroke-linejoin="round"/>` +
        F("M30.4 20.8 L35 19.6 L35.8 15.6 L32.4 17.6 Z", "#c49128") + L("M28.8 16.6 L31.6 15.4", "#f8e09a", 1.1) +
        `<circle cx="23.4" cy="19.4" r=".6" fill="#e2b23e"/><circle cx="38" cy="21.4" r=".5" fill="#e2b23e"/>` +
        (f ? face(30, 37, true) : "");
    },
    // maple cream: maple sugar cream in a chubby milk chocolate maple leaf, rolled in sparkling maple-sugar crystals
    maple: (f, k) => {
      const S = SH.milk, d = "M30 7.5 L35 15.5 L39.5 13 L39.5 21 L49.5 18.5 L46.5 26.5 L50.5 29 L43 36.5 L44.5 41 L33.5 40 L30 45.5 L26.5 40 L15.5 41 L17 36.5 L9.5 29 L13.5 26.5 L10.5 18.5 L20.5 21 L20.5 13 L25 15.5 Z";
      const r = rnd(7); let cr = "";
      for (let i = 0; cr.length < 40 * 120 && i < 200; i++) {
        const x = 10 + r() * 40, y = 8 + r() * 36, s = 0.8 + r() * 0.7, a = r() * 90;
        if (f && ((x - 30) / 13) ** 2 + ((y - 31) / 6.5) ** 2 < 1) continue;   // keep the face clear
        cr += crystal(x, y, s, a, i % 3 ? "#f4dcb2" : "#fcefd6");
        if (cr.split("<path").length > 30) break;
      }
      return body(d, S.b,
        L("M30 12.5 V24 M30 39 V44 M35 24.6 L43.5 21.8 M25 24.6 L16.5 21.8 M36 36.4 L41.6 38.6 M24 36.4 L18.4 38.6", S.d, 1.6) +
        cr +
        F("M15.6 28.6 L20.6 24.4 L18.6 28.2 Z M21.6 21.6 L22 15.6 L24 19.4 Z", S.hi), k, 2.4) +
        (f ? face(30, 30) : "");
    },
    // vanilla bean: a white chocolate log speckled with vanilla seeds, a vanilla pod laid along the top
    vanilla: (f, k) => {
      const S = SH.white, d = "M17.5 27 H42.5 C47.5 27 51.5 31 51.5 36 V41 C51.5 46 47.5 50 42.5 50 H17.5 C12.5 50 8.5 46 8.5 41 V36 C8.5 31 12.5 27 17.5 27 Z";
      const r = rnd(13); let seeds = "";
      for (let i = 0; i < 40; i++) { const x = 10 + r() * 40, y = 28 + r() * 21; if (f && ((x - 30) / 13.5) ** 2 + ((y - 40.5) / 6) ** 2 < 1) continue; seeds += i % 3 ? `<circle cx="${f1(x)}" cy="${f1(y)}" r=".55" fill="#3e2416"/>` : `<path d="M${f1(x)} ${f1(y)} l${f1(0.8 + r())} ${f1(r() - 0.5)}" stroke="#4a2c1c" stroke-width=".8" stroke-linecap="round"/>`; }
      return body(d, S.b,
        L("M12 31.4 C22 29.6 38 29.6 48 31.4", "#e6d0a6", 1.6) +
        F("M8 45 C16 48.6 44 48.6 52 45 V52 H8 Z", "#ead4aa") +
        seeds +
        F("M11.4 43 C11 39 11.4 35.4 13.4 32.6 C13 36 13 39.6 13.8 43 Z", S.hi), k) +
        P("M17 24.6 C24 22 34 21 42 21.4 C44 21.5 44.4 23.2 42.6 23.6 C34 23.8 25 24.8 18.5 26.4 C16.5 26.8 15.8 25.3 17 24.6 Z", "#3e2416", 1.8) +
        L("M20 24.6 C27 23 34 22.4 40.6 22.4", "#6a4430", 0.9) +
        L("M43.5 22.3 C46.5 21.5 47.5 19 46 17.5", O, 1.8) +
        (f ? face(30, 39.5) : "");
    },
  };
  const NAMES = { caramel: "Salted caramel", pbcup: "Peanut butter cup", rose: "Rose water", cherry: "Cherry cordial",
    coffee: "Coffee bean", coconut: "Coconut snow", pistachio: "Pistachio", hazelnut: "Hazelnut praline",
    mint: "Mint leaf", orange: "Candied orange", sakura: "Cherry blossom", chestnut: "Chestnut crunch", bark: "Peppermint bark", truffle: "Cocoa truffle",
    maple: "Maple cream", vanilla: "Vanilla bean" };
  const ALL = Object.keys(D), KINDS = ALL;
  const SEAT = { caramel: -2, pbcup: -3, rose: -4, cherry: -4.5, coffee: -1, coconut: -4, pistachio: -3.5, hazelnut: -3.8, mint: -3.5, orange: -4, sakura: -3, chestnut: -0.6, bark: -2.5, truffle: -1.5,
    maple: 1.5, vanilla: -3 };
  const seat = (kind, b) => `<g transform="translate(0 ${SEAT[kind] || 0})">${b}</g>`;
  const draw = (kind, face, k) => { CLR = face ? FACE[kind] : null; PAT = !!PATCH[kind]; try { return D[kind](face, k); } finally { CLR = null; PAT = false; } };
  function svg(kind, o = {}) {
    const k = ++uid, s = o.size || 40;
    return `<svg viewBox="0 0 60 60" width="${s}" height="${s}" role="img" aria-label="${NAMES[kind]}">${seat(kind, draw(kind, !!o.face, k))}</svg>`;
  }
  const inner = (kind, face) => seat(kind, draw(kind, !!face, ++uid));
  return { svg, inner, KINDS, ALL, NAMES };
})();
