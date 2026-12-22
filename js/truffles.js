/* Sweet Sleuth chocolates, drawn in house style (flat fills, #7a4e32 outline). TRUF.svg(kind, {face, size}) -> <svg> string, 60 x 60 box.
   Every flavour has its own mould silhouette AND its own shell (white / milk / dark), so it reads without colour. */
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
  };
  const NAMES = { caramel: "Salted caramel", pbcup: "Peanut butter cup", rose: "Rose water", cherry: "Cherry cordial",
    coffee: "Coffee bean", coconut: "Coconut snow", pistachio: "Pistachio", hazelnut: "Hazelnut praline",
    mint: "Mint leaf", orange: "Candied orange" };
  const KINDS = Object.keys(D);
  // how far to lift each drawing so every chocolate's base rests at the same height (y 47),
  // just below the middle of its doily, with the frill showing in front
  const SEAT = { caramel: -2, pbcup: -3, rose: -4, cherry: -4.5, coffee: -1, coconut: -4, pistachio: -3.5, hazelnut: -3.8, mint: -3.5, orange: -4 };
  const seat = (kind, body) => `<g transform="translate(0 ${SEAT[kind] || 0})">${body}</g>`;
  function svg(kind, o = {}) {
    const k = ++uid, s = o.size || 40;
    return `<svg viewBox="0 0 60 60" width="${s}" height="${s}" role="img" aria-label="${NAMES[kind]}">${seat(kind, D[kind](!!o.face, k))}</svg>`;
  }
  // the drawing alone (no <svg> wrapper), in the 60 x 60 box, for placing inside another drawing
  const inner = (kind, face) => seat(kind, D[kind](!!face, ++uid));
  return { svg, inner, KINDS, NAMES };
})();
