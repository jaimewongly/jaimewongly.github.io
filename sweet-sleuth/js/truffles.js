/* Sweet Sleuth chocolates, drawn in house style (flat fills, #7a4e32 outline). TRUF.svg(kind, {face, size}) -> <svg> string, 60 x 60 box.
   Every flavour has its own mould silhouette, so it reads without colour; the shell (white / milk / dark) helps too. */
window.TRUF = (function () {
  "use strict";
  const O = "#7a4e32";
  let uid = 0;
  const S = (f, w = 2.4) => `fill="${f}" stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const SH = { white: "#fbf0d9", milk: "#b97c4b", dark: "#5e3624" };
  // the little face; s scales it (the rose heart uses a smaller one so it fits inside its moulded heart)
  const face = (cx, cy, dark, s = 1) => {
    const e = dark ? "#fbf0d9" : O;
    return `<circle cx="${cx - 5.5 * s}" cy="${cy}" r="${1.8 * s}" fill="${e}"/><circle cx="${cx + 5.5 * s}" cy="${cy}" r="${1.8 * s}" fill="${e}"/>` +
      `<ellipse cx="${cx - 9.5 * s}" cy="${cy + 3.2 * s}" rx="${2.5 * s}" ry="${1.5 * s}" fill="#ffb0a8"/><ellipse cx="${cx + 9.5 * s}" cy="${cy + 3.2 * s}" rx="${2.5 * s}" ry="${1.5 * s}" fill="#ffb0a8"/>` +
      `<path d="M${cx - 2 * s} ${cy + 2.2 * s} Q${cx} ${cy + 4.2 * s} ${cx + 2 * s} ${cy + 2.2 * s}" fill="none" stroke="${e}" stroke-width="${1.4 * s}" stroke-linecap="round"/>`;
  };
  // glow-up (2026-12-25): a gloss highlight, flat in house style: a short lighter stroke and a dot
  const GL = { white: "#ffffff", milk: "#e2ad80", dark: "#9a6a50" };
  const gloss = (d, c, dot) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="2.3" stroke-linecap="round"/>` + (dot ? `<circle cx="${dot[0]}" cy="${dot[1]}" r="1.25" fill="${c}"/>` : "");
  const ring = (cx, cy, r0, amp, n, steps = 120, ry = 1) => {
    let d = "";
    for (let i = 0; i <= steps; i++) { const t = (i / steps) * Math.PI * 2, r = r0 + amp * Math.cos(t * n); d += (i ? " L" : "M") + (cx + Math.cos(t) * r).toFixed(1) + " " + (cy + Math.sin(t) * r * ry).toFixed(1); }
    return d + " Z";
  };

  const D = {
    // salted caramel: milk, rounded square, caramel drizzled corner to corner (no outline, Jaime's pick) and salt flakes
    caramel: (f, k) => {
      const body = `x="11" y="15" width="38" height="34" rx="8"`;
      const st = "M2 50 L36 4 M16 58 L54 6 M30 62 L62 18";
      return `<defs><clipPath id="ss-ca${k}"><rect ${body}/></clipPath></defs>` +
        `<rect ${body} fill="${SH.milk}"/>` +
        `<g clip-path="url(#ss-ca${k})"><path d="${st}" fill="none" stroke="#f2b552" stroke-width="3.6" stroke-linecap="round"/></g>` +
        gloss("M15.2 29 V39", GL.milk, [15.2, 25.2]) +
        `<rect ${S("none")} ${body}/>` +
        `<rect x="18" y="20.5" width="3.2" height="3.2" fill="#fffaf3" stroke="${O}" stroke-width="0.8" transform="rotate(20 19.6 22.1)"/><rect x="38" y="20" width="3" height="3" fill="#fffaf3" stroke="${O}" stroke-width="0.8" transform="rotate(-15 39.5 21.5)"/><rect x="28" y="18" width="2.8" height="2.8" fill="#fffaf3" stroke="${O}" stroke-width="0.8" transform="rotate(35 29.4 19.4)"/>` +
        (f ? face(30, 38) : "");
    },
    // peanut butter cup: milk, fluted paper-cup shape, filled to the brim with peanut butter, a peanut half on top
    pbcup: (f) =>
      `<path ${S(SH.milk)} d="M8 24 L52 24 L46 50 L14 50 Z"/>` +
      `<path d="M15 28 L18 49 M22 28 L24 49.5 M30 28 V50 M38 28 L36 49.5 M45 28 L42 49" stroke="#9a6236" stroke-width="1.7" stroke-linecap="round"/>` +
      // the cup's outline again, on top of the wrapper lines, so the lines tuck inside it (Jaime)
      `<path ${S("none")} d="M8 24 L52 24 L46 50 L14 50 Z"/>` +
      `<ellipse ${S("#e9a24e")} cx="30" cy="23" rx="22" ry="7.5"/>` +
      `<path d="M16 23 C18 19 26 18 31 19 C38 20 42 22 41 24" fill="none" stroke="#c97f2e" stroke-width="1.8" stroke-linecap="round"/>` +
      gloss("M12.5 23.5 C13.5 21.2 15.5 19.8 18 19", "#f7c98a") +
      `<path d="M20.5 25 L23 23.6 L24.2 25.6 L21.6 26.6 Z M38 25.8 L40.6 24.6 L41.4 26.8 L38.8 27.4 Z" fill="#f6d59a" stroke="${O}" stroke-width="1" stroke-linejoin="round"/>` +
      `<ellipse ${S("#f6d59a", 1.8)} cx="30" cy="19.5" rx="5.5" ry="3.8"/><path d="M30 16.5 V22.5" stroke="#d9a565" stroke-width="1.3" stroke-linecap="round"/>` +
      (f ? face(30, 38) : ""),
    // rose water: white, heart mould with a small moulded heart in the middle (always fully showing, the face inside it),
    // and a painted rose with two leaves nestled in the top dip (Jaime's pick, round 5 option 1)
    rose: (f) => {
      const H = "M30 51 C15 42 8 34 8 24 C8 16 14 11 20.5 11 C25 11 28 14 30 18 C32 14 35 11 39.5 11 C46 11 52 16 52 24 C52 34 45 42 30 51 Z";
      return `<path ${S(SH.white)} d="${H}"/>` +
        `<path d="${H}" fill="none" stroke="#d9c59f" stroke-width="1.8" stroke-linejoin="round" transform="translate(30 32) scale(0.5) translate(-30 -31)" vector-effect="non-scaling-stroke"/>` +
        gloss("M12.6 25 C12.2 20.5 14 17 17.5 15.6", GL.white) +
        `<g transform="translate(30 15) scale(0.66)">` +
          `<path ${S("#8fbf6a", 1.6)} d="M-9 1 C-13 -1 -15 1 -15 3 C-12 4 -10 3 -9 1 Z M9 1 C13 -1 15 1 15 3 C12 4 10 3 9 1 Z"/>` +
          `<circle ${S("#ef9aa6", 2 / 0.66)} cx="0" cy="0" r="7"/>` +
          `<path d="M0 0 m-3 0 a3 3 0 1 1 3 3 M-3 -3 a4.5 4.5 0 0 1 7 1" fill="none" stroke="#c9677a" stroke-width="1.5" stroke-linecap="round"/>` +
        `</g>` +
        (f ? face(30, 31, false, 0.8) : "");
    },
    // cherry cordial: dark, tall swirl-top kiss mould, a cherry with a stem
    cherry: (f) =>
      `<path ${S(SH.dark)} d="M30 17 C34 24 46 28 48.5 39 C50 46 48.5 51 43 51.5 L17 51.5 C11.5 51 10 46 11.5 39 C14 28 26 24 30 17 Z"/>` +
      `<path d="M16 33 C24 36 36 36 44 33 M13 42 C24 46 36 46 47 42" fill="none" stroke="#8a5640" stroke-width="2" stroke-linecap="round"/>` +
      gloss("M23.5 27.5 C21 29.5 19 31.5 17.6 34", GL.dark) +
      `<g transform="translate(0 3)"><path d="M30 11 C31 6 34 3 39 2" fill="none" stroke="${O}" stroke-width="2.2" stroke-linecap="round"/>` +
      `<circle ${S("#d9443c", 2.2)} cx="29" cy="13" r="6"/><circle cx="26.8" cy="11.3" r="1.5" fill="#f58b80"/></g>` +
      (f ? face(30, 44.5, true) : ""),
    // coffee bean: dark, low oval dome, a coffee bean on top
    coffee: (f) =>
      `<path ${S(SH.dark)} d="M8 48 C8 30 18 20 30 20 C42 20 52 30 52 48 Z"/>` +
      `<path d="M10 48 H50" stroke="#8a5640" stroke-width="2" stroke-linecap="round"/>` +
      gloss("M13.4 38 C13.8 33.5 15.8 29.6 19 26.8", GL.dark, [21.8, 24.6]) +
      `<path d="M38 30.5 C41 29.6 42.5 31.6 45.6 31" fill="none" stroke="#c99068" stroke-width="1.6" stroke-linecap="round"/>` +
      `<ellipse ${S("#b07a4c", 2)} cx="30" cy="26" rx="8.5" ry="5.6" transform="rotate(-12 30 26)"/>` +
      `<path d="M23 27.5 C27 24 32 28.5 37 24.5" fill="none" stroke="${O}" stroke-width="1.8" stroke-linecap="round"/>` +
      (f ? face(30, 39, true) : ""),
    // coconut: white ball rolled in coconut: a shaggy edge and flakes
    coconut: (f) =>
      `<path ${S(SH.white)} d="${ring(30, 32, 18.5, 1.8, 14)}"/>` +
      `<path d="M20 24 l3 1.5 M33 19 l2.5 -1.5 M40 27 l2.5 2 M18 34 l2 2.5 M41 38 l-1 2.8 M27 44 l3 0.5 M36 46 l2 -1.6 M26 22 l1.6 2.4 M46 31 l1.5 2.2 M14 28 l2.6 -0.8 M31.5 25.5 l2.4 1" stroke="#d9c59f" stroke-width="2" stroke-linecap="round"/>` +
      (f ? face(30, 33) : ""),
    // pistachio: dark, pyramid mould, the tip heaped with chopped pistachios: angular chunks of mixed sizes,
    // mostly pale green with a few yellow-tan insides and brown-skin bits
    pistachio: (f, k) => {
      const body = "M30 10 C32 10 33 11 34 13 L51 45 C52.5 48 51 50.5 47.5 50.5 H12.5 C9 50.5 7.5 48 9 45 L26 13 C27 11 28 10 30 10 Z";
      const G = "#bfdc8e", M = "#9cc766", Y = "#e6d290", B = "#9a5c3a";
      const chunks = [
        [M, "26.5,13.5 31,11 35,15 33,19.5 28,18.5"], [G, "21,23.5 25.5,20 29.5,23.5 27,28.5 21.5,28"], [G, "31,21 36.5,19.5 39,24.5 34.5,28 30.5,25.5"],
        [Y, "28.5,18.5 32.5,19 32,23 28.5,22.5"], [B, "24.5,17.5 27.5,16.5 27.5,20 24.5,20.5"], [M, "35,15.5 37.5,17 36.5,20 34,19"],
        [G, "16.5,30 20.5,26.5 24,29.5 20.5,33"], [Y, "38.5,27.5 42.5,28.5 41.5,32 37.5,31"], [M, "26,29.5 30.5,27.5 32.5,31.5 27.5,33"],
        [B, "33,28.5 36,28.5 35.5,31.5 32.5,31.5"], [G, "35.5,31 40,32.5 38,36 34.5,34"], [M, "21,33 24.5,32 25,35.5 21.5,35.5"],
        [G, "29,33.5 32,33 32.5,35.5 29.5,36"],
      ];
      return `<defs><clipPath id="ss-pi${k}"><path d="${body}"/></clipPath></defs>` +
        `<path d="${body}" fill="${SH.dark}"/>` +
        `<g clip-path="url(#ss-pi${k})" stroke="${O}" stroke-width="1.1" stroke-linejoin="round">` +
        chunks.map(([c, p]) => `<polygon points="${p}" fill="${c}"/>`).join("") + `</g>` +
        gloss("M41 31 L45.6 40", GL.dark) +
        `<path ${S("none")} d="${body}"/>` + (f ? face(30, 42, true) : "");
    },
    // hazelnut praline: milk, wide fluted rosette mould, a whole hazelnut sitting in the middle
    hazelnut: (f) =>
      `<path ${S(SH.milk)} d="${ring(30, 34, 19, 1.7, 11, 160, 0.82)}"/>` +
      `<path d="M14 34 C20 38 40 38 46 34" fill="none" stroke="#9a6236" stroke-width="1.6" stroke-linecap="round"/>` +
      `<path ${S("#d9a565", 2)} d="M30 14 C35.5 14.5 38.5 19 38 24 C37.5 28.5 34 31 30 31 C26 31 22.5 28.5 22 24 C21.5 19 24.5 14.5 30 14 Z"/>` +
      gloss("M13.2 34 C13.2 30.6 14.6 28 16.8 26.4", GL.milk) +
      `<ellipse cx="34.2" cy="24.6" rx="1.4" ry="2.4" fill="#f2c890" transform="rotate(20 34.2 24.6)"/>` +
      `<path ${S("#8a5636", 2)} d="M30 14 C35 14.5 37.5 17 38 20 C34 18.5 26 18.5 22 20 C22.5 17 25 14.5 30 14 Z"/>` +
      (f ? face(30, 41) : ""),
    // mint: dark, flat round disc, a mint leaf on top
    mint: (f) =>
      `<path ${S(SH.dark)} d="M9 27 V42 C9 47 18 50.5 30 50.5 C42 50.5 51 47 51 42 V27 Z"/>` +
      `<ellipse ${S("#74462f")} cx="30" cy="27" rx="21" ry="7.5"/>` +
      gloss("M12.4 32 V40", GL.dark) + gloss("M13.4 25.4 C14.8 23.6 17 22.4 19.6 21.8", "#a27257") +
      `<path ${S("#8fdcc0", 2)} d="M20 27 C23 19 33 17 41 21 C37 28 27 31 20 27 Z"/>` +
      `<path d="M22 26 C28 25 34 23 38.5 21.5" fill="none" stroke="#4fa585" stroke-width="1.5" stroke-linecap="round"/>` +
      (f ? face(30, 40, true) : ""),
    // candied orange: dark, short rounded mould, a candied orange slice standing on top
    orange: (f) =>
      `<path ${S(SH.dark)} d="M30 24 C42 24 49 31 49 39 C49 46.5 41 51 30 51 C19 51 11 46.5 11 39 C11 31 18 24 30 24 Z"/>` +
      gloss("M14.4 38 C14.6 34.6 16 32 18.4 30.2", GL.dark) +
      `<path ${S("#f39a3c", 2)} d="M18 26 A12 12 0 0 1 42 26 Z"/>` +
      `<path d="M21.5 24.5 A8.5 8.5 0 0 1 38.5 24.5" fill="none" stroke="#ffd27a" stroke-width="1.6"/>` +
      `<path d="M30 26 V17.5 M30 26 L24.5 19.5 M30 26 L35.5 19.5" stroke="#d9772a" stroke-width="1.4" stroke-linecap="round"/>` +
      (f ? face(30, 41, true) : ""),
    // cherry blossom: white, a five-petal sakura mould with a notch in each petal tip, a soft blush heart (draft)
    sakura: (f) => {
      let d = "";
      for (let i = 0; i <= 200; i++) {
        const t = (i / 200) * Math.PI * 2, u = t + Math.PI / 2, lobe = Math.pow(Math.abs(Math.cos(2.5 * u)), 0.55);
        const near = Math.min(...[0, 1, 2, 3, 4].map((j) => Math.abs(Math.atan2(Math.sin(t - (-Math.PI / 2 + j * 2 * Math.PI / 5)), Math.cos(t - (-Math.PI / 2 + j * 2 * Math.PI / 5))))));
        const r = 22.5 * (0.68 + 0.32 * lobe) - 3.2 * Math.exp(-Math.pow(near / 0.11, 2));
        d += (i ? " L" : "M") + (30 + Math.cos(t) * r).toFixed(1) + " " + (30.5 + Math.sin(t) * r).toFixed(1);
      }
      return `<path ${S(SH.white)} d="${d} Z"/>` +
        [0, 1, 2, 3, 4].map((j) => { const t = -Math.PI / 2 + j * 2 * Math.PI / 5; return `<path d="M${(30 + Math.cos(t) * 5).toFixed(1)} ${(25.5 + Math.sin(t) * 5).toFixed(1)} L${(30 + Math.cos(t) * 9).toFixed(1)} ${(25.5 + Math.sin(t) * 9).toFixed(1)}" stroke="#ecd3b4" stroke-width="1.5" stroke-linecap="round"/>`; }).join("") +
        `<circle cx="30" cy="25.5" r="4" fill="#f7c9cf" stroke="#e6a0ab" stroke-width="1.4"/>` +
        [0, 1, 2, 3, 4].map((j) => { const t = -Math.PI / 2 + (j + 0.5) * 2 * Math.PI / 5; return `<circle cx="${(30 + Math.cos(t) * 2.2).toFixed(1)}" cy="${(25.5 + Math.sin(t) * 2.2).toFixed(1)}" r=".8" fill="#d97f8e"/>`; }).join("") +
        (f ? face(30, 36.5, false, 0.82) : "");
    },
    // chestnut: dark, a plump chestnut with a little point on top and a pale nut-coloured bottom,
    // rolled in chopped hazelnuts so it is all fuzzy and a bit kooky (draft)
    chestnut: (f, k) => {
      let d = "";
      for (let i = 0; i <= 160; i++) {
        const t = (i / 160) * Math.PI * 2, x = Math.sin(t), y = -Math.cos(t);
        const tip = Math.pow(Math.max(0, y), 14) * 7, flat = y < -0.55 ? (y + 0.55) * 7 : 0, fuzz = 1.1 * Math.sin(t * 23) + 0.6 * Math.sin(t * 37);
        const r = 18 + tip + flat + fuzz;
        d += (i ? " L" : "M") + (30 + x * r * 1.08).toFixed(1) + " " + (32.5 + y * r * -0.92).toFixed(1);
      }
      const crumbs = [[22, 22, 20], [36, 20, -30], [17, 31, 50], [43, 30, -50], [27, 27, 0], [34, 27, 70], [14, 40, 30], [46, 39, -20], [30, 18, 10]];
      return `<defs><clipPath id="ss-cn${k}"><path d="${d} Z"/></clipPath></defs>` +
        `<path d="${d} Z" fill="${SH.dark}"/>` +
        `<g clip-path="url(#ss-cn${k})"><path d="M0 44.5 Q30 41 60 44.5 V60 H0 Z" fill="#c9965e"/>` +
        crumbs.map(([x, y, r]) => `<path d="M-2.2 .8 L-1 -1.8 L1.9 -1.2 L2.1 1.4 Z" fill="#a8774b" transform="translate(${x} ${y}) rotate(${r})"/>`).join("") + `</g>` +
        `<path ${S("none")} d="${d} Z"/>` + (f ? face(30, 36, true) : "");
    },
    // peppermint bark: a broken shard, dark chocolate underneath, white chocolate on top, crushed peppermint candy (draft)
    bark: (f, k) => {
      const body = "M9 24 L27 19 L45 16 L52 27 L50 47 L30 49.5 L11 47 L8 35 Z";
      // crushed peppermint: solid red pieces and white pieces with a red stripe, each with a thin outline
      const bits = [[15.5, 25, 15, 0], [24, 22.5, -20, 1], [33, 21, 40, 0], [42, 20.5, -10, 1], [47.5, 27, 60, 0], [21, 29.5, 80, 1], [38.5, 27.5, 25, 1], [29.5, 28, -35, 0]];
      return `<defs><clipPath id="ss-pb${k}"><path d="${body}"/></clipPath></defs>` +
        `<path d="${body}" fill="${SH.dark}"/>` +
        `<g clip-path="url(#ss-pb${k})"><path d="M0 0 H60 V33 Q45 36 30 33.5 Q15 31 0 34 Z" fill="${SH.white}"/>` +
        bits.map(([x, y, r, w]) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M-3.2 -2 L2.8 -2.8 L3.4 2.2 L-2.4 3 Z" fill="${w ? "#fffaf2" : "#d93a42"}" stroke="${O}" stroke-width="1.1" stroke-linejoin="round"/>` + (w ? `<path d="M-1.6 -2.2 L-0.4 2.6 M1.2 -2.5 L2.2 2.3" stroke="#d93a42" stroke-width="1.3"/>` : "") + `</g>`).join("") + `</g>` +
        `<path ${S("none")} d="${body}"/>` + (f ? face(30, 41.5, true) : "");
    },
    // cocoa truffle: dark, a hand-rolled round truffle (a little lumpy), with soft cocoa powder settled on top
    truffle: (f, k) => {
      const d = ring(30, 32.5, 17.5, 0.9, 5, 120);
      return `<defs><clipPath id="ss-tf${k}"><path d="${d}"/></clipPath></defs>` +
        `<path d="${d}" fill="${SH.dark}"/>` +
        `<g clip-path="url(#ss-tf${k})"><path d="M8 27 C14 22 19 25 24 22.5 C29 20 33 24 38 21.5 C43 19 47 24 52 25 V0 H8 Z" fill="#8f5d3d"/>` +
        [[18, 28.5], [24, 27], [37, 26.5], [43, 29], [30, 26.8], [21, 31.5], [40, 31.8], [14.5, 33]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".75" fill="#a87a58"/>`).join("") + `</g>` +
        `<path ${S("none")} d="${d}"/>` +
        `<path d="M27 16.6 L31.6 14.4 L35.4 16 L34.6 19.4 L30.4 20.6 L27.6 19.4 Z" fill="#f4c443" stroke="${O}" stroke-width="1.1" stroke-linejoin="round"/><path d="M29.6 16.8 L32.6 16.2" stroke="#fbe7a0" stroke-width="1.2" stroke-linecap="round"/>` + (f ? face(30, 37, true) : "");
    },
    // maple cream: maple sugar cream in a chubby milk chocolate maple leaf
    maple: (f) =>
      `<path ${S(SH.milk)} d="M30 7.5 L35 15.5 L39.5 13 L39.5 21 L49.5 18.5 L46.5 26.5 L50.5 29 L43 36.5 L44.5 41 L33.5 40 L30 45.5 L26.5 40 L15.5 41 L17 36.5 L9.5 29 L13.5 26.5 L10.5 18.5 L20.5 21 L20.5 13 L25 15.5 Z"/>` +
      gloss("M16.4 27.6 L20.4 25", GL.milk) +
      `<path d="M30 13 V20 M43.5 22.5 L39 25.5 M16.5 22.5 L21 25.5" stroke="#9a6236" stroke-width="1.6" stroke-linecap="round"/>` +
      (f ? face(30, 30) : ""),
    // vanilla bean: a wide white chocolate pillow, speckled all over with tiny vanilla seeds, a vanilla pod laid along the top
    vanilla: (f) => {
      const flecks = [[15, 33], [19, 30.5], [24, 34], [29, 31], [35, 33.5], [40, 30.5], [45, 33], [13.5, 39], [46.5, 39.5], [14.5, 45], [20, 46.5], [26, 47.5], [33, 47.5], [39.5, 46.5], [45.5, 44.5], [16.5, 36], [43, 36.5]];
      return `<rect ${S(SH.white)} x="8.5" y="27" width="43" height="23" rx="9"/>` +
        `<path d="M14 30.5 C22 29 38 29 46 30.5" fill="none" stroke="#e8d6b0" stroke-width="1.6" stroke-linecap="round"/>` +
        flecks.map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".65" fill="#4a2c1c"/>`).join("") +
        gloss("M11.6 42 C11.4 38.6 11.8 35.6 13.2 33.4", GL.white) +
        `<path ${S("#4a2c1c", 1.8)} d="M17 24.6 C24 22 34 21 42 21.4 C44 21.5 44.4 23.2 42.6 23.6 C34 23.8 25 24.8 18.5 26.4 C16.5 26.8 15.8 25.3 17 24.6 Z"/>` +
        `<path d="M43.5 22.3 C46.5 21.5 47.5 19 46 17.5" fill="none" stroke="${O}" stroke-width="1.8" stroke-linecap="round"/>` +
        (f ? face(30, 39) : "");
    },
  };
  const NAMES = { caramel: "Salted caramel", pbcup: "Peanut butter cup", rose: "Rose water", cherry: "Cherry cordial",
    coffee: "Coffee bean", coconut: "Coconut snow", pistachio: "Pistachio", hazelnut: "Hazelnut praline",
    mint: "Mint leaf", orange: "Candied orange", sakura: "Cherry blossom", chestnut: "Chestnut crunch", bark: "Peppermint bark", truffle: "Cocoa truffle",
    maple: "Maple cream", vanilla: "Vanilla bean" };
  // every chocolate: the game picks each box's flavours from all of them, and the menu shows them all
  const ALL = Object.keys(D);
  const KINDS = ALL;
  // how far to lift each drawing so every chocolate's base rests at the same height (y 47),
  // just below the middle of its doily, with the frill showing in front
  const SEAT = { caramel: -2, pbcup: -3, rose: -4, cherry: -4.5, coffee: -1, coconut: -4, pistachio: -3.5, hazelnut: -3.8, mint: -3.5, orange: -4, sakura: -3, chestnut: -0.6, bark: -2.5, truffle: -1.5,
    maple: 1.5, vanilla: -3 };
  const seat = (kind, body) => `<g transform="translate(0 ${SEAT[kind] || 0})">${body}</g>`;
  function svg(kind, o = {}) {
    const k = ++uid, s = o.size || 40;
    return `<svg viewBox="0 0 60 60" width="${s}" height="${s}" role="img" aria-label="${NAMES[kind]}">${seat(kind, D[kind](!!o.face, k))}</svg>`;
  }
  // the drawing alone (no <svg> wrapper), in the 60 x 60 box, for placing inside another drawing
  const inner = (kind, face) => seat(kind, D[kind](!!face, ++uid));
  return { svg, inner, KINDS, ALL, NAMES };
})();
