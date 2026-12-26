/* Two by Two - tile art, drawn in the flat chibi house style shared by all the games:
 * one warm-brown outline (#7a4e32), dot eyes, pink cheeks, flat fills and smooth paths.
 * Each tile is drawn in a 100x100 box and scaled a little bigger up the chain, so it visibly grows.
 * FF_STICKERS.fish[i]() / FF_STICKERS.cupcake[i]() draw level i + 1 and return an image URL.
 * FF_STICKERS.mini(url) is the same picture with a thin outline, for the small icons
 * (the mode tabs and the fish tank / bakery row), where a full outline would swamp it.
 */

// ---------- cupcakes ----------
(function () {
  "use strict";
  const O = "#7a4e32", CH = "#ffb0c0", SW = 2.6;
  const f = (n) => (+n).toFixed(1);
  let uid = 0;

  // outlined part / inner detail (no outline)
  const P = (d, fill, w = SW, extra = "") => `<path d="${d}" fill="${fill}" stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"${extra}/>`;
  const D = (d, fill, extra = "") => `<path d="${d}" fill="${fill}"${extra}/>`;
  const L = (d, w = 2) => `<path d="${d}" fill="none" stroke="${O}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const dot = (x, y, r) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${O}"/>`;
  const cheek = (x, y, rx = 4.2) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(rx * 0.62)}" fill="${CH}"/>`;
  const smile = (x, y, w = 5) => L(`M${f(x - w / 2)} ${f(y)} Q${f(x)} ${f(y + w * 0.55)} ${f(x + w / 2)} ${f(y)}`);
  const wmouth = (x, y, w = 6) => L(`M${f(x - w / 2)} ${f(y)} Q${f(x - w / 4)} ${f(y + w * 0.45)} ${f(x)} ${f(y)} Q${f(x + w / 4)} ${f(y + w * 0.45)} ${f(x + w / 2)} ${f(y)}`);
  function star(x, y, r, fill, out = true, pts = 5) {
    let d = "";
    for (let i = 0; i < pts * 2; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / pts, rr = i % 2 ? r * 0.48 : r;
      d += (i ? "L" : "M") + f(x + rr * Math.cos(a)) + " " + f(y + rr * Math.sin(a));
    }
    return out ? P(d + "Z", fill, 2.2) : D(d + "Z", fill);
  }
  const sparkle = (x, y, r, col = "#fff") => {
    const k = r * 0.2;
    return D(`M${x} ${y - r} Q${x + k} ${y - k} ${x + r} ${y} Q${x + k} ${y + k} ${x} ${y + r} Q${x - k} ${y + k} ${x - r} ${y} Q${x - k} ${y - k} ${x} ${y - r} Z`, col);
  };
  const crown = (x, y, w, fill = "#ffd45e") => {
    const h = w * 0.6, l = x - w / 2, r = x + w / 2;
    return P(`M${f(l)} ${f(y)} L${f(l - 1.5)} ${f(y - h)} L${f(l + w * 0.27)} ${f(y - h * 0.45)} L${f(x)} ${f(y - h * 1.15)} L${f(r - w * 0.27)} ${f(y - h * 0.45)} L${f(r + 1.5)} ${f(y - h)} L${f(r)} ${f(y)} Z`, fill, 2.6) +
      D(`M${f(x - 2.2)} ${f(y - h * 0.35)} L${f(x)} ${f(y - h * 0.6)} L${f(x + 2.2)} ${f(y - h * 0.35)} L${f(x)} ${f(y - h * 0.1)} Z`, "#ff8fb4");
  };

  // Wrap a drawing so the chain grows (level 1 about 0.96x, the top about 1.29x; round 4 made every cake about 10% bigger) and
  // return an image URL. ext = the drawing's top and bottom (its topper and its case): a tall cake is shrunk just enough that its
  // candle, leaf or horn stays inside the box, and every cake is centred on its own height.
  function svg(inner, k, defs = "", ext = [8, 92]) {
    const [t0, t1] = ext;
    k = Math.min((0.9 + ((k - 0.56) / 0.39) * 0.2) * 1.17, 111 / (t1 - t0)).toFixed(3);
    const g = `<g transform="translate(50 43) scale(${k}) translate(-50 ${-(t0 + t1) / 2})">${inner}</g>`;
    const s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-7 -14 114 114"><defs>${defs}</defs>${g}</svg>`;
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(s);
  }
  const clip = (d) => { const id = "c" + (++uid); return [`<clipPath id="${id}"><path d="${d}"/></clipPath>`, `clip-path="url(#${id})"`]; };

  // ---------- cupcakes (round 4, Mr. Picky: bigger, two flat frosting tones, sprinkles ON the frosting, round chips) ----------
  // a full, rounded case that sits wider than the frosting's foot, so the cake looks baked in it; soft pleat panels and a rim
  function wrapper(fill, pleat, rim) {
    const d = "M23 60 L77 60 L70 88 Q50 92 30 88 Z", [cd, cp] = clip(d);
    let s = "";
    for (let i = 1; i < 6; i += 2) { const t = (i + 0.5) / 6, xt = 23 + 54 * t, xb = 30 + 40 * t; s += D(`M${f(xt - 4.5)} 60 L${f(xt + 4.5)} 60 L${f(xb + 3.4)} 92 L${f(xb - 3.4)} 92 Z`, pleat); }
    return { defs: cd, g: D(d, fill) + `<g ${cp}>${s}</g>` + P(d, "none") + P("M21 59.5 Q50 64 79 59.5 L79 63 Q50 67.5 21 63 Z", rim || pleat, 2.2) };
  }
  // soft-serve frosting: one silhouette with three rolls and a curl on top
  const SWIRL = "M19 60 C11 59 12 45 24 45 C19 35 29 28 38 31 C37 21 46 16 53 15 C56 14 58 12 58 8 C66 13 67 22 63 29 C72 28 81 36 77 45 C89 45 90 59 81 60 Z";
  const swirlLines = () => L("M24 45 Q50 54 76 45") + L("M38 31 Q50 38 63 29");
  // two flat tones on every roll: a deeper band at its foot and a light crescent near its top (no gloss, no glow)
  const tones = (hi, lo) => D("M10 60 Q50 66 90 60 L90 54 Q50 61 10 54 Z", lo) + D("M20 46 Q50 53 80 46 L80 42 Q50 48 20 42 Z", lo) + D("M33 32 Q50 37 66 30 L66 27 Q50 33 33 29 Z", lo) +
    `<path d="M20 52 Q24 48 30 48 M31 39 Q35 35 41 35 M44 24 Q47 20 52 20" fill="none" stroke="${hi}" stroke-width="3.2" stroke-linecap="round"/>`;
  const cface = (y, s = 1, mouth = "smile") => dot(42, y, 3.1 * s) + dot(58, y, 3.1 * s) + `<circle cx="43.1" cy="${f(y - 1.3)}" r="1" fill="#fff"/><circle cx="59.1" cy="${f(y - 1.3)}" r="1" fill="#fff"/>` +
    cheek(35.5, y + 5, 4 * s) + cheek(64.5, y + 5, 4 * s) + (mouth === "w" ? wmouth(50, y + 3, 6 * s) : smile(50, y + 2.8, 5.2 * s));
  // a cupcake: case, frosting (flat colour or one colour per roll), its two tones, things ON the frosting (clipped), toppers, face
  function cake({ wrap = "#ffd7a8", pleat = "#f5bd85", rim, icing, bands, hi = "rgba(255,255,255,.7)", lo = "rgba(122,78,50,.10)", k, top = "", on = "", extra = "", under = "", dy = 0, ty = 7 }) {
    const W = wrapper(wrap, pleat, rim), [cd, cp] = clip(SWIRL);
    // one colour per roll: the bottom roll, the middle roll, then the top roll and its curl (a fourth colour, if given, is the curl alone)
    const EDGE = [62, 46, 31, 16, -20];
    const fill = bands ? bands.map((c, i) => D(`M0 ${EDGE[i]} L100 ${EDGE[i]} L100 ${bands.length === 3 && i === 2 ? -20 : EDGE[i + 1]} L0 ${bands.length === 3 && i === 2 ? -20 : EDGE[i + 1]} Z`, c)).join("") : "";
    const s = under + W.g + D(SWIRL, bands ? bands[0] : icing) + `<g ${cp}>${fill}${tones(hi, lo)}${on}</g>` + P(SWIRL, "none") + swirlLines() + extra + top + cface(73);
    return svg(`<g transform="translate(0 ${dy})">${s}</g>`, k, W.defs + cd, [ty + dy, 93 + dy]);
  }
  // sprinkles sit on the frosting (they are drawn inside its clip), each with a hairline outline
  const sprinkles = (list) => list.map(([x, y, a, c]) => `<rect x="${f(x - 3.4)}" y="${f(y - 1.4)}" width="6.8" height="2.8" rx="1.4" fill="${c}" stroke="${O}" stroke-width="0.9" transform="rotate(${a} ${x} ${y})"/>`).join("");
  const SPOTS = [[28, 53, 20], [40, 50, -30], [54, 52, 40], [67, 50, -10], [74, 55, 60], [34, 41, 70], [47, 42, -50], [60, 40, 15], [42, 28, 10], [55, 30, -40], [50, 20, 60], [22, 56, -60]];
  const SPR = (cols, only) => sprinkles(SPOTS.filter((p, i) => !only || only.includes(i)).map(([x, y, a], i) => [x, y, a, cols[i % cols.length]]));
  const RAIN = ["#ff7f6b", "#5fb4f0", "#ffc83d", "#6fcf86", "#ff9fc2", "#b39cf0"];
  // round chocolate chips with a hairline outline
  const chips = (list, col = "#8a5a3c") => list.map(([x, y, r = 2.3]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${f(r * 0.8)}" fill="${col}" stroke="${O}" stroke-width="0.8"/>`).join("");
  const berry = (x, y, r, col) => P(`M${x - r} ${y} C${x - r} ${y - r * 1.25} ${x + r} ${y - r * 1.25} ${x + r} ${y} C${x + r} ${y + r * 1.15} ${x - r} ${y + r * 1.15} ${x - r} ${y} Z`, col, 2.4);
  // a blueberry with its little star-shaped crown and a light dot
  const blueberry = (x, y, r) => berry(x, y, r, "#5b78dc") + star(x, y - r * 0.15, r * 0.42, "#33479a", false) + `<circle cx="${f(x - r * 0.45)}" cy="${f(y - r * 0.5)}" r="${f(r * 0.2)}" fill="#c9d6ff"/>`;
  const cherry = (x, y, r = 6.5) => L(`M${x + 1} ${y - r + 1} Q${x + 3} ${y - r - 6} ${x + 8} ${y - r - 8}`, 2.4) + berry(x, y, r, "#ff6f8e") + sparkle(x - 2.2, y - 2.2, 1.9);
  const flower = (x, y, r, petal, mid) => [0, 1, 2, 3, 4].map((i) => { const a = (i / 5) * Math.PI * 2 - Math.PI / 2, px = f(x + Math.cos(a) * r), py = f(y + Math.sin(a) * r);
    return `<ellipse cx="${px}" cy="${py}" rx="${f(r * 0.8)}" ry="${f(r * 0.6)}" fill="${petal}" stroke="${O}" stroke-width="1.8" transform="rotate(${f((a * 180) / Math.PI)} ${px} ${py})"/>`; }).join("") +
    `<circle cx="${x}" cy="${y}" r="${f(r * 0.52)}" fill="${mid}" stroke="${O}" stroke-width="1.6"/>`;
  const MUFFIN = "M15 61 C10 54 15 45 24 45 C23 35 35 30 42 35 C46 26 60 25 63 34 C71 30 82 36 77 45 C86 46 90 56 85 61 Z";
  const DRIP = "M12 55 C13 49 18 47 24 47 C40 50 60 50 76 47 C82 47 87 49 88 55 C86 58 83 58 82 55 C81 61 76 61 75 55 C70 53 66 53 63 54 C63 61 56 62 56 55 C50 55 44 55 40 54 C40 60 33 60 33 54 C28 53 24 53 21 54 C20 59 14 59 12 55 Z";

  const cupcake = [
    // 1 Plain Muffin: a golden muffin top with round chocolate chips, no frosting yet
    () => { const W = wrapper("#ffe2b8", "#f6c98f", "#f9d3a0"), [cd, cp] = clip(MUFFIN);
      return svg(W.g + D(MUFFIN, "#f4c27c") + `<g ${cp}>${D("M10 61 Q50 67 90 61 L90 55 Q50 62 10 55 Z", "#e6aa5e")}<path d="M24 50 Q27 46 32 46 M46 38 Q49 34 54 34" fill="none" stroke="#fcdca6" stroke-width="3.2" stroke-linecap="round"/>${chips([[33, 52], [47, 43], [60, 52], [69, 44], [40, 57, 2], [55, 38, 2]])}</g>` +
        P(MUFFIN, "none") + L("M24 45 Q30 50 38 46") + L("M62 46 Q70 50 77 45") + cface(73), 0.56, W.defs + cd, [24, 93]); },
    // 2 Vanilla Swirl: butter-ivory frosting (deeper than its tile), vanilla-bean specks and a little vanilla blossom on the curl
    () => cake({ wrap: "#c9ecd9", pleat: "#a9dcc2", rim: "#b3e2ca", icing: "#fff0c4", hi: "#fffaf0", lo: "#f5dea0", k: 0.62, dy: 3,
      on: [[30, 52], [44, 49], [60, 51], [70, 48], [38, 40], [55, 38], [46, 27], [58, 25], [26, 56], [64, 42]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="1.3" ry="0.7" fill="#9b6a45" transform="rotate(30 ${x} ${y})"/>`).join(""),
      top: flower(58, 8, 5, "#fffaf3", "#ffd45e"), ty: -1 }),
    // 3 Strawberry Swirl
    () => cake({ wrap: "#fff3d6", pleat: "#f6dfae", rim: "#fbe9c2", icing: "#ffb1c1", hi: "#ffd6df", lo: "#f590a6", k: 0.66, dy: 5,
      top: P(`M46 6 C52 0 64 0 68 8 C70 16 62 24 56 25 C50 24 43 15 46 6 Z`, "#f2604a", 2.4) + P(`M50 5 L57 8 L64 4 L60 0 L57 3 L54 -1 Z`, "#7cc46a", 2) +
        [[52, 12], [60, 11], [56, 18], [63, 16], [50, 18]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="1.1" ry="1.5" fill="#fff3d6"/>`).join(""), ty: -2 }),
    // 4 Sprinkle Swirl: twelve sprinkles in six colours, all on the frosting
    () => cake({ wrap: "#d8f2ff", pleat: "#b9e3fa", rim: "#c6eafc", icing: "#fffaf0", hi: "#ffffff", lo: "#f0e2c8", k: 0.7, on: SPR(RAIN) }),
    // 5 Cherry Top: cherry-cream frosting (pale pink, so it is not one more white cake) and a cherry
    () => cake({ wrap: "#ffb3a3", pleat: "#f58f7c", rim: "#ffa190", icing: "#ffe3e6", hi: "#fff5f6", lo: "#f7c2c8", k: 0.74, dy: 5, top: cherry(55, 14), ty: -2 }),
    // 6 Chocolate Swirl: a cream drizzle with two drips, and a wafer
    () => cake({ wrap: "#fff1c9", pleat: "#f3dc98", rim: "#f8e6b0", icing: "#b97a56", hi: "#d29a74", lo: "#9c6040", k: 0.78, dy: 4,
      ty: 1, under: P(`M60 26 L70 2 L77 5 L67 29 Z`, "#f4c27c", 2.4) + L(`M66 14 L72 16.5 M63 21 L69 23.5 M69 7 L75 9.5`, 1.6),
      on: `<path d="M18 52 Q26 56 34 53 Q42 50 50 54 Q58 57 66 53 Q74 50 82 53" fill="none" stroke="#fffaf3" stroke-width="3.2" stroke-linecap="round"/>` +
        `<path d="M40.5 52 C40 56 41 60 43 60 C45 60 46 56 45.5 53 Z M62.5 54.5 C62 58 63 61.5 65 61.5 C67 61.5 68 58 67.5 54 Z" fill="#fffaf3"/>` }),
    // 7 Mint Chocolate Chip: round chips and a two-leaf mint sprig
    () => cake({ wrap: "#d9a982", pleat: "#c08d66", rim: "#cf9c74", icing: "#b7ecd2", hi: "#dcf7ea", lo: "#93d9b8", k: 0.8, dy: 4,
      top: P(`M56 12 C50 6 52 -2 60 -5 C64 2 62 8 57 12 Z`, "#7cc46a", 2.2) + P(`M57 12 C60 4 68 2 74 6 C70 12 64 14 57 12 Z`, "#93d67f", 2.2) + L(`M57 12 L61 0 M58 11 L69 7`, 1.4), ty: -7,
      on: chips([[30, 53], [45, 50], [62, 52], [72, 48], [38, 41], [54, 39], [46, 28], [58, 30], [24, 56, 2]]) }),
    // 8 Lemon Star: a white-and-lemon case so the rim shows against the yellow frosting
    () => cake({ wrap: "#fffaf0", pleat: "#ffe07a", rim: "#ffd45e", icing: "#ffe68a", hi: "#fff6c8", lo: "#f6cf55", k: 0.84, dy: 6, top: star(56, 9, 9, "#ffd45e"), ty: -1 }),
    // 9 Blueberry Dream: crowned blueberries, spaced out, three on top and three on the rolls
    () => cake({ wrap: "#fff3d6", pleat: "#f6dfae", rim: "#fbe9c2", icing: "#a9c8ff", hi: "#d2e2ff", lo: "#88abf0", k: 0.86, dy: 4,
      ty: 5, top: blueberry(53, 13, 6) + blueberry(43, 27, 5) + blueberry(63, 26, 5) + blueberry(30, 46, 4.6) + blueberry(70, 45, 4.6) + blueberry(50, 50, 4.6) }),
    // 10 Rainbow Swirl: one colour per roll and a few white sprinkles
    () => cake({ wrap: "#d8f2ff", pleat: "#b9e3fa", rim: "#c6eafc", bands: ["#ff9f8f", "#ffd76a", "#9ee0a4"], k: 0.88, dy: 2,
      on: sprinkles([[32, 54, 20, "#fffaf3"], [60, 52, -30, "#fffaf3"], [44, 40, 50, "#fffaf3"], [58, 26, 10, "#fffaf3"]]) }),
    // 11 Birthday Cupcake, the 2048 prize: gold-foil case, a pink drip over white frosting, confetti, a tall striped candle
    () => cake({ wrap: "#ffd45e", pleat: "#f2bb3a", rim: "#ffe28a", icing: "#fffaf3", hi: "#ffffff", lo: "#efe2d0", k: 0.9, dy: 4, ty: -7,
      on: SPR(["#5fb4f0", "#ffc83d", "#6fcf86", "#ff7f6b", "#b39cf0"], [5, 6, 7, 8, 9, 10]) + `<path d="${DRIP}" fill="#ff9fc2" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>` +
        `<path d="M18 52 Q22 49.5 27 49.5" fill="none" stroke="#ffc6dc" stroke-width="2.6" stroke-linecap="round"/>`,
      top: P("M50.5 16 L50.5 6 L57.5 6 L57.5 16 Z", "#ff8f6b") + D("M50.5 9.5 L57.5 6.5 L57.5 10 L50.5 13 Z", "#fffaf3") +
        P("M54 4 C50 1 51.5 -3 54 -5.5 C56.5 -3 58 1 54 4 Z", "#ffc83d", 2.2) + D("M54 2 C52.8 0.6 53.2 -1.2 54 -2.4 C54.8 -1.2 55.2 0.6 54 2 Z", "#fff3c4") }),
    // 12 Royal Cupcake: gold case and a crown
    () => cake({ wrap: "#ffd45e", pleat: "#f2bb3a", rim: "#ffe28a", icing: "#ffb8dc", hi: "#ffd9ec", lo: "#f596c4", k: 0.92, dy: 9, top: crown(54, 17, 22), ty: 2 }),
    // 13 Galaxy Cupcake: deep violet frosting with stars
    () => cake({ wrap: "#c9b5ff", pleat: "#b49cf5", rim: "#bba6fb", icing: "#7f6bd6", hi: "#9d8ce6", lo: "#6a56c0", k: 0.93, dy: 3,
      on: star(34, 52, 3.6, "#fff3b8", false) + star(62, 50, 3, "#fff3b8", false) + star(50, 42, 2.6, "#fff", false) + star(44, 27, 2.8, "#fff3b8", false) + star(68, 40, 2.2, "#fff", false),
      top: sparkle(82, 18, 5, "#fff3b8") + sparkle(18, 28, 3.6, "#fff3b8"), ty: 7 }),
    // 14 Unicorn Cupcake: pastel rolls, little ears and a golden horn
    () => cake({ wrap: "#ffd6ec", pleat: "#ffbfdf", rim: "#ffc9e5", bands: ["#d8f2ff", "#ffd6ec", "#c9efe0", "#fff3c4"], k: 0.95, dy: 8, ty: -4,
      top: P(`M31 38 C28 28 31 22 35 19 C38 25 40 31 41 37 Z`, "#fffaf3", 2.6) + D(`M33 34 C32 29 33 26 35 24 C36 28 37 31 38 34 Z`, "#ffb8c8") +
        P(`M69 36 C72 26 69 20 65 17 C62 23 60 29 59 35 Z`, "#fffaf3", 2.6) + D(`M67 32 C68 27 67 24 65 22 C64 26 63 29 62 32 Z`, "#ffb8c8") +
        P(`M51.5 15 L56 -3 L60.5 15 Z`, "#ffd45e", 2.6) + L(`M53 9 L59 6.5 M54.5 2.5 L58 1`, 1.8) }),
  ];

  // flat tile colours, getting a little deeper up the chain
  const bg = ["#fff7ec", "#fff1e2", "#ffebee", "#ffe3ea", "#ffdbe4", "#fbd3dc", "#ecdff9", "#e2dcfa", "#d6e7fc", "#d2f2e6",
    "#fff3c4", "#ffe7a6", "#efe3ff", "#e3f4ff"];

  window.FF_CAKE_ART = { cupcake, bg };
})();

// ---------- fish ----------
(function () {
  "use strict";
  const O = "#7a4e32", CH = "#ffb0c0", SW = 3.6;
  const f = (n) => (+n).toFixed(1);
  let uid = 700;
  const P = (d, fill, w = SW) => `<path d="${d}" fill="${fill}" stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const D = (d, fill) => `<path d="${d}" fill="${fill}"/>`;
  const L = (d, w = 2.4) => `<path d="${d}" fill="none" stroke="${O}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const dot = (x, y, r) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${O}"/>`;
  const cheek = (x, y, rx = 4.4) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(rx * 0.62)}" fill="${CH}"/>`;
  const smile = (x, y, w = 4.6) => L(`M${f(x - w / 2)} ${f(y)} Q${f(x)} ${f(y + w * 0.55)} ${f(x + w / 2)} ${f(y)}`);
  const wmouth = (x, y, w = 6) => L(`M${f(x - w / 2)} ${f(y)} Q${f(x - w / 4)} ${f(y + w * 0.45)} ${f(x)} ${f(y)} Q${f(x + w / 4)} ${f(y + w * 0.45)} ${f(x + w / 2)} ${f(y)}`);
  const face = (ex, ey, s = 1, mouth) => dot(ex, ey, 3.4 * s) + cheek(ex - 3.4 * s, ey + 6.8 * s, 4.4 * s) + (mouth === "w" ? wmouth(ex + 6 * s, ey + 5 * s, 5.5 * s) : smile(ex + 6.5 * s, ey + 5.2 * s, 4.6 * s));
  const sparkle = (x, y, r, col = "#fff") => { const k = r * 0.2; return D(`M${x} ${y - r} Q${x + k} ${y - k} ${x + r} ${y} Q${x + k} ${y + k} ${x} ${y + r} Q${x - k} ${y + k} ${x - r} ${y} Q${x - k} ${y - k} ${x} ${y - r} Z`, col); };
  function star(x, y, r, fill) { let d = ""; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.48 : r; d += (i ? "L" : "M") + f(x + rr * Math.cos(a)) + " " + f(y + rr * Math.sin(a)); } return D(d + "Z", fill); }
  const crown = (x, y, w, fill = "#ffd45e") => { const h = w * 0.6, l = x - w / 2, r = x + w / 2;
    return P(`M${f(l)} ${f(y)} L${f(l - 1.5)} ${f(y - h)} L${f(l + w * 0.27)} ${f(y - h * 0.45)} L${f(x)} ${f(y - h * 1.15)} L${f(r - w * 0.27)} ${f(y - h * 0.45)} L${f(r + 1.5)} ${f(y - h)} L${f(r)} ${f(y)} Z`, fill, 2.6) +
      D(`M${f(x - 2.2)} ${f(y - h * 0.35)} L${f(x)} ${f(y - h * 0.6)} L${f(x + 2.2)} ${f(y - h * 0.35)} L${f(x)} ${f(y - h * 0.1)} Z`, "#ff8fb4"); };
  const clip = (d) => { const id = "q" + (++uid); return [`<clipPath id="${id}"><path d="${d}"/></clipPath>`, `clip-path="url(#${id})"`]; };
  const inside = (b, content) => { const [cd, cp] = clip(b); return { defs: cd, g: P(b, "#0000", 0) + `<g ${cp}>${content}</g>` + P(b, "none") }; };
  const blob = (cx, cy, rx, ry, rot, fill) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" transform="rotate(${rot} ${cx} ${cy})" fill="${fill}"/>`;
  function body(x0, x1, cy, h, round = 0.15) { const w = x1 - x0;
    return `M${f(x0)} ${f(cy)} C${f(x0 + w * 0.12)} ${f(cy - h * 0.6)} ${f(x1 - w * round)} ${f(cy - h * 0.62)} ${f(x1)} ${f(cy + h * 0.02)} C${f(x1 - w * round)} ${f(cy + h * 0.62)} ${f(x0 + w * 0.12)} ${f(cy + h * 0.6)} ${f(x0)} ${f(cy)} Z`; }
  function tail(x, cy, s, spread = 0.65) {
    return `M${f(x + 3)} ${f(cy - 2)} C${f(x - s * 0.35)} ${f(cy - s * 0.2)} ${f(x - s * 0.75)} ${f(cy - s * spread)} ${f(x - s)} ${f(cy - s * spread * 0.95)} C${f(x - s * 0.8)} ${f(cy - s * 0.2)} ${f(x - s * 0.8)} ${f(cy + s * 0.2)} ${f(x - s)} ${f(cy + s * spread * 0.95)} C${f(x - s * 0.75)} ${f(cy + s * spread)} ${f(x - s * 0.35)} ${f(cy + s * 0.2)} ${f(x + 3)} ${f(cy + 2)} Z`; }
  function fan(x, cy, s, h) {
    return `M${f(x + 3)} ${f(cy - 3)} C${f(x - s * 0.4)} ${f(cy - h * 0.9)} ${f(x - s * 1.05)} ${f(cy - h * 1.05)} ${f(x - s)} ${f(cy - h * 0.2)} Q${f(x - s * 1.12)} ${f(cy)} ${f(x - s)} ${f(cy + h * 0.2)} C${f(x - s * 1.05)} ${f(cy + h * 1.05)} ${f(x - s * 0.4)} ${f(cy + h * 0.9)} ${f(x + 3)} ${f(cy + 3)} Z`; }
  const fin = (x, y, w, h, dir = -1) => `M${f(x)} ${f(y)} C${f(x + w * 0.1)} ${f(y + dir * h)} ${f(x + w * 0.7)} ${f(y + dir * h * 1.05)} ${f(x + w)} ${f(y + dir * 1)} Z`;
  // a small lens-shaped side fin hanging down-back from (x, y)
  const pec = (x, y, s) => `M${f(x)} ${f(y)} C${f(x - s * 0.2)} ${f(y + s * 0.8)} ${f(x - s * 0.9)} ${f(y + s * 1.1)} ${f(x - s * 1.1)} ${f(y + s * 0.7)} C${f(x - s * 0.8)} ${f(y + s * 0.3)} ${f(x - s * 0.4)} ${f(y + s * 0.1)} ${f(x)} ${f(y)} Z`;

  function svg(inner, k, defs = "") {
    const s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs>${defs}</defs><g transform="translate(50 47) scale(${k}) translate(-50 -50)">${inner}</g></svg>`;
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(s);
  }
  // extra helpers for this round
  // a fin or body with a coloured edge band (clipped inside its outline), like the tang's tail edges
  const rimmed = (d, fill, rc, rw, w = 3) => { const i = inside(d, `<path d="${d}" fill="none" stroke="${rc}" style="stroke-width:${rw}"/>`); return { defs: i.defs, g: P(d, fill, w) + i.g }; };
  // thin coloured lines (fin rays, scale arcs) that shrink with the picture
  const A = (d, col, w = 1.6) => `<path d="${d}" fill="none" stroke="${col}" style="stroke-width:${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const both = (...parts) => ({ defs: parts.map((p) => p.defs).join(""), g: parts.map((p) => p.g).join("") });
  // koi body + fins, shared by Koi and Golden Koi
  function koi(k, c) {
    const b = `M20 52 C24 40 40 34 56 34 C72 34 82 42 86 52 C82 62 72 70 56 70 C40 70 24 64 20 52 Z`;
    const tl = `M24 50 C16 40 10 34 4 34 C6 42 6 47 9 52 C6 57 6 62 4 70 C10 70 16 64 24 54 Z`;
    const ti = inside(tl, A(`M22 51 L6 38 M22 52 L5 52 M22 53 L6 66`, c.ray));
    const df = `M54 36 C52 29 45 25 34 25 C36 30 35 35 30 40 Z`, di = inside(df, A(`M50 36 L44 28 M44 37 L38 28 M38 39 L33 29`, c.ray));
    const i = inside(b, c.spots);
    return svg(P(tl, c.fin) + ti.g + P(df, c.fin) + di.g + P(pec(60, 66, 11), c.fin, 3) +
      i.g + P(pec(66, 63, 10), c.fin, 3) + (c.top || "") + face(71, 48), k, i.defs + ti.defs + di.defs);
  }

  // ---- round 5 helpers ----
  const C2 = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
  const tube = (d, w, fill) => `<path d="${d}" fill="none" stroke="${O}" stroke-width="${w + 5.2}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${fill}" stroke-width="${w}" stroke-linecap="round"/>`;
  // the front face (two eyes, for the friends that look at you: starfish, turtle, jellyfish)
  const face2 = (cx, y, g = 9) => dot(cx - g, y, 3.6) + dot(cx + g, y, 3.6) + C2(cx - g + 1.2, y - 1.4, 1.1, "#fff") + C2(cx + g + 1.2, y - 1.4, 1.1, "#fff") +
    cheek(cx - g - 5, y + 6, 4.4) + cheek(cx + g + 5, y + 6, 4.4) + smile(cx, y + 3.4, 6);
  // a Little Lagoons friend from art2.js (loaded after this file; the tiles are drawn later), at this tile's size
  const lagoon = (name, k) => { const T = window.TBT_ART; if (!T) return ""; const t = T.A[T.A_NAMES.indexOf(name)]().replace(/scale\(([\d.]+)\)/, `scale(${k})`); return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(t); };
  // whale and whale shark: drawn facing left, then turned to face right like every other fish; the eye is added after the turn
  function whale(k, o) {
    const b = `M8 56 C8 38 24 30 42 30 C60 30 70 40 76 50 C80 44 84 38 88 34 C92 31 96 34 94 38 L88 48 C92 46 96 48 95 52 C88 60 80 62 74 62 C66 72 52 78 38 78 C20 78 8 70 8 56 Z`;
    const i = inside(b, D(`M4 60 Q38 74 72 60 L72 92 L4 92 Z`, "#fff3dc") + `<path d="M22 68 L23 74 M31 70 L31.5 77 M40 70 L40 77 M49 69 L48.5 75" fill="none" stroke="#e7cfa8" stroke-width="1.6" stroke-linecap="round"/>` + (o.spot || "") +
      `<ellipse cx="58" cy="42" rx="6" ry="3" fill="#ffffff" opacity=".22" transform="rotate(-20 58 42)"/>`);
    const drops = o.spout ? [[40, 13, 3.6], [32, 18, 2.8], [48, 18, 2.8]].map(([x, y, r]) => P(`M${x} ${y - r * 1.6} C${x + r} ${y - r * 0.2} ${x + r} ${y + r} ${x} ${y + r} C${x - r} ${y + r} ${x - r} ${y - r * 0.2} ${x} ${y - r * 1.6} Z`, "#d8f4ff", 2.6)).join("") + L("M40 27 L40 21", 2.6) : "";
    const flip = P(`M50 63 C53 71 59 75 65 74 C61 70 60 66 60 61 Z`, o.body, 3);
    const turned = `<g transform="translate(100 0) scale(-1 1)">${drops}${P(b, o.body)}${i.g}${flip}</g>`;
    return svg(turned + face(70, 47, 1.05, o.wide ? "w" : undefined), k, i.defs);
  }
  const fish = {
    // ---- round 5 (Mr. Picky): the friends that never had a side view ----
    // the Little Lagoons starfish and turtle (drawn in art2.js), so the two games share them
    "Starfish": (k) => lagoon("Starfish", k),
    "Sea Turtle": (k) => lagoon("Sea Turtle", k),
    // a jellyfish: a spotty bell with a frilled hem and five wavy two-colour tentacles (no side curls)
    "Jellyfish": (k) => { const bell = `M20 52 C20 34 34 22 50 22 C66 22 80 34 80 52 C80 60 78 64 75 66 C71 70 66 70 62.5 66 C59 70 53.5 70 50 66 C46.5 70 41 70 37.5 66 C34 70 29 70 25 66 C22 64 20 60 20 52 Z`;
      const i = inside(bell, C2(33, 33, 4, "#ffd3e2") + C2(50, 28, 3.2, "#ffd3e2") + C2(67, 33, 4, "#ffd3e2") + C2(25, 47, 2.6, "#ffd3e2") + C2(75, 47, 2.6, "#ffd3e2") + `<path d="M20 59 Q50 54 80 59" fill="none" stroke="#fff3d6" stroke-width="3" stroke-linecap="round"/>`);
      const tent = [[29, "#ffd3e2"], [39.5, "#fff3d6"], [50, "#ffd3e2"], [60.5, "#fff3d6"], [71, "#ffd3e2"]].map(([x, c], j) => tube(`M${x} 64 C${x - 5} 72 ${x + 5} 78 ${x} 85 C${x - 4} 90 ${x + 4} 94 ${x + (j % 2 ? -3 : 3)} 98`, 4.4, c)).join("");
      return svg(tent + P(bell, "#ffb3cf") + i.g + face2(50, 44), k, i.defs); },
    // a whale, side-on: the tail joined on and curling up, a cream grooved belly, a brighter blue than his tile, a spout of drops
    "Whale": (k) => whale(k, { body: "#5b80dc", spot: "", spout: true }),
    // the whale shark: the same gentle shape in blue-grey, spotted, with a wide smile
    "Whale Shark": (k) => whale(k, { body: "#7f95c4", spout: false, wide: true,
      spot: [[30, 40], [40, 36], [50, 38], [36, 47], [46, 45], [56, 44], [26, 50], [62, 38], [52, 51]].map(([x, y]) => C2(x, y, 2, "#eef4ff")).join("") }),
    // a baby fish: big eye, round head tapering to a little round tail, soft fin fold along the back
    "Tiny Fry": (k) => { const b = `M28 53 C34 43 46 36 60 36 C73 36 82 44 82 53 C82 63 73 70 60 70 C46 70 34 63 28 53 Z`;
      const i = inside(b, D(`M24 60 Q56 72 88 58 L88 84 L24 84 Z`, "#ffe8d2") + blob(46, 46, 5, 3.6, -8, "#ffad80"));
      return svg(P(fan(31, 53, 17, 16), "#ff9e6e") + P(`M58 39 C56 33 50 29 42 29 C43 33 42 37 39 42 Z`, "#ff9e6e", 3) + P(b, "#ffc49a") + i.g + face(67, 50, 1.18), k, i.defs); },
    // the guppy's whole show is its big spotted fan tail
    "Guppy": (k) => { const b = `M34 52 C40 43 52 40 64 41 C74 42 81 47 83 52 C81 57 74 62 64 62 C52 63 40 61 34 52 Z`;
      const tl = `M38 50 C30 40 20 30 9 29 C5 37 4 45 6 52 C4 59 5 67 9 75 C20 74 30 64 38 54 Z`;
      const ti = inside(tl, D(`M0 20 L12 20 Q8 52 12 84 L0 84 Z`, "#ffc7ad") + blob(19, 40, 3.2, 2.3, -20, "#6aa8ff") + blob(25, 55, 3.4, 2.4, 10, "#6aa8ff") + blob(15, 62, 2.8, 2, 20, "#6aa8ff") + blob(28, 45, 2.4, 1.8, 0, "#6aa8ff") + blob(18, 51, 2.2, 1.6, 0, "#6aa8ff"));
      const i = inside(b, D(`M20 30 L48 30 Q53 52 48 74 L20 74 Z`, "#ffb27a"));
      return svg(P(tl, "#ff8466") + ti.g + P(`M54 43 C52 36 47 33 41 33 C42 37 42 41 41 46 Z`, "#ff8466", 3) + P(`M52 61 C50 65 47 67 43 67 C44 65 44 63 44 61 Z`, "#ff8466", 2.6) +
        P(b, "#fff0b0") + i.g + face(71, 49, 0.95), k, i.defs + ti.defs); },
    // slim torpedo with the electric-blue stripe, red back half of the belly, clear fins
    "Neon Tetra": (k) => { const b = `M26 52 C32 42 48 38 62 38 C75 38 83 45 85 52 C83 59 75 65 62 65 C48 65 32 61 26 52 Z`;
      const i = inside(b, D(`M18 30 L92 30 L92 45 C70 43 44 45 18 49 Z`, "#8fa6e0") + D(`M18 49 C44 45 60 44 68 45 C70 47.5 70 49.5 68 51.5 C60 50.5 44 51 18 54 Z`, "#3fd4ff") + D(`M18 54 C38 52 50 52 60 53 Q57 62 52 70 L18 70 Z`, "#ff6f82"));
      const tl = tail(28, 52, 18), ti = inside(tl, D(`M20 44 L30 44 L30 60 L20 60 Z`, "#ff6f82"));
      return svg(P(tl, "#dcefff") + ti.g + P(`M55 40 C54 34 51 31 46 31 C46.5 34 46 37 45 41 Z`, "#dcefff", 2.6) + P(`M56 63 C55 67 52 69 48 69 C49 67 49 65 49 63 Z`, "#dcefff", 2.4) + P(b, "#f3fbff") + i.g + face(73, 48), k, i.defs + ti.defs); },
    // fancy fantail: round egg body, tall dorsal, big double flowing tail with pale tips
    "Goldfish": (k) => { const b = `M30 54 C30 39 44 31 58 31 C72 31 82 41 82 54 C82 67 72 76 58 76 C44 76 30 69 30 54 Z`;
      const tl = `M34 51 C26 38 16 32 6 34 C8 41 12 45 17 48 C11 50 9 54 10 58 C14 57 18 57 21 58 C15 63 11 69 8 76 C18 78 28 70 34 58 Z`;
      const ti = inside(tl, D(`M0 20 L13 20 Q9 52 13 90 L0 90 Z`, "#ffe2b0") + A(`M32 52 L10 37 M31 54 L12 54 M32 56 L11 73`, "#ff9a46"));
      const df = `M64 34 C62 23 53 16 42 15 C44 22 43 30 40 37 Z`, di = inside(df, A(`M60 33 L52 20 M53 34 L46 19 M46 36 L42 20`, "#ff9a46"));
      const i = inside(b, D(`M26 66 Q56 78 86 62 L86 90 L26 90 Z`, "#ffc98a"));
      return svg(P(tl, "#ffb45e") + ti.g + P(df, "#ffb45e", 3) + di.g + P(`M52 74 C50 81 45 85 38 86 C40 82 40 78 41 73 Z`, "#ffb45e", 2.6) +
        P(b, "#ff8f3a") + i.g + P(pec(60, 63, 10), "#ffb45e", 2.6) + face(69, 51, 1.05), k, i.defs + ti.defs + di.defs); },
    // three white bands, round fins with dark tips
    "Clownfish": (k) => { const b = `M24 52 C26 38 40 30 56 30 C72 30 82 40 84 52 C82 64 72 74 56 74 C40 74 26 66 24 52 Z`;
      const band = (x, w, bl) => P(`M${x} 22 Q${x + bl} 52 ${x} 82 L${x + w} 82 Q${x + w + bl} 52 ${x + w} 22 Z`, "#fffaf3", 2.6);
      const i = inside(b, band(57, 7, 6) + band(39, 8, 4) + band(20, 7, 2));
      const TIP = "#8b5a42";
      const tl = rimmed(fan(25, 52, 17, 17), "#ff8a3d", TIP, 6), df = rimmed(`M68 33 C66 24 57 19 45 20 C47 25 46 30 43 35 Z`, "#ff8a3d", TIP, 6);
      const af = rimmed(`M56 71 C54 78 49 82 42 82 C44 78 44 74 44 70 Z`, "#ff8a3d", TIP, 5, 2.6), pf = { defs: "", g: P(pec(66, 58, 9), "#ff8a3d", 2.6) };
      return svg(tl.g + df.g + af.g + P(b, "#ff8a3d") + i.g + pf.g + face(72, 47), k, i.defs + tl.defs + df.defs + af.defs + pf.defs); },
    // drawn from a reference photo: tall oval, small pointed snout, long low fins along back and belly
    // (navy, a bit taller toward the tail), navy palette band with a light pocket, yellow tail with navy edges
    "Blue Tang": (k) => { const b = `M24 52 C26 35 42 27 60 27 C74 27 84 37 89 51 C85 64 75 75 60 76 C42 76 26 68 24 52 Z`;
      const NV = "#4655b4";
      const band = `M69 37 C64 33 50 31 38 36 C31 40 27 46 23 52 C30 54 38 55 46 56 C56 57 62 52 65 47 C67 44 68 40 69 37 Z M42 42 C45 37 56 36 61 39 C60 44 50 46 44 45 C42 44.5 41.5 43 42 42 Z`;
      const i = inside(b, `<path d="${band}" fill="${NV}" fill-rule="evenodd"/>` + D(`M20 47 C26 49 30 50.5 34 52 C30 53.5 26 55 20 57 Z`, "#ffd45e"));
      const tl = `M27 50 C20 46 14 40 9 34 C10 42 10 46 12 52 C10 58 10 62 9 70 C14 64 20 58 27 54 Z`, ti = inside(tl, D(`M28 49 L8 33 L8 39 L28 52 Z M28 55 L8 71 L8 65 L28 52 Z`, NV));
      const pc = pec(67, 55, 9), pi = inside(pc, D(`M50 60 L62 60 L62 70 L50 70 Z`, "#ffd45e"));
      return svg(P(tl, "#ffd45e") + ti.g +
        P(`M27 47 C25 37 30 28 38 25 C48 21 58 21 66 28 C58 29 46 30 31 45 Z`, "#4a5cc0", 2.6) +
        P(`M27 56 C25 66 30 75 38 78 C48 82 58 82 66 75 C58 74 46 73 31 58 Z`, "#4a5cc0", 2.6) +
        P(b, "#5684f4") + i.g + P(pc, NV, 2.6) + pi.g + face(73, 44, 1.05), k, i.defs + ti.defs + pi.defs); },
    // round puffer with spines, brown back spots, cream belly, tiny fins
    "Pufferfish": (k) => { let sp = ""; for (let i = 0; i < 11; i++) { const a = -Math.PI * 0.95 + i * (Math.PI * 1.9 / 10), x = 54 + Math.cos(a) * 29, y = 52 + Math.sin(a) * 27; sp += P(`M${f(x + Math.cos(a + 1.6) * 3)} ${f(y + Math.sin(a + 1.6) * 3)} L${f(54 + Math.cos(a) * 36)} ${f(52 + Math.sin(a) * 34)} L${f(x + Math.cos(a - 1.6) * 3)} ${f(y + Math.sin(a - 1.6) * 3)} Z`, "#fff0bd", 2.4); }
      const b = `M25 52 C25 30 40 24 54 24 C72 24 84 34 84 52 C84 70 72 80 54 80 C38 80 25 72 25 52 Z`;
      const i = inside(b, D(`M24 62 Q54 76 86 60 L86 90 L24 90 Z`, "#fff6d6"));
      return svg(P(fan(28, 52, 13, 12), "#ffc24d") + sp + P(`M56 26 C55 20 51 17 46 17 C47 20 47 23 46 27 Z`, "#ffc24d", 2.4) + P(b, "#ffd75e") + i.g + P(pec(55, 57, 10), "#ffc24d", 2.6) +
        dot(69, 46, 3.8) + cheek(64, 54.5, 4.8) + wmouth(77, 53, 6), k, i.defs); },
    // the ocean sunfish (mola): tall round body, long fins near the back, frilly back edge, darker back
    "Sunfish": (k) => { const b = `M26 51 C26 31 40 22 58 22 C74 22 86 34 86 51 C86 68 74 80 58 80 C40 80 26 71 26 51 Z`;
      const i = inside(b, D(`M20 64 Q58 80 92 60 L92 90 L20 90 Z`, "#eef4fb"));
      const tf = `M38 30 C36 18 40 7 48 2 C53 9 55 18 53 27 Z`, bf = `M38 72 C36 84 40 95 48 100 C53 93 55 84 53 75 Z`;
      const fr = `M31 30 Q19 33 22 41 Q14 50 22 59 Q19 67 31 72 Z`;
      return svg(P(tf, "#7f8fb0") + P(bf, "#7f8fb0") + P(fr, "#a7b6d2", 3) + A(`M28 37 L22 41 M27 50 L17 50 M28 63 L22 59`, "#7f8fb0", 1.8) +
        P(b, "#c9d7ec") + i.g + P(pec(62, 52, 7), "#a7b6d2", 2.4) + dot(73, 44, 3.6) + cheek(68, 52, 5) + L(`M79 55 Q82 58 85 55`, 2.4), k, i.defs); },
    // white koi with bold red patches and a red cap on the head, whiskers, rayed fins
    "Koi": (k) => koi(k, { fin: "#fff6ef", ray: "#f6d9cf",
      spots: P(`M20 52 C24 40 40 34 56 34 C72 34 82 42 86 52 C82 62 72 70 56 70 C40 70 24 64 20 52 Z`, "#fffaf3", 0) +
        D(`M58 30 L84 30 C84 38 81 42 76 42.5 C72 43 69 41 66 42 C62 43 59 41 58 38 Z`, "#f2604a") +
        D(`M30 30 L54 30 C56 36 55 42 51 46 C47 50 46 55 41 58 C37 60 33 58 31 54 C29 50 31 46 30 42 Z`, "#f2604a") +
        D(`M21 47 C23 44 27 44 28 47 C29 51 26 55 22 55 Z`, "#f2604a") }),
    // a betta: small body, huge flowing fins in rose pink with pale edges and rays (round 5: rose, not violet, so the face reads)
    "Betta": (k) => { const b = body(40, 86, 50, 28, 0.2);
      const tl = rimmed(`M44 46 C34 30 22 22 8 22 C12 32 10 40 4 50 C10 60 12 70 8 80 C22 80 34 72 44 56 Z`, "#ff8fb3", "#ffe3ec", 12);
      const tr = A(`M42 48 L12 28 M41 50 L8 44 M41 52 L8 60 M42 54 L12 74`, "#e8689a");
      const df = rimmed(`M63 39.5 C59 29 50 20 35 16 C39 24 43 33 49 45 Z`, "#ff8fb3", "#ffe3ec", 9);
      const af = rimmed(`M63 60.5 C60 72 50 82 31 88 C35 80 41 68 48 55 Z`, "#ff8fb3", "#ffe3ec", 10);
      const vf = P(`M70 60 C69 68 66 76 61 83 C62 75 63 68 65 61 Z`, "#ffe3ec", 2.2);
      return svg(tl.g + tr + df.g + af.g + P(b, "#f7799f") + vf + P(pec(68, 54, 7), "#ffe3ec", 2.4) + face(73, 45), k, tl.defs + df.defs + af.defs); },
    // a deep-bodied rainbowfish: soft rainbow bands along the body, warm fins with red edges
    // the Goldfish's fantail shape in rainbow colours: bands from tail to nose, and fins striped to match
    "Rainbow Fish": (k) => { const b = `M30 54 C30 39 44 31 58 31 C72 31 82 41 82 54 C82 67 72 76 58 76 C44 76 30 69 30 54 Z`;
      const R = ["#ffa9c0", "#ffc98a", "#ffe27a", "#aee99e", "#9fd8ff", "#c7b1ff"];
      const vband = (x0, x1, c) => D(`M${x0} 10 Q${x0 + 4} 54 ${x0} 95 L${x1} 95 Q${x1 + 4} 54 ${x1} 10 Z`, c);
      const i = inside(b, D(`M20 10 L95 10 L95 95 L20 95 Z`, R[5]) + [30, 40, 49, 58, 67, 75].map((x, j) => vband(j ? x : 20, [40, 49, 58, 67, 75, 95][j], R[j])).join(""));
      // tail: the rainbow carries on outward from the body
      const tl = `M34 51 C26 38 16 32 6 34 C8 41 12 45 17 48 C11 50 9 54 10 58 C14 57 18 57 21 58 C15 63 11 69 8 76 C18 78 28 70 34 58 Z`;
      const ti = inside(tl, D(`M0 10 L40 10 L40 95 L0 95 Z`, R[0]) + [[0, 9, R[3]], [9, 18, R[2]], [18, 27, R[1]]].map(([x0, x1, c]) => D(`M${x0} 10 L${x1} 10 L${x1} 95 L${x0} 95 Z`, c)).join("") + A(`M32 52 L10 37 M31 54 L12 54 M32 56 L11 73`, "#f3b3c8", 1.2) + `<path d="${tl}" fill="none" stroke="#ff6f8a" style="stroke-width:6"/>`);
      // tall back fin in stacked bands, with rays
      const df = `M64 34 C62 23 53 16 42 15 C44 22 43 30 40 37 Z`;
      const di = inside(df, D(`M30 10 L70 10 L70 40 L30 40 Z`, R[4]) + D(`M30 22 L70 22 L70 40 L30 40 Z`, R[3]) + D(`M30 29 L70 29 L70 40 L30 40 Z`, R[2]) + A(`M60 33 L52 20 M53 34 L46 19 M46 36 L42 20`, "#a9cff0", 1.2) + `<path d="${df}" fill="none" stroke="#b07cf0" style="stroke-width:6"/>`);
      const af = rimmed(`M52 74 C50 81 45 85 38 86 C40 82 40 78 41 73 Z`, R[4], "#4fa3f0", 5, 2.6), pf = rimmed(pec(60, 63, 10), R[5], "#ff7fb0", 5, 2.6);
      return svg(P(tl, R[0]) + ti.g + P(df, R[2], 3) + di.g + af.g + P(b, R[5]) + i.g + pf.g + face(69, 51, 1.05) + sparkle(14, 22, 4.4, "#fff3b8") + sparkle(88, 80, 3.6, "#fff3b8"), k, i.defs + ti.defs + di.defs + af.defs + pf.defs); },
    "Golden Koi": (k) => koi(k, { fin: "#ffc86a", ray: "#f29a3a",
      spots: P(`M20 52 C24 40 40 34 56 34 C72 34 82 42 86 52 C82 62 72 70 56 70 C40 70 24 64 20 52 Z`, "#ffd45e", 0) + D(`M18 62 Q54 72 90 58 L90 90 L18 90 Z`, "#ffe9a0") + sparkle(44, 44, 3.6, "#f2ad2c") + sparkle(33, 52, 2.6, "#f2ad2c") + sparkle(56, 52, 2.2, "#f2ad2c") + sparkle(60, 41, 2, "#f2ad2c"),
      top: sparkle(28, 24, 4.4, "#fff3b8") + sparkle(90, 72, 3.4, "#fff3b8") + sparkle(84, 24, 2.8, "#fff3b8") }),
    // grand: red body, flowing gold fins like a betta, a crown centred on the head
    "Royal Fish": (k) => { const b = body(36, 86, 52, 34, 0.22), i = inside(b, D(`M30 62 Q60 72 92 58 L92 90 L30 90 Z`, "#ff9a8f"));
      return svg(P(fan(40, 52, 32, 38), "#ffcf4d") + L(`M30 36 Q36 44 32 52 M30 68 Q36 60 32 52`, 2) +
        P(`M46 40 C42 22 52 10 68 14 C64 20 64 30 64 38 Z`, "#ffcf4d", 3) + P(`M46 64 C40 80 48 94 64 90 C60 82 60 72 60 64 Z`, "#ffcf4d", 3) +
        P(b, "#ff6b6b") + i.g + P(pec(66, 59, 10), "#ffcf4d", 2.6) + crown(CROWN_X, 37, 18) + sparkle(86, 22, 4.5, "#fff3b8") + sparkle(14, 18, 3.6, "#fff3b8") + face(73, 48), k, i.defs); },
    // the top fish: long veil fins in lilac, gold sparkle tips, gold stars on a cream body
    "Starlight Fish": (k) => { const b = body(38, 86, 50, 30, 0.2), i = inside(b, star(52, 44, 4.4, "#ffd45e") + star(62, 56, 3.2, "#ffd45e") + star(46, 56, 2.6, "#ffd45e") + D(`M30 60 Q60 70 92 56 L92 90 L30 90 Z`, "#fff1cf"));
      const veil = `M42 44 C32 32 22 26 12 26 C16 32 14 37 19 41 C12 45 12 49 17 52 C12 55 12 59 19 63 C14 67 16 72 12 78 C22 78 32 72 42 58 Z`;
      return svg(P(veil, "#e6dcff") + L(`M38 48 C30 43 23 40 18 40 M38 56 C30 61 23 64 18 64`, 2) +
        P(`M48 38 C45 26 52 16 64 12 C62 20 64 29 63 36 Z`, "#e6dcff", 3) + P(`M48 62 C45 74 52 84 64 88 C62 80 64 71 63 64 Z`, "#e6dcff", 3) +
        P(b, "#fffaf0") + i.g + P(pec(68, 56, 8), "#e6dcff", 2.4) + face(73, 45) +
        sparkle(12, 26, 4, "#ffd45e") + sparkle(12, 78, 4, "#ffd45e") + sparkle(64, 12, 3.6, "#ffd45e") + sparkle(64, 88, 3.6, "#ffd45e") + sparkle(88, 24, 3.4, "#fff3b8"), k, i.defs); },
  };

  const CROWN_X = 61;
  // the chain, level 1 ("2") to level 14 ("16384")
  // round 5 (Mr. Picky, 2026-12-26): the Sea Friends line-up (names in themes.js), back to side views built on the old set Jaime chose
  // (fantail Goldfish, kohaku Koi, the all-colour fantail Rainbow Fish); the starfish and turtle are the Little Lagoons ones
  const CHAIN = ["Starfish", "Clownfish", "Goldfish", "Pufferfish", "Betta", "Sea Turtle", "Jellyfish", "Whale", "Koi", "Golden Koi", "Rainbow Fish", "Whale Shark", "Royal Fish"];
  // the first side-view set, kept for reference: "Tiny Fry", "Guppy", "Neon Tetra", "Blue Tang", "Sunfish", "Starlight Fish"

  // friends grow up the chain: 0.9x at level 1 to 1.06x at the top (round 5: about 10% bigger in the tile)
  const kAt = (i) => +(0.9 + (i / 12) * 0.16).toFixed(3);
  // light shallows to deep ocean, one smooth step per level
  function bg(n) {
    const out = [];
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      const h = 188 + t * 40, s = 62 - t * 12, l = 94 - t * 50;
      out.push(`hsl(${h.toFixed(0)} ${s.toFixed(0)}% ${l.toFixed(0)}%)`);
    }
    return out;
  }
  // thin = how much of the full outline to keep (0.4 for the tiniest icons). A tile whose outline was
  // already lightened (data-ow, see weigh) is measured from its full outline, so the icons stay as they were.
  function mini(url, thin = 0.4) {
    let t = decodeURIComponent(url.slice(url.indexOf(",") + 1));
    const ow = +((/data-ow="([\d.]+)"/.exec(t) || [])[1] || 1);
    t = t.replace(/stroke-width="([\d.]+)"( stroke-linecap)?/g, (_, w, face) => `stroke-width="${(w * thin / (face ? (1 + ow) / 2 : ow)).toFixed(2)}"${face || ""}`).replace(/scale\(([\d.]+)\) translate\(-50 -50\)/, (_, z) => `scale(${(z * 1.12).toFixed(3)}) translate(-50 -50)`);
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(t);
  }
  // Outline weight per fish: the brown outline is the same width on every tile, so on the small, slim
  // fish it looked heavy on a phone. Lighter there, and only a touch lighter on the Goldfish and the
  // big fish. Only the brown outline changes: coloured fin edges, rays and sparkles stay as they are.
  const WEIGHT = { "Tiny Fry": 0.64, "Guppy": 0.62, "Neon Tetra": 0.58, "Goldfish": 0.86, "Clownfish": 0.84 };
  function weigh(url, w) {
    if (w === 1) return url;
    let t = decodeURIComponent(url.slice(url.indexOf(",") + 1));
    // face lines (smiles, mouths: stroke-linecap right after the width) only half as much, so faces stay clear
    t = t.replace(/stroke-width="([\d.]+)"( stroke-linecap)?/g, (_, sw, face) => `stroke-width="${(sw * (face ? (1 + w) / 2 : w)).toFixed(2)}"${face || ""}`)
      .replace("<svg ", `<svg data-ow="${w}" `);
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(t);
  }
  const weightOf = (name) => WEIGHT[name] || 0.88;
  window.FF_FISH_ART = { mini, fish, CHAIN, kAt, bg, weigh, weightOf };
})();

(function () {
  "use strict";
  const F = window.FF_FISH_ART, C = window.FF_CAKE_ART;
  window.FF_STICKERS = {
    fish: F.CHAIN.map((name, i) => () => F.weigh(F.fish[name](F.kAt(i)), F.weightOf(name))),
    // the same outline treatment as the fish (weigh): the brown outline is a fixed pixel width, so on a phone the
    // small cupcakes looked heavy. Lighter on the smallest, only a touch lighter on the big ones; face lines half as much.
    cupcake: C.cupcake.map((draw) => () => draw()),
    mini: F.mini,
  };
})();
