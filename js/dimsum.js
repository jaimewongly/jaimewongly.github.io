/* Dim Sums: the food, drawn in house style (flat fills, #7a4e32 outline, little faces).
   DIMSUM.svg(kind, opts) -> an <svg> string in a 60 x 60 box. Kinds: hargow, siumai, bao, tart, lomaigai, steamer.
   opts: { face: true|false, id: unique suffix for clip ids } */
window.DIMSUM = (function () {
  "use strict";
  const O = "#7a4e32";
  let uid = 0;
  const S = (f, w = 2.6) => `fill="${f}" stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const face = (cx, cy, s = 1) =>
    `<circle cx="${cx - 6 * s}" cy="${cy}" r="${1.9 * s}" fill="${O}"/><circle cx="${cx + 6 * s}" cy="${cy}" r="${1.9 * s}" fill="${O}"/>` +
    `<ellipse cx="${cx - 10.5 * s}" cy="${cy + 3.6 * s}" rx="${2.8 * s}" ry="${1.7 * s}" fill="#ffb0c0"/><ellipse cx="${cx + 10.5 * s}" cy="${cy + 3.6 * s}" rx="${2.8 * s}" ry="${1.7 * s}" fill="#ffb0c0"/>` +
    `<path d="M${cx - 2.2 * s} ${cy + 2.4 * s} Q${cx} ${cy + 4.6 * s} ${cx + 2.2 * s} ${cy + 2.4 * s}" fill="none" stroke="${O}" stroke-width="${1.5 * s}" stroke-linecap="round"/>`;

  const D = {
    // har gow: a tulip-shaped see-through dumpling, pleats folding up to a point, a pink shrimp inside
    hargow: (f, k) => {
      const body = "M30 12 C24 16 15 22 12 32 C9 43 17 50 30 50 C43 50 51 43 48 32 C45 22 36 16 30 12 Z";
      return `<defs><clipPath id="hg${k}"><path d="${body}"/></clipPath></defs>` +
        `<path ${S("#f6f2e4")} d="${body}"/>` +
        `<g clip-path="url(#hg${k})"><path d="M14 44 C14 34 22 28 31 29 C40 30 46 36 46 44 C40 40 34 39 29 40 C24 41 20 44 14 44 Z" fill="#ffc9ae"/><path d="M21 34 Q24 38 22 42 M27 31 Q30 36 28 41 M33 31 Q36 35 35 40 M39 33 Q42 37 41 41" fill="none" stroke="#f5b394" stroke-width="1.5" stroke-linecap="round"/></g>` +
        `<path d="M30 12 C27 18 26 23 27 28 M30 12 C24 19 19 25 18 31 M30 12 C34 18 35 23 34 28 M30 12 C36 19 41 25 42 31" fill="none" stroke="${O}" stroke-width="1.9" stroke-linecap="round"/>` +
        `<path ${S("none")} d="${body}"/>` + (f ? face(30, 40, 0.85) : "");
    },
    // siu mai: an open yellow wrapper round pork filling, frilled edge standing up, a dot of orange roe on top
    // siu mai: an open yellow wrapper round pork filling. The frilled top is one scalloped ring,
    // so the back (behind the pork) and the front (over the cup) join up at the sides. A dot of roe on top.
    siumai: (f) => {
      let ring = "";
      for (let i = 0; i <= 140; i++) { const t = (i / 140) * Math.PI * 2, k = 0.88 + 0.16 * Math.abs(Math.sin(t * 7)); ring += (i ? " L" : "M") + (30 + Math.cos(t) * 15.6 * k).toFixed(1) + " " + (22 + Math.sin(t) * 7.4 * k).toFixed(1); }
      return `<path ${S("#ffd86b")} d="M14 23 L12 46 C12 52 48 52 48 46 L46 23 Z"/>` +
        `<path ${S("#ffd86b", 2.2)} d="${ring} Z"/>` +
        `<ellipse ${S("#e9a27c", 2.2)} cx="30" cy="21.5" rx="11" ry="3.8"/>` +
        `<circle ${S("#ff8a3d", 2)} cx="30" cy="18" r="4"/>` + (f ? face(30, 39, 0.85) : "");
    },
    // baked char siu bao: a golden bun, glossy dark-gold egg-washed top over a paler base, a red dot on top
    bao: (f, k) => {
      const body = "M8 40 C6 24 18 13 30 13 C42 13 54 24 52 40 C50 50 10 50 8 40 Z";
      return `<defs><clipPath id="bo${k}"><path d="${body}"/></clipPath></defs>` +
        `<path d="${body}" fill="#f0cf96"/>` +
        `<g clip-path="url(#bo${k})"><path d="M0 0 H60 V31 C50 36 40 33 30 35 C20 37 10 33 0 31 Z" fill="#b98250"/>` +
        `<path d="M15 24 Q19 17 26 16" fill="none" stroke="#d9ac7c" stroke-width="3.2" stroke-linecap="round"/></g>` +
        `<path ${S("none")} d="${body}"/>` +
        `<circle cx="30" cy="20" r="2.8" fill="#d9443c"/>` + (f ? face(30, 41, 0.85) : "");
    },
    // egg tart: a crimped pastry rim round glossy custard, fluted sides
    tart: (f) => {
      let rim = "";
      for (let i = 0; i <= 96; i++) { const t = (i / 96) * Math.PI * 2, r = 1 + 0.07 * Math.abs(Math.cos(t * 9)); rim += (i ? " L" : "M") + (30 + Math.cos(t) * 23 * r).toFixed(1) + " " + (24 + Math.sin(t) * 8.5 * r).toFixed(1); }
      return `<path ${S("#e9b46a")} d="M8 25 L13 46 C14 51 46 51 47 46 L52 25 Z"/>` +
        `<path d="M16 34 V43.5 M23 35 V45.5 M30 35 V46 M37 35 V45.5 M44 34 V43.5" stroke="#d39a52" stroke-width="1.6" stroke-linecap="round"/>` +
        `<path ${S("#f0c47e")} d="${rim} Z"/>` +
        `<ellipse ${S("#ffd34e", 2.2)} cx="30" cy="24" rx="16.5" ry="5.2"/>` +
        `<path d="M19 22.5 Q23 20.2 28 20.2" fill="none" stroke="#fff3c0" stroke-width="2.2" stroke-linecap="round"/><circle cx="35" cy="21.6" r="1.1" fill="#fff3c0"/>` +
        (f ? face(30, 40, 0.8) : "");
    },
    // lo mai gai: sticky rice wrapped in a lotus leaf, tied with string
    lomaigai: (f) =>
      `<path ${S("#8fbf6a")} d="M8 26 C8 20 12 16 18 16 H42 C48 16 52 20 52 26 V40 C52 46 48 50 42 50 H18 C12 50 8 46 8 40 Z"/>` +
      `<path d="M30 19.5 V46.5 M30 26 L18 20.5 M30 34 L13 28 M30 26 L42 20.5 M30 34 L47 28 M30 41 L14 36.5 M30 41 L46 36.5 M30 46 L19 43.5 M30 46 L41 43.5" stroke="#6a9a4c" stroke-width="1.6" stroke-linecap="round" fill="none"/>` +
      `<path d="M8 33 H52" stroke="${O}" stroke-width="5" stroke-linecap="round"/><path d="M8 33 H52" stroke="#f3dfb5" stroke-width="2.4" stroke-linecap="round"/>` +
      `<path ${S("#f3dfb5", 2)} d="M30 33 l-7 -6 q-2 6 0 9 Z M30 33 l7 -6 q2 6 0 9 Z"/>` + (f ? face(30, 42, 0.75) : ""),
    // sesame ball (jin deui): a golden fried ball covered in sesame seeds, a little shine
    sesame: (f) => {
      const seeds = [[30, 15, 0], [40, 20, -30], [14, 30, 60], [46, 31, -60], [24, 26, 20], [36, 26, -20], [17, 41, 80], [43, 42, -80], [30, 24, 0], [23, 47, 30], [37, 47, -30], [30, 49, 90]];
      return `<circle ${S("#e7a24a")} cx="30" cy="32" r="20"/>` +
        seeds.map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="2.1" ry="1.1" fill="#fff3d6" transform="rotate(${r} ${x} ${y})"/>`).join("") +
        `<path d="M17 25 Q20 18 27 16" fill="none" stroke="#f6c97c" stroke-width="3" stroke-linecap="round"/>` + (f ? face(30, 36, 0.85) : "");
    },
    // xiao long bao: a soup dumpling, pleats swirling up to a little twisted knot
    xlb: (f) =>
      `<path ${S("#fbf6ea")} d="M7 42 C7 30 17 20 30 18 C43 20 53 30 53 42 C49 50 11 50 7 42 Z"/>` +
      `<path d="M30 18 C24 22 18 28 15 36 M30 18 C27 23 25 29 24 35 M30 18 C33 23 35 29 36 35 M30 18 C36 22 42 28 45 36" fill="none" stroke="#d9cbb4" stroke-width="1.8" stroke-linecap="round"/>` +
      `<path ${S("#fbf6ea", 2.2)} d="M25 19 C25 13 35 13 35 19 C33 21 27 21 25 19 Z"/><path d="M27 16 Q30 13 33 16" fill="none" stroke="${O}" stroke-width="1.6" stroke-linecap="round"/>` +
      (f ? face(30, 38, 0.85) : ""),
    // ---- candidates (not yet in the game's mix; Jaime is choosing) ----
    // turnip cake A (lo bak go): a pan-fried block, golden seared top, little bits of sausage inside
    turnip: (f) =>
      `<path ${S("#f4e6c8")} d="M10 24 L50 24 L50 46 Q50 49 47 49 H13 Q10 49 10 46 Z"/>` +
      `<path ${S("#e2a957")} d="M10 24 L16 16 H54 L50 24 Z"/><path ${S("#e2a957")} d="M50 24 L54 16 V40 L50 46 Z"/>` +
      `<circle cx="16" cy="30" r="1.4" fill="#c9553f"/><circle cx="44" cy="31" r="1.4" fill="#c9553f"/><circle cx="20" cy="44" r="1.2" fill="#8fbf6a"/><circle cx="41" cy="44" r="1.3" fill="#c9553f"/>` +
      `<path d="M22 19.5 H30 M35 19.5 H44" stroke="#f3c983" stroke-width="2" stroke-linecap="round"/>` + (f ? face(30, 37, 0.8) : ""),
    // mango pudding: turned out of a fluted mould: a round top, ridges running down, a little shine on the side
    mango: (f, k) => {
      const body = "M11 46 C11 36 14 26 19 20 C22 17 38 17 41 20 C46 26 49 36 49 46 Z";
      return `<ellipse ${S("#fffaf0", 2.2)} cx="30" cy="47" rx="23" ry="5"/>` +
        `<defs><clipPath id="mg${k}"><path d="${body}"/></clipPath></defs>` +
        `<path d="${body}" fill="#ffb347"/>` +
        `<g clip-path="url(#mg${k})"><path d="M22 21 C19 30 17 38 16 47 M26 22 C25 31 24 39 24 47 M34 22 C35 31 36 39 36 47 M38 21 C41 30 43 38 44 47" fill="none" stroke="#f09a2e" stroke-width="1.8" stroke-linecap="round"/></g>` +
        `<ellipse ${S("#ffc165", 2)} cx="30" cy="20" rx="10.5" ry="3.4"/>` +
        `<path ${S("none")} d="${body}"/>` +
        `<path d="M15.5 40 Q15.5 33 17.5 28" fill="none" stroke="#ffd79a" stroke-width="2.6" stroke-linecap="round"/>` + (f ? face(30, 36, 0.85) : "");
    },
    // turnip cake B: a flat front-facing slice, golden seared top band, bits of sausage and spring onion
    turnip2: (f, k) => {
      const body = "M9 22 Q9 18 13 18 H47 Q51 18 51 22 V44 Q51 48 47 48 H13 Q9 48 9 44 Z";
      return `<defs><clipPath id="tc${k}"><path d="${body}"/></clipPath></defs>` +
        `<path d="${body}" fill="#f4e6c8"/>` +
        `<g clip-path="url(#tc${k})"><path d="M0 0 H60 V25 Q45 27 30 25 Q15 23 0 25 Z" fill="#e2a957"/>` +
        `<path d="M0 48 H60 V44 Q45 46 30 44 Q15 42 0 44 Z" fill="#ecc489"/></g>` +
        `<path d="M15 21 H24 M33 21 H42" stroke="#f3c983" stroke-width="2" stroke-linecap="round"/>` +
        `<rect x="14" y="31" width="3.2" height="2.4" rx="1" fill="#c9553f"/><rect x="43" y="32" width="3.2" height="2.4" rx="1" fill="#c9553f"/><circle cx="19" cy="39" r="1.3" fill="#8fbf6a"/><circle cx="41" cy="40" r="1.3" fill="#8fbf6a"/>` +
        `<path ${S("none")} d="${body}"/>` + (f ? face(30, 35, 0.8) : "");
    },
    // a bamboo steamer with its lid: slats sit under the band
    steamer: () =>
      `<path ${S("#e8c48a")} d="M6 32 H54 V48 Q54 52 50 52 H10 Q6 52 6 48 Z"/>` +
      `<path d="M16 33.5 V50.5 M30 33.5 V50.5 M44 33.5 V50.5" stroke="#c9985a" stroke-width="1.6"/>` +
      `<path d="M6 42 H54" stroke="${O}" stroke-width="2.2"/>` +
      `<path ${S("#f2d6a2")} d="M4 32 Q30 10 56 32 Z"/><path d="M19 26.6 Q30 21.6 41 26.6" stroke="#c9985a" stroke-width="1.6" fill="none" stroke-linecap="round"/>` +
      `<rect ${S("#e8c48a", 2.2)} x="25" y="15" width="10" height="5" rx="2.5"/>`,
  };
  return {
    kinds: ["hargow", "siumai", "bao", "tart", "lomaigai", "xlb", "sesame"],
    candidates: ["mango", "turnip", "turnip2"],
    names: { hargow: "har gow", siumai: "siu mai", bao: "char siu bao", tart: "egg tart", lomaigai: "lo mai gai", steamer: "steamer", sesame: "sesame ball", xlb: "xiao long bao", turnip: "turnip cake A", turnip2: "turnip cake B", mango: "mango pudding" },
    svg(kind, o = {}) {
      const k = "d" + ++uid;
      return `<svg viewBox="0 0 60 60" aria-hidden="true">${D[kind](o.face !== false, k)}</svg>`;
    },
    inner(kind, o = {}) { return D[kind](o.face !== false, "d" + ++uid); },
  };
})();
