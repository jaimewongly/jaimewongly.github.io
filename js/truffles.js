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
      `<ellipse ${S("#f6d59a", 1.8)} cx="30" cy="19.5" rx="5.5" ry="3.8"/><path d="M30 16.5 V22.5" stroke="#d9a565" stroke-width="1.3" stroke-linecap="round"/>` +
      (f ? face(30, 38) : ""),
    // rose water: white, heart mould with a small moulded heart in the middle (always fully showing, the face inside it),
    // and a painted rose with two leaves nestled in the top dip (Jaime's pick, round 5 option 1)
    rose: (f) => {
      const H = "M30 51 C15 42 8 34 8 24 C8 16 14 11 20.5 11 C25 11 28 14 30 18 C32 14 35 11 39.5 11 C46 11 52 16 52 24 C52 34 45 42 30 51 Z";
      return `<path ${S(SH.white)} d="${H}"/>` +
        `<path d="${H}" fill="none" stroke="#d9c59f" stroke-width="1.8" stroke-linejoin="round" transform="translate(30 32) scale(0.5) translate(-30 -31)" vector-effect="non-scaling-stroke"/>` +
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
      `<g transform="translate(0 3)"><path d="M30 11 C31 6 34 3 39 2" fill="none" stroke="${O}" stroke-width="2.2" stroke-linecap="round"/>` +
      `<circle ${S("#d9443c", 2.2)} cx="29" cy="13" r="6"/><circle cx="26.8" cy="11.3" r="1.5" fill="#f58b80"/></g>` +
      (f ? face(30, 44.5, true) : ""),
    // coffee bean: dark, low oval dome, a coffee bean on top
    coffee: (f) =>
      `<path ${S(SH.dark)} d="M8 48 C8 30 18 20 30 20 C42 20 52 30 52 48 Z"/>` +
      `<path d="M10 48 H50" stroke="#8a5640" stroke-width="2" stroke-linecap="round"/>` +
      `<ellipse ${S("#b07a4c", 2)} cx="30" cy="26" rx="8.5" ry="5.6" transform="rotate(-12 30 26)"/>` +
      `<path d="M23 27.5 C27 24 32 28.5 37 24.5" fill="none" stroke="${O}" stroke-width="1.8" stroke-linecap="round"/>` +
      (f ? face(30, 39, true) : ""),
    // coconut: white ball rolled in coconut: a shaggy edge and flakes
    coconut: (f) =>
      `<path ${S(SH.white)} d="${ring(30, 32, 18.5, 1.8, 14)}"/>` +
      `<path d="M20 24 l3 1.5 M33 19 l2.5 -1.5 M40 27 l2.5 2 M18 34 l2 2.5 M41 38 l-1 2.8 M27 44 l3 0.5 M36 46 l2 -1.6 M26 22 l1.6 2.4" stroke="#d9c59f" stroke-width="2" stroke-linecap="round"/>` +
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
        `<path ${S("none")} d="${body}"/>` + (f ? face(30, 42, true) : "");
    },
    // hazelnut praline: milk, wide fluted rosette mould, a whole hazelnut sitting in the middle
    hazelnut: (f) =>
      `<path ${S(SH.milk)} d="${ring(30, 34, 19, 1.7, 11, 160, 0.82)}"/>` +
      `<path d="M14 34 C20 38 40 38 46 34" fill="none" stroke="#9a6236" stroke-width="1.6" stroke-linecap="round"/>` +
      `<path ${S("#d9a565", 2)} d="M30 14 C35.5 14.5 38.5 19 38 24 C37.5 28.5 34 31 30 31 C26 31 22.5 28.5 22 24 C21.5 19 24.5 14.5 30 14 Z"/>` +
      `<path ${S("#8a5636", 2)} d="M30 14 C35 14.5 37.5 17 38 20 C34 18.5 26 18.5 22 20 C22.5 17 25 14.5 30 14 Z"/>` +
      (f ? face(30, 41) : ""),
    // mint: dark, flat round disc, a mint leaf on top
    mint: (f) =>
      `<path ${S(SH.dark)} d="M9 27 V42 C9 47 18 50.5 30 50.5 C42 50.5 51 47 51 42 V27 Z"/>` +
      `<ellipse ${S("#74462f")} cx="30" cy="27" rx="21" ry="7.5"/>` +
      `<path ${S("#8fdcc0", 2)} d="M20 27 C23 19 33 17 41 21 C37 28 27 31 20 27 Z"/>` +
      `<path d="M22 26 C28 25 34 23 38.5 21.5" fill="none" stroke="#4fa585" stroke-width="1.5" stroke-linecap="round"/>` +
      (f ? face(30, 40, true) : ""),
    // candied orange: dark, short rounded mould, a candied orange slice standing on top
    orange: (f) =>
      `<path ${S(SH.dark)} d="M30 24 C42 24 49 31 49 39 C49 46.5 41 51 30 51 C19 51 11 46.5 11 39 C11 31 18 24 30 24 Z"/>` +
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
        `<g clip-path="url(#ss-tf${k})"><path d="M8 27 C14 22 19 25 24 22.5 C29 20 33 24 38 21.5 C43 19 47 24 52 25 V0 H8 Z" fill="#8f5d3d"/></g>` +
        `<path ${S("none")} d="${d}"/>` + (f ? face(30, 37, true) : "");
    },
    // dipped strawberry: a fresh strawberry, its bottom half dipped in dark chocolate, green leaves on top
    strawberry: (f, k) => {
      const body = "M30 51 C20 49.5 11 38 11 28 C11 19.5 19 15.5 30 15.5 C41 15.5 49 19.5 49 28 C49 38 40 49.5 30 51 Z";
      return `<defs><clipPath id="ss-sb${k}"><path d="${body}"/></clipPath></defs>` +
        `<path d="${body}" fill="#e0453f"/>` +
        `<g clip-path="url(#ss-sb${k})"><path d="M0 31 Q7.5 27.5 15 30.5 Q22.5 33.5 30 30.5 Q37.5 27.5 45 30.5 Q52.5 33.5 60 30.5 V60 H0 Z" fill="${SH.dark}"/>` +
        `<path d="M0 31 Q7.5 27.5 15 30.5 Q22.5 33.5 30 30.5 Q37.5 27.5 45 30.5 Q52.5 33.5 60 30.5" fill="none" stroke="${O}" stroke-width="1.6"/></g>` +
        [[19, 23], [25.5, 25.5], [35, 25.5], [41, 23], [15.5, 27.5], [44.5, 27.5], [30, 22.5]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="1" ry="1.5" fill="#ffd98a"/>`).join("") +
        `<path ${S("none")} d="${body}"/>` +
        `<path ${S("#8fbf6a", 1.8)} d="M30 18.5 L22 19 L25 14.5 L19.5 11.5 L26.5 11.5 L30 7.5 L33.5 11.5 L40.5 11.5 L35 14.5 L38 19 Z"/>` +
        `<path d="M30 10.5 C30 8.5 31 7.2 32.8 6.5" fill="none" stroke="${O}" stroke-width="2" stroke-linecap="round"/>` +
        (f ? face(30, 39.5, true) : "");
    },
    // gingerbread star: gingerbread spice ganache in a chubby milk chocolate star, its points piped with white icing
    ginger: (f) => {
      const pt = (i, r) => { const t = -Math.PI / 2 + i * Math.PI / 5; return [30 + Math.cos(t) * r, 31 + Math.sin(t) * r]; };
      const d = [...Array(10)].map((_, i) => pt(i, i % 2 ? 13.5 : 22.5)).map(([x, y], i) => (i ? "L" : "M") + x.toFixed(1) + " " + y.toFixed(1)).join(" ") + " Z";
      const ice = [0, 2, 4, 6, 8].map((i) => { const [a, b] = [pt(i - 0.17, 16.8), pt(i + 0.17, 16.8)], [cx, cy] = pt(i, 19.6); return `M${a[0].toFixed(1)} ${a[1].toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${b[0].toFixed(1)} ${b[1].toFixed(1)}`; }).join(" ");
      return `<path ${S(SH.milk, 2.6)} d="${d}"/>` +
        `<path d="${ice}" fill="none" stroke="#fffaf3" stroke-width="2" stroke-linecap="round"/>` +
        (f ? face(30, 32, false, 0.85) : "");
    },
    // honeycomb: a white chocolate hexagon, honey glaze dripping from the top and a little piece of honeycomb
    honey: (f, k) => {
      const body = "M50 32 L40 49.3 L20 49.3 L10 32 L20 14.7 L40 14.7 Z";
      const cell = (x, y) => { let d = ""; for (let i = 0; i < 6; i++) { const t = i * Math.PI / 3; d += (i ? " L" : "M") + (x + Math.cos(t) * 3.4).toFixed(2) + " " + (y + Math.sin(t) * 3.4).toFixed(2); } return `<path d="${d} Z" fill="#ffd27a" stroke="#c98a2a" stroke-width="1.2" stroke-linejoin="round"/>`; };
      return `<defs><clipPath id="ss-hn${k}"><path d="${body}"/></clipPath></defs>` +
        `<path d="${body}" fill="${SH.white}"/>` +
        `<g clip-path="url(#ss-hn${k})"><path d="M0 0 H60 V23 C47 23 47 25 46.5 27 C46 30 42.5 30 42.5 27 C42.5 24.5 41 24 37 24 C33 24 32.5 25 32.5 29 C32.5 33 28 33 28 29 C28 25.5 26 24 22 24 C18.5 24 18 25 18 26.5 C18 29 14.5 29 14.5 26.5 C14.5 24 12 23 0 23 Z" fill="#f2b552" stroke="${O}" stroke-width="1.4"/></g>` +
        `<path ${S("none")} d="${body}"/>` +
        cell(24.9, 18.5) + cell(30, 15.6) + cell(35.1, 18.5) + cell(30, 21.4) +
        (f ? face(30, 39) : "");
    },
    // matcha nama: a soft cube of white chocolate and green tea ganache, dusted all over in matcha
    matcha: (f) =>
      `<path ${S("#a3cc72")} d="M11 22 L18 14 L50 14 L43 22 Z"/>` +
      `<path ${S("#8fbb5c")} d="M43 22 L50 14 L50 42 L43 50 Z"/>` +
      `<path ${S("#c6df9e")} d="M11 22 H43 V50 H11 Z"/>` +
      [[19, 18], [26, 16.5], [33, 19], [40, 16.5], [45, 18.5], [23, 20.5], [46.5, 27], [46, 37], [47.5, 31]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".9" fill="#6f9e45"/>`).join("") +
      [[15, 26], [39, 27], [15.5, 46], [39.5, 45.5]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".9" fill="#8fbb5c"/>`).join("") +
      (f ? face(27, 35.5) : ""),
    // maple cream: maple sugar cream in a chubby milk chocolate maple leaf, with a little stem
    maple: (f) =>
      `<path d="M30 42 L30 50.5" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/>` +
      `<path ${S(SH.milk)} d="M30 7.5 L35 15.5 L39.5 13 L39.5 21 L49.5 18.5 L46.5 26.5 L50.5 29 L43 36.5 L44.5 41 L33.5 40 L30 45.5 L26.5 40 L15.5 41 L17 36.5 L9.5 29 L13.5 26.5 L10.5 18.5 L20.5 21 L20.5 13 L25 15.5 Z"/>` +
      `<path d="M30 13 V20 M43.5 22.5 L39 25.5 M16.5 22.5 L21 25.5" stroke="#9a6236" stroke-width="1.6" stroke-linecap="round"/>` +
      (f ? face(30, 30) : ""),
    // seashell praline: a marbled milk and white chocolate scallop shell, fanned out and ribbed, with its little hinge
    seashell: (f, k) => {
      const at = (deg, r) => [30 + Math.cos(deg * Math.PI / 180) * r, 46 + Math.sin(deg * Math.PI / 180) * r];
      let d = "";
      for (let i = 0; i <= 140; i++) { const a = 198 + 144 * i / 140, r = 23.5 + 2 * Math.abs(Math.sin((a - 198) / 144 * Math.PI * 8)); const [x, y] = at(a, r); d += (i ? " L" : "M") + x.toFixed(1) + " " + y.toFixed(1); }
      d += " L34 44.5 L26 44.5 Z";
      const ribs = [...Array(7)].map((_, j) => { const a = 198 + 144 * (j + 1) / 8, [x0, y0] = at(a, 15.5), [x1, y1] = at(a, 23.5); return `M${x0.toFixed(1)} ${y0.toFixed(1)} L${x1.toFixed(1)} ${y1.toFixed(1)}`; }).join(" ");
      return `<defs><clipPath id="ss-sh${k}"><path d="${d}"/></clipPath></defs>` +
        `<path d="${d}" fill="${SH.milk}"/>` +
        `<g clip-path="url(#ss-sh${k})"><path d="M2 32 C10 25 16 33 24 27 C31 22 34 30 42 25 C48 21 52 27 58 23" fill="none" stroke="${SH.white}" stroke-width="3.2" stroke-linecap="round"/>` +
        `<path d="M3 41 C8 37 12 42 17 39 M43 39 C48 42 52 37 57 41" fill="none" stroke="${SH.white}" stroke-width="2.6" stroke-linecap="round"/>` +
        `<path d="${ribs}" stroke="#9a6236" stroke-width="1.5" stroke-linecap="round"/></g>` +
        `<path ${S("none")} d="${d}"/>` +
        `<path ${S(SH.milk, 2.2)} d="M25 44 H35 L39 47 L37.5 50.5 H22.5 L21 47 Z"/>` +
        (f ? face(30, 36, false, 0.9) : "");
    },
    // gianduja: a hazelnut gianduja ingot (long and boat-shaped, with a ridge along the top), unwrapped from its
    // gold foil, which lies crinkled underneath
    gianduja: (f) =>
      `<path ${S("#e8c25a", 2)} d="M2.5 49.5 L5 43 L3.5 37.5 L10 38.5 L14 35 L20 38 L40 38 L46 35 L50 38.5 L56.5 37.5 L55 43 L57.5 49.5 Z"/>` +
      `<path d="M5.5 47.5 L9.5 42 M8 39.5 L12 41.5 M54.5 47.5 L50.5 42 M52 39.5 L48 41.5" stroke="#c79a35" stroke-width="1.3" stroke-linecap="round"/>` +
      `<path ${S(SH.milk)} d="M10 48 C11 41 16.5 30 20.5 26.5 C23 24.5 37 24.5 39.5 26.5 C43.5 30 49 41 50 48 Z"/>` +
      `<path d="M17.5 33 C24 30.5 36 30.5 42.5 33" fill="none" stroke="#9a6236" stroke-width="1.6" stroke-linecap="round"/>` +
      (f ? face(30, 40) : ""),
  };
  const NAMES = { caramel: "Salted caramel", pbcup: "Peanut butter cup", rose: "Rose water", cherry: "Cherry cordial",
    coffee: "Coffee bean", coconut: "Coconut snow", pistachio: "Pistachio", hazelnut: "Hazelnut praline",
    mint: "Mint leaf", orange: "Candied orange", sakura: "Cherry blossom", chestnut: "Chestnut crunch", bark: "Peppermint bark", truffle: "Cocoa truffle",
    strawberry: "Dipped strawberry", ginger: "Gingerbread star", honey: "Honeycomb", matcha: "Matcha nama", maple: "Maple cream", seashell: "Seashell praline", gianduja: "Gianduja" };
  // every chocolate: the game picks each box's flavours from all of them, and the menu shows them all
  const ALL = Object.keys(D);
  const KINDS = ALL;
  // how far to lift each drawing so every chocolate's base rests at the same height (y 47),
  // just below the middle of its doily, with the frill showing in front
  const SEAT = { caramel: -2, pbcup: -3, rose: -4, cherry: -4.5, coffee: -1, coconut: -4, pistachio: -3.5, hazelnut: -3.8, mint: -3.5, orange: -4, sakura: -3, chestnut: -0.6, bark: -2.5, truffle: -1.5,
    strawberry: -4, ginger: -2.3, honey: -2.3, matcha: -3, maple: -3.5, seashell: -3.4, gianduja: -2.3 };
  const seat = (kind, body) => `<g transform="translate(0 ${SEAT[kind] || 0})">${body}</g>`;
  function svg(kind, o = {}) {
    const k = ++uid, s = o.size || 40;
    return `<svg viewBox="0 0 60 60" width="${s}" height="${s}" role="img" aria-label="${NAMES[kind]}">${seat(kind, D[kind](!!o.face, k))}</svg>`;
  }
  // the drawing alone (no <svg> wrapper), in the 60 x 60 box, for placing inside another drawing
  const inner = (kind, face) => seat(kind, D[kind](!!face, ++uid));
  return { svg, inner, KINDS, ALL, NAMES };
})();
