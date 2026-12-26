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
  // a full, rounded case that sits wider than the frosting's foot, so the cake looks baked in it; soft pleat panels (no rim line)
  function wrapper(fill, pleat) {
    const d = "M23 60 L77 60 L70 88 Q50 92 30 88 Z", [cd, cp] = clip(d);
    let s = "";
    for (let i = 1; i < 6; i += 2) { const t = (i + 0.5) / 6, xt = 23 + 54 * t, xb = 30 + 40 * t; s += D(`M${f(xt - 4.5)} 60 L${f(xt + 4.5)} 60 L${f(xb + 3.4)} 92 L${f(xb - 3.4)} 92 Z`, pleat); }
    return { defs: cd, g: D(d, fill) + `<g ${cp}>${s}</g>` + P(d, "none") };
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
  function cake({ wrap = "#ffd7a8", pleat = "#f5bd85", icing, bands, hi = "rgba(255,255,255,.7)", lo = "rgba(122,78,50,.10)", k, top = "", on = "", extra = "", under = "", dy = 0, ty = 7 }) {
    const W = wrapper(wrap, pleat), [cd, cp] = clip(SWIRL);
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

  const cupcake = [
    // 1 Plain Muffin: a golden muffin top with round chocolate chips, no frosting yet
    () => { const W = wrapper("#ffe2b8", "#f6c98f"), [cd, cp] = clip(MUFFIN);
      return svg(W.g + D(MUFFIN, "#f4c27c") + `<g ${cp}>${D("M10 61 Q50 67 90 61 L90 55 Q50 62 10 55 Z", "#e6aa5e")}<path d="M24 50 Q27 46 32 46 M46 38 Q49 34 54 34" fill="none" stroke="#fcdca6" stroke-width="3.2" stroke-linecap="round"/>${chips([[33, 52], [47, 43], [60, 52], [69, 44], [40, 57, 2], [55, 38, 2]])}</g>` +
        P(MUFFIN, "none") + L("M24 45 Q30 50 38 46") + L("M62 46 Q70 50 77 45") + cface(73), 0.56, W.defs + cd, [24, 93]); },
    // 2 Vanilla Swirl: butter-ivory frosting (deeper than its tile), vanilla-bean specks and a little vanilla blossom on the curl
    () => cake({ wrap: "#c9ecd9", pleat: "#a9dcc2", icing: "#fff0c4", hi: "#fffaf0", lo: "#f5dea0", k: 0.62, dy: 3,
      on: [[30, 52], [44, 49], [60, 51], [70, 48], [38, 40], [55, 38], [46, 27], [58, 25], [26, 56], [64, 42]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="1.3" ry="0.7" fill="#9b6a45" transform="rotate(30 ${x} ${y})"/>`).join(""),
      top: flower(58, 8, 5, "#fffaf3", "#ffd45e"), ty: -1 }),
    // 3 Strawberry Swirl
    () => cake({ wrap: "#fff3d6", pleat: "#f6dfae", icing: "#ffb1c1", hi: "#ffd6df", lo: "#f590a6", k: 0.66, dy: 5,
      top: P(`M46 6 C52 0 64 0 68 8 C70 16 62 24 56 25 C50 24 43 15 46 6 Z`, "#f2604a", 2.4) + P(`M50 5 L57 8 L64 4 L60 0 L57 3 L54 -1 Z`, "#7cc46a", 2) +
        [[52, 12], [60, 11], [56, 18], [63, 16], [50, 18]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="1.1" ry="1.5" fill="#fff3d6"/>`).join(""), ty: -2 }),
    // 4 Sprinkle Swirl: twelve sprinkles in six colours, all on the frosting
    () => cake({ wrap: "#d8f2ff", pleat: "#b9e3fa", icing: "#fffaf0", hi: "#ffffff", lo: "#f0e2c8", k: 0.7, on: SPR(RAIN) }),
    // 5 Cherry Top: cherry-cream frosting (pale pink, so it is not one more white cake) and a cherry
    () => cake({ wrap: "#ffb3a3", pleat: "#f58f7c", icing: "#ffe3e6", hi: "#fff5f6", lo: "#f7c2c8", k: 0.74, dy: 5, top: cherry(55, 14), ty: -2 }),
    // 6 Chocolate Swirl: a cream drizzle with two drips, and a wafer
    () => cake({ wrap: "#fff1c9", pleat: "#f3dc98", icing: "#b97a56", hi: "#d29a74", lo: "#9c6040", k: 0.78, dy: 4,
      ty: 1, under: P(`M60 26 L70 2 L77 5 L67 29 Z`, "#f4c27c", 2.4) + L(`M66 14 L72 16.5 M63 21 L69 23.5 M69 7 L75 9.5`, 1.6),
      on: `<path d="M18 52 Q26 56 34 53 Q42 50 50 54 Q58 57 66 53 Q74 50 82 53" fill="none" stroke="#fffaf3" stroke-width="3.2" stroke-linecap="round"/>` +
        `<path d="M40.5 52 C40 56 41 60 43 60 C45 60 46 56 45.5 53 Z M62.5 54.5 C62 58 63 61.5 65 61.5 C67 61.5 68 58 67.5 54 Z" fill="#fffaf3"/>` }),
    // 7 Mint Chocolate Chip: round chips and a two-leaf mint sprig
    () => cake({ wrap: "#d9a982", pleat: "#c08d66", icing: "#b7ecd2", hi: "#dcf7ea", lo: "#93d9b8", k: 0.8, dy: 4,
      top: P(`M56 12 C50 6 52 -2 60 -5 C64 2 62 8 57 12 Z`, "#7cc46a", 2.2) + P(`M57 12 C60 4 68 2 74 6 C70 12 64 14 57 12 Z`, "#93d67f", 2.2) + L(`M57 12 L61 0 M58 11 L69 7`, 1.4), ty: -7,
      on: chips([[30, 53], [45, 50], [62, 52], [72, 48], [38, 41], [54, 39], [46, 28], [58, 30], [24, 56, 2]]) }),
    // 8 Lemon Star: a white case with lemon pleats, so the case stands apart from the yellow frosting
    () => cake({ wrap: "#fffaf0", pleat: "#ffe07a", icing: "#ffe68a", hi: "#fff6c8", lo: "#f6cf55", k: 0.84, dy: 6, top: star(56, 9, 9, "#ffd45e"), ty: -1 }),
    // 9 Blueberry Dream: crowned blueberries, spaced out, three on top and three on the rolls
    () => cake({ wrap: "#fff3d6", pleat: "#f6dfae", icing: "#a9c8ff", hi: "#d2e2ff", lo: "#88abf0", k: 0.86, dy: 4,
      ty: 5, top: blueberry(53, 13, 6) + blueberry(43, 27, 5) + blueberry(63, 26, 5) + blueberry(30, 46, 4.6) + blueberry(70, 45, 4.6) + blueberry(50, 50, 4.6) }),
    // 10 Rainbow Swirl: one colour per roll and a few white sprinkles
    () => cake({ wrap: "#d8f2ff", pleat: "#b9e3fa", bands: ["#ff9f8f", "#ffd76a", "#9ee0a4"], k: 0.88, dy: 2,
      on: sprinkles([[32, 54, 20, "#fffaf3"], [60, 52, -30, "#fffaf3"], [44, 40, 50, "#fffaf3"], [58, 26, 10, "#fffaf3"]]) }),
    // 11 Birthday Cupcake, the 2048 prize: its own colours (white frosting, a sky-blue case) with confetti on the lower rolls, and
    // the candle as the star: tall and thick, two cream stripes, a wick and a big flat flame (no glow)
    () => cake({ wrap: "#b8e4ff", pleat: "#9cd3f7", icing: "#fffaf3", hi: "#ffffff", lo: "#efe2d0", k: 0.9, dy: 2, ty: -15,
      on: SPR(["#ff7f6b", "#5fb4f0", "#ffc83d", "#6fcf86", "#ff9fc2"], [0, 1, 2, 3, 4, 5, 6, 7, 11]),
      top: P("M48.5 21 L48.5 3 Q54 1 59.5 3 L59.5 21 Z", "#ff8f6b") + D("M48.5 8 L59.5 3.5 L59.5 8 L48.5 12.5 Z M48.5 16 L59.5 11.5 L59.5 16 L48.5 20.5 Z", "#fffaf3") +
        L("M54 2.2 L54 -1.5", 2) + P("M54 0 C47 -4 49 -11 54 -15 C59 -11 61 -4 54 0 Z", "#ffc83d", 2.4) + D("M54 -2.6 C51.6 -4.6 52.4 -8 54 -10 C55.6 -8 56.4 -4.6 54 -2.6 Z", "#fff3c4") }),
    // 12 Royal Cupcake: gold case and a crown
    () => cake({ wrap: "#ffd45e", pleat: "#f2bb3a", icing: "#ffb8dc", hi: "#ffd9ec", lo: "#f596c4", k: 0.92, dy: 9, top: crown(54, 17, 22), ty: 2 }),
    // 13 Galaxy Cupcake: deep violet frosting with stars
    () => cake({ wrap: "#c9b5ff", pleat: "#b49cf5", icing: "#7f6bd6", hi: "#9d8ce6", lo: "#6a56c0", k: 0.93, dy: 3,
      on: star(34, 52, 3.6, "#fff3b8", false) + star(62, 50, 3, "#fff3b8", false) + star(50, 42, 2.6, "#fff", false) + star(44, 27, 2.8, "#fff3b8", false) + star(68, 40, 2.2, "#fff", false),
      top: sparkle(82, 18, 5, "#fff3b8") + sparkle(18, 28, 3.6, "#fff3b8"), ty: 7 }),
    // 14 Unicorn Cupcake: pastel rolls, little ears and a golden horn
    () => cake({ wrap: "#ffd6ec", pleat: "#ffbfdf", bands: ["#d8f2ff", "#ffd6ec", "#c9efe0", "#fff3c4"], k: 0.95, dy: 8, ty: -4,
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
    // STARFISH: the Little Lagoons shape (its outline, line for line at 2.5x), now with a deeper coral edge band, a soft
    // centre, a ridge of cream bumps down each arm (each bump with a coral ring) and a few tiny pores between
    "Starfish": (k) => { const d = "M17.9 3.3 Q22.2 2.7 22.7 8.8 Q23.2 14.8 28.6 12.0 Q34.0 9.3 35.8 13.2 Q37.7 17.2 32.1 19.5 Q26.5 21.9 30.8 26.1 Q35.1 30.4 31.9 33.4 Q28.7 36.3 24.8 31.7 Q20.8 27.2 18.1 32.6 Q15.3 38.0 11.5 35.9 Q7.7 33.8 10.9 28.6 Q14.0 23.4 8.0 22.5 Q2.0 21.5 2.9 17.3 Q3.7 13.0 9.6 14.4 Q15.5 15.8 14.5 9.8 Q13.5 3.8 17.9 3.3 Z".replace(/[\d.]+/g, (n) => f(n * 2.5));
      const cx = 49.5, cy = 51, tips = [[45, 13], [87, 36], [78, 82], [29, 88], [10, 43]];
      let bumps = "", pores = "";
      tips.forEach(([tx, ty], j) => { [0.56, 0.72, 0.86].forEach((t, m) => { const x = cx + (tx - cx) * t, y = cy + (ty - cy) * t, r = 2.9 - m * 0.55;
          bumps += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r + 1.3)}" fill="#f2826e"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="#ffe3d4"/>`; });
        const [ux, uy] = tips[(j + 1) % 5], mx = cx + ((tx + ux) / 2 - cx) * 0.55, my = cy + ((ty + uy) / 2 - cy) * 0.55;
        pores += `<circle cx="${f(mx)}" cy="${f(my)}" r="1.3" fill="#f2826e"/>`; });
      const i = inside(d, `<path d="${d}" fill="none" stroke="#f47e6c" style="stroke-width:9"/>` + `<circle cx="${cx}" cy="${cy}" r="17" fill="#ffb4a0"/>` + bumps + pores);
      return svg(P(d, "#ff9f8a") + i.g + fface(cx, cy - 1.5, 7.5), k * 0.97, i.defs); },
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
      const i = inside(b, D(`M20 10 L95 10 L95 95 L20 95 Z`, R[5]) + [30, 40, 49, 58, 67, 75].map((x, j) => vband(j ? x : 20, [40, 49, 58, 67, 75, 95][j], R[j])).join("") + scales(36, 62, 38, 70, 4.2, "#ffffff", 1.4) + gill(68, 40, 66, "#ffffff", 2.2));
      // tail: the rainbow carries on outward from the body
      const tl = `M34 51 C26 38 16 32 6 34 C8 41 12 45 17 48 C11 50 9 54 10 58 C14 57 18 57 21 58 C15 63 11 69 8 76 C18 78 28 70 34 58 Z`;
      const ti = inside(tl, D(`M0 10 L40 10 L40 95 L0 95 Z`, R[0]) + [[0, 9, R[3]], [9, 18, R[2]], [18, 27, R[1]]].map(([x0, x1, c]) => D(`M${x0} 10 L${x1} 10 L${x1} 95 L${x0} 95 Z`, c)).join("") + A(`M32 52 L10 37 M31 54 L12 54 M32 56 L11 73`, "#f3b3c8", 1.2) + `<path d="${tl}" fill="none" stroke="#ff6f8a" style="stroke-width:6"/>`);
      // tall back fin in stacked bands, with rays
      const df = `M64 34 C62 23 53 16 42 15 C44 22 43 30 40 37 Z`;
      const di = inside(df, D(`M30 10 L70 10 L70 40 L30 40 Z`, R[4]) + D(`M30 22 L70 22 L70 40 L30 40 Z`, R[3]) + D(`M30 29 L70 29 L70 40 L30 40 Z`, R[2]) + A(`M60 33 L52 20 M53 34 L46 19 M46 36 L42 20`, "#a9cff0", 1.2) + `<path d="${df}" fill="none" stroke="#b07cf0" style="stroke-width:6"/>`);
      const af = rimmed(`M52 74 C50 81 45 85 38 86 C40 82 40 78 41 73 Z`, R[4], "#4fa3f0", 5, 2.6), pf = rimmed(pec(60, 63, 10), R[5], "#ff7fb0", 5, 2.6);
      return svg(P(tl, R[0]) + ti.g + P(df, R[2], 3) + di.g + af.g + P(b, R[5]) + i.g + pf.g + sface(72, 49, 82, 56, 1.05, "pout") + sparkle(14, 22, 4.4, "#fff3b8") + sparkle(88, 80, 3.6, "#fff3b8"), k, i.defs + ti.defs + di.defs + af.defs + pf.defs); },
    "Golden Koi": (k) => koi(k, { fin: "#ffc86a", ray: "#f29a3a",
      spots: P(`M20 52 C24 40 40 34 56 34 C72 34 82 42 86 52 C82 62 72 70 56 70 C40 70 24 64 20 52 Z`, "#ffd45e", 0) + D(`M18 62 Q54 72 90 58 L90 90 L18 90 Z`, "#ffe9a0") + sparkle(44, 44, 3.6, "#f2ad2c") + sparkle(33, 52, 2.6, "#f2ad2c") + sparkle(56, 52, 2.2, "#f2ad2c") + sparkle(60, 41, 2, "#f2ad2c"),
      top: sparkle(28, 24, 4.4, "#fff3b8") + sparkle(90, 72, 3.4, "#fff3b8") + sparkle(84, 24, 2.8, "#fff3b8") }),
    // grand: red body, flowing gold fins like a betta, a crown centred on the head
    "Royal Fish": (k) => { const b = body(36, 86, 52, 34, 0.22), RY = "#e8a62a", ED = "#fff0b0";
      const tl = finE(fan(40, 52, 32, 38), "#ffcf4d", ED, 6, rays(40, 52, [[10, 22], [8, 34], [7, 46], [7, 58], [8, 70], [10, 82]], RY));
      const df = finE(`M46 40 C42 22 52 10 68 14 C64 20 64 30 64 38 Z`, "#ffcf4d", ED, 5, rays(56, 38, [[52, 14], [58, 13], [64, 16]], RY));
      const af = finE(`M46 64 C40 80 48 94 64 90 C60 82 60 72 60 64 Z`, "#ffcf4d", ED, 5, rays(54, 66, [[50, 88], [56, 90], [61, 87]], RY));
      const pf = finE(pec(66, 59, 10), "#ffcf4d", ED, 4, rays(66, 59, [[57, 68], [56, 65]], RY), 2.6);
      return build(k, [tl, df, af], b, "#ff6b6b", D(`M30 62 Q60 72 92 58 L92 90 L30 90 Z`, "#ff9a8f") + scales(42, 66, 34, 66, 3.8, "#e24f55", 1.3) + gill(70, 38, 64, "#e24f55", 2.2), [pf],
        sface(74, 47, 85, 54, 1.05), crown(CROWN_X, 37, 18) + sparkle(86, 22, 4.5, "#fff3b8") + sparkle(14, 18, 3.6, "#fff3b8")); },
    // the top fish: long veil fins in lilac, gold sparkle tips, gold stars on a cream body
    "Starlight Fish": (k) => { const b = body(38, 86, 50, 30, 0.2), i = inside(b, star(52, 44, 4.4, "#ffd45e") + star(62, 56, 3.2, "#ffd45e") + star(46, 56, 2.6, "#ffd45e") + D(`M30 60 Q60 70 92 56 L92 90 L30 90 Z`, "#fff1cf"));
      const veil = `M42 44 C32 32 22 26 12 26 C16 32 14 37 19 41 C12 45 12 49 17 52 C12 55 12 59 19 63 C14 67 16 72 12 78 C22 78 32 72 42 58 Z`;
      return svg(P(veil, "#e6dcff") + L(`M38 48 C30 43 23 40 18 40 M38 56 C30 61 23 64 18 64`, 2) +
        P(`M48 38 C45 26 52 16 64 12 C62 20 64 29 63 36 Z`, "#e6dcff", 3) + P(`M48 62 C45 74 52 84 64 88 C62 80 64 71 63 64 Z`, "#e6dcff", 3) +
        P(b, "#fffaf0") + i.g + P(pec(68, 56, 8), "#e6dcff", 2.4) + face(73, 45) +
        sparkle(12, 26, 4, "#ffd45e") + sparkle(12, 78, 4, "#ffd45e") + sparkle(64, 12, 3.6, "#ffd45e") + sparkle(64, 88, 3.6, "#ffd45e") + sparkle(88, 24, 3.4, "#fff3b8"), k, i.defs); },
  };

  const CROWN_X = 61;
  // ---------- round 6 (Mr. Picky x2, 2026-12-26): every sea friend drawn to the cupcakes' level of detail ----------
  // Still the flat house style (flat fills, one brown outline, no gradients or glow), but rich: fin rays and fin edges in a
  // second tone, flat scallop scales, each species' own markings, a gill line, an eye with a highlight and a mouth to suit.
  const eye = (x, y, s = 1) => dot(x, y, 3.7 * s) + `<circle cx="${f(x + 1.3 * s)}" cy="${f(y - 1.4 * s)}" r="${f(1.25 * s)}" fill="#fff"/><circle cx="${f(x - 1.1 * s)}" cy="${f(y + 1.5 * s)}" r="${f(0.55 * s)}" fill="#fff"/>`;
  // the side face: an eye with its highlight, a cheek under it, and the fish's own mouth at the snout (mx, my)
  function sface(ex, ey, mx, my, s = 1, mouth = "smile") {
    const m = mouth === "o" ? `<ellipse cx="${f(mx)}" cy="${f(my)}" rx="${f(2 * s)}" ry="${f(2.4 * s)}" fill="#e2766c" stroke="${O}" stroke-width="2"/>`
      : mouth === "pout" ? L(`M${f(mx - 5.6 * s)} ${f(my - 0.4 * s)} Q${f(mx - 3 * s)} ${f(my + 2.6 * s)} ${f(mx - 0.6 * s)} ${f(my - 1 * s)}`, 2.4)
      : mouth === "w" ? wmouth(mx, my, 6.5 * s)
      : L(`M${f(mx - 3 * s)} ${f(my - 0.6 * s)} Q${f(mx)} ${f(my + 2.8 * s)} ${f(mx + 2.6 * s)} ${f(my - 1.6 * s)}`, 2.4);
    return eye(ex, ey, s) + cheek(ex - 3.4 * s, ey + 7 * s, 4.4 * s) + m;
  }
  // the front face (starfish, jellyfish, turtle look at you): two eyes with highlights, cheeks, a smile
  const fface = (cx, y, g = 9, s = 1) => eye(cx - g, y, s) + eye(cx + g, y, s) + cheek(cx - g - 4.6 * s, y + 6.4 * s, 4.4 * s) + cheek(cx + g + 4.6 * s, y + 6.4 * s, 4.4 * s) + smile(cx, y + 3.4 * s, 6 * s);
  // a gill line: a soft arc just behind the head
  const gill = (x, y0, y1, col, w = 2) => A(`M${f(x)} ${f(y0)} Q${f(x - 5.5)} ${f((y0 + y1) / 2)} ${f(x)} ${f(y1)}`, col, w);
  // flat scallop scales, in rows, each one a little arc that opens toward the tail; drawn inside the body's clip
  function scales(x0, x1, y0, y1, r, col, w = 1.4) {
    let d = "", row = 0;
    for (let y = y0; y <= y1; y += r * 1.5, row++) for (let x = x0 + (row % 2) * r; x <= x1; x += r * 2) d += `M${f(x + r * 0.2)} ${f(y - r)} Q${f(x - r * 0.95)} ${f(y)} ${f(x + r * 0.2)} ${f(y + r)} `;
    return A(d, col, w);
  }
  // fin rays fanning from one point (x, y) out to a list of points
  const rays = (x, y, pts, col, w = 1.3) => A(pts.map(([px, py]) => `M${f(x)} ${f(y)} L${f(px)} ${f(py)}`).join(" "), col, w);
  // a fin: its fill, a second-tone edge band and rays (all clipped inside), then its outline
  const finE = (d, fill, edge, ew, ray = "", w = 3) => { const i = inside(d, ray + `<path d="${d}" fill="none" stroke="${edge}" style="stroke-width:${ew}"/>`); return { defs: i.defs, g: P(d, fill, w) + i.g }; };
  const g2 = (...parts) => ({ defs: parts.map((p) => p.defs || "").join(""), g: parts.map((p) => (typeof p === "string" ? p : p.g)).join("") });
  const T2 = (d, w, fill) => `<path d="${d}" fill="none" stroke="${O}" stroke-width="${w + 5}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${fill}" stroke-width="${w}" stroke-linecap="round"/>`;

  // a whole fish from parts: back pieces (fins behind the body), the body (fill + clipped detail), front pieces, the face
  function build(k, back, bodyD, bodyFill, detail, front, faceSvg, top = "") {
    const bi = inside(bodyD, detail), all = g2(...back, { defs: bi.defs, g: P(bodyD, bodyFill) + bi.g }, ...front);
    return svg(all.g + faceSvg + top, k, all.defs);
  }

  Object.assign(fish, {
    // CLOWNFISH: orange, three white bands each edged in brown, every fin tipped in a dark second tone with rays
    "Clownfish": (k) => { const b = `M22 52 C24 37 39 29 56 29 C73 29 85 40 87 52 C85 64 73 75 56 75 C39 75 24 67 22 52 Z`;
      const TIP = "#8b5a42", RY = "#e2671c";
      const band = (x, w, bl) => `<path d="M${x} 20 Q${x + bl} 52 ${x} 84 L${x + w} 84 Q${x + w + bl} 52 ${x + w} 20 Z" fill="#fffaf3" stroke="${O}" stroke-width="3"/>`;
      const tl = finE(`M26 50 C18 38 10 34 4 36 C7 44 7 48 8 52 C7 56 7 60 4 68 C10 70 18 66 26 54 Z`, "#ff8a3d", TIP, 5, rays(26, 52, [[6, 38], [5, 46], [5, 52], [5, 58], [6, 66]], RY));
      const d1 = finE(`M40 33 C40 24 46 18 54 18 C56 22 58 26 60 30 Z`, "#ff8a3d", TIP, 5, rays(50, 32, [[44, 20], [50, 18], [56, 21]], RY));
      const d2 = finE(`M58 30 C60 22 68 19 74 22 C74 27 74 31 74 35 Z`, "#ff8a3d", TIP, 5, rays(66, 33, [[62, 22], [68, 20], [73, 25]], RY));
      const af = finE(`M44 72 C44 80 50 85 58 84 C58 80 58 76 57 72 Z`, "#ff8a3d", TIP, 4.4, rays(51, 72, [[48, 82], [54, 84]], RY));
      const pf = finE(pec(60, 59, 11), "#ff8a3d", TIP, 4, rays(60, 59, [[52, 69], [50, 65]], RY), 2.6);
      return build(k, [tl, d1, d2, af], b, "#ff8a3d", D(`M18 62 Q56 80 92 60 L92 90 L18 90 Z`, "#ffa95c") + scales(26, 70, 34, 72, 3.8, "#ea6f22", 1.3) + band(64, 8, 5) + band(44, 8, 3) + band(27, 6, 1.5), [pf], sface(75, 46, 86, 54)); },

    // GOLDFISH: the fancy fantail Jaime chose, now with flat scales, a gill, a double tail with pale tips and rays, a pout
    "Goldfish": (k) => { const b = `M30 54 C30 39 44 31 58 31 C72 31 82 41 82 54 C82 67 72 76 58 76 C44 76 30 69 30 54 Z`, RY = "#f0882c";
      const back2 = finE(`M34 53 C26 42 20 36 12 36 C14 42 16 46 19 50 C15 52 14 55 15 58 C20 58 24 58 27 59 C22 64 19 70 18 76 C26 76 30 68 34 58 Z`, "#ff9e45", "#ffd9a0", 4);
      const tl = finE(`M34 51 C26 38 16 32 6 34 C8 41 12 45 17 48 C11 50 9 54 10 58 C14 57 18 57 21 58 C15 63 11 69 8 76 C18 78 28 70 34 58 Z`, "#ffb45e", "#ffe6b8", 6, rays(33, 54, [[9, 36], [13, 46], [11, 55], [12, 66], [10, 74]], RY));
      const df = finE(`M64 34 C62 23 53 16 42 15 C44 22 43 30 40 37 Z`, "#ffb45e", "#ffe6b8", 5, rays(56, 36, [[44, 17], [50, 18], [57, 22], [61, 27]], RY));
      const af = finE(`M52 74 C50 81 45 85 38 86 C40 82 40 78 41 73 Z`, "#ffb45e", "#ffe6b8", 4, rays(48, 74, [[40, 84], [44, 83]], RY), 2.6);
      const pf = finE(pec(62, 63, 11), "#ffb45e", "#ffe6b8", 4, rays(62, 63, [[53, 72], [52, 69]], RY), 2.6);
      return build(k, [back2, tl, df, af], b, "#ff8f3a", D(`M26 66 Q56 78 86 62 L86 90 L26 90 Z`, "#ffc98a") + scales(36, 62, 38, 70, 4.2, "#ef7424") + gill(68, 40, 66, "#ef7424", 2.2), [pf], sface(72, 49, 82, 56, 1.05, "pout")); },

    // PUFFERFISH: a round puffed body, spines in two tones, brown back spots, cream belly, small rayed fins, a little "o"
    "Pufferfish": (k) => { let sp = ""; for (let i = 0; i < 17; i++) { const a = -Math.PI * 0.97 + i * (Math.PI * 1.94 / 16), x = 54 + Math.cos(a) * 29, y = 52 + Math.sin(a) * 27;
        sp += P(`M${f(x + Math.cos(a + 1.6) * 3.2)} ${f(y + Math.sin(a + 1.6) * 3.2)} L${f(54 + Math.cos(a) * 37)} ${f(52 + Math.sin(a) * 35)} L${f(x + Math.cos(a - 1.6) * 3.2)} ${f(y + Math.sin(a - 1.6) * 3.2)} Z`, i % 2 ? "#fff0bd" : "#ffe08a", 2.4); }
      const b = `M25 52 C25 30 40 24 54 24 C72 24 84 34 84 52 C84 70 72 80 54 80 C38 80 25 72 25 52 Z`, RY = "#e69a2a";
      const tl = finE(fan(28, 52, 14, 13), "#ffc24d", "#ffe7a6", 4, rays(28, 52, [[16, 42], [15, 52], [16, 62]], RY));
      const df = finE(`M58 26 C57 19 52 15 46 15 C47 19 47 23 46 27 Z`, "#ffc24d", "#ffe7a6", 3.6, rays(53, 26, [[48, 17], [52, 16]], RY), 2.4);
      const pf = finE(pec(57, 57, 11), "#ffc24d", "#ffe7a6", 3.6, rays(57, 57, [[48, 66], [47, 63]], RY), 2.6);
      const spots = [[40, 36, 2.6], [50, 32, 2.2], [60, 34, 2.4], [34, 46, 2.2], [46, 42, 2], [66, 40, 1.8], [56, 44, 1.6], [38, 56, 1.8]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#c98a3c"/>`).join("");
      return build(k, [{ g: sp }, tl, df], b, "#ffd75e", scales(32, 60, 30, 62, 4, "#efb43a", 1.4) + D(`M22 62 Q54 76 88 60 L88 90 L22 90 Z`, "#fff6d6") + gill(64, 48, 64, "#e6b040"), [pf], sface(70, 46, 82, 54, 1.05, "pout")); },

    // BETTA: a small rose body with flat scales; the veil tail, back and belly fins in two layers (deep rose under pale pink),
    // rays all through, pale frilled edges
    "Betta": (k) => { const b = body(40, 86, 50, 28, 0.2), RY = "#d9507f";
      const tlD = `M44 46 C34 30 22 22 8 22 C12 32 10 40 4 50 C10 60 12 70 8 80 C22 80 34 72 44 56 Z`;
      const tl0 = finE(`M44 44 C34 26 20 16 4 16 C9 28 6 38 1 50 C6 62 9 72 4 84 C20 84 34 74 44 58 Z`, "#e45d8c", "#ffd0df", 5);
      const tl = finE(tlD, "#ff8fb3", "#ffe3ec", 9, rays(44, 51, [[10, 24], [8, 34], [6, 44], [5, 52], [6, 60], [8, 70], [10, 78]], RY));
      const df0 = finE(`M65 39 C60 26 50 14 32 10 C37 20 41 31 48 45 Z`, "#e45d8c", "#ffd0df", 5);
      const df = finE(`M63 39.5 C59 29 50 20 35 16 C39 24 43 33 49 45 Z`, "#ff8fb3", "#ffe3ec", 7, rays(58, 42, [[38, 18], [44, 22], [50, 26], [56, 30]], RY));
      const af0 = finE(`M65 61 C61 75 50 86 28 94 C33 84 40 70 47 55 Z`, "#e45d8c", "#ffd0df", 5);
      const af = finE(`M63 60.5 C60 72 50 82 31 88 C35 80 41 68 48 55 Z`, "#ff8fb3", "#ffe3ec", 7, rays(58, 58, [[34, 86], [40, 80], [47, 72], [54, 66]], RY));
      const vf = P(`M70 60 C69 68 66 76 61 83 C62 75 63 68 65 61 Z`, "#ffe3ec", 2.2);
      const pf = finE(pec(70, 54, 8), "#ffd0df", "#ffe3ec", 3, "", 2.4);
      return build(k, [tl0, tl, df0, df, af0, af], b, "#f7799f", D(`M36 58 Q60 66 92 54 L92 80 L36 80 Z`, "#ff9cb9") + scales(46, 68, 40, 60, 3.4, "#e0507f", 1.2) + gill(70, 41, 58, "#e0507f"), [{ g: vf }, pf], sface(76, 45, 85, 51, 0.95)); },

    // SEA TURTLE, side-on and swimming: a high domed shell of plates with a pale rim, a cream belly, patterned flippers and an
    // upright face at the front (Jaime: the top-down one's face read upside down)
    "Sea Turtle": (k) => {
      const shell = `M16 54 C16 34 32 22 50 22 C68 22 80 34 82 50 C70 56 30 58 16 54 Z`;
      const belly = `M18 53 C32 59 68 58 82 50 C81 58 68 64 50 64 C34 64 22 60 18 53 Z`;
      const head = `M76 46 C79 37 92 36 96 45 C99 54 92 61 83 59 C78 58 75 53 76 46 Z`;
      const ff = `M60 58 C68 64 78 74 92 77 C89 70 80 60 70 55 Z`, bf = `M28 58 C24 64 16 68 8 68 C12 61 20 57 27 55 Z`, tail = `M17 52 L9 55 L17 57 Z`;
      const skin = "#a5e0a0", patch = "#7cc98a";
      const plates = `<path d="M50 24 L50 34 M36 28 L40 37 M64 28 L60 37 M40 37 L60 37 L64 48 M40 37 L36 48 M50 37 L50 52 M24 40 L36 48 L50 52 L64 48 L76 41" fill="none" stroke="#2f7f58" style="stroke-width:2"/>` +
        D(`M18 50 Q50 58 82 48 L82 60 L18 60 Z`, "#8fd6a6") + A(`M26 52 L28 56 M36 54 L37 58 M46 55 L46 59 M56 55 L56 59 M66 53 L65 57 M74 51 L73 55`, "#2f7f58", 1.6);
      const fpat = (pts) => pts.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${patch}"/>`).join("");
      const ffI = inside(ff, fpat([[68, 60, 2.2], [76, 66, 2], [84, 72, 1.8]]) + A(`M64 59 L88 75`, "#7cc98a", 1.2)), bfI = inside(bf, fpat([[20, 62, 1.8], [13, 66, 1.4]]));
      const hI = inside(head, fpat([[80, 40, 1.8], [80, 54, 1.6], [92, 56, 1.4]]));
      const sI = inside(shell, plates), beI = inside(belly, A(`M30 58 Q50 63 72 57`, "#c4e6b8", 1.6));
      return svg(P(tail, skin, 2.6) + P(bf, skin) + bfI.g + P(belly, "#e4f5d4") + beI.g + P(shell, "#4fae7c") + sI.g + P(head, skin) + hI.g + P(ff, skin) + ffI.g +
        sface(87, 45, 95, 51, 0.95), k, ffI.defs + bfI.defs + hI.defs + sI.defs + beI.defs); },

    // JELLYFISH: a spotty bell with a scalloped hem in a second tone, frilly oral arms in the middle, fine trailing tentacles
    "Jellyfish": (k) => { const bell = `M20 50 C20 32 34 20 50 20 C66 20 80 32 80 50 C80 56 77 60 74 60 C71 64 66 64 63 60 C60 64 54 64 50 60 C46 64 40 64 37 60 C34 64 29 64 26 60 C23 60 20 56 20 50 Z`;
      const fine = [26, 74].map((x, j) => A(`M${x} 60 C${x + (j ? 4 : -4)} 70 ${x + (j ? -3 : 3)} 80 ${x + (j ? 3 : -3)} 94`, "#ff9fc0", 1.6)).join("");
      const arm = (x, c, s) => P(`M${x - 4} 60 C${x - 9} 70 ${x + 2} 76 ${x - 4} 86 C${x - 7} 92 ${x} 96 ${x + 3 * s} 98 C${x + 6} 92 ${x + 1} 88 ${x + 5} 82 C${x + 9} 74 ${x} 68 ${x + 4} 60 Z`, c, 2.6) + A(`M${x} 62 C${x - 3} 70 ${x + 3} 78 ${x} 88`, "#ff9fc0", 1.3);
      const i = inside(bell, `<circle cx="34" cy="31" r="4" fill="#ffd3e2"/><circle cx="50" cy="26" r="3.2" fill="#ffd3e2"/><circle cx="66" cy="31" r="4" fill="#ffd3e2"/><circle cx="26" cy="44" r="2.6" fill="#ffd3e2"/><circle cx="74" cy="44" r="2.6" fill="#ffd3e2"/><circle cx="42" cy="22" r="1.6" fill="#ffe6ee"/><circle cx="58" cy="22" r="1.6" fill="#ffe6ee"/>` +
        D(`M16 52 Q50 46 84 52 L84 66 L16 66 Z`, "#ff9fc0") + A(`M20 52 Q50 46.5 80 52`, "#fff3d6", 2.6));
      return svg(fine + arm(36, "#ffd3e2", -1) + arm(50, "#fff3d6", 1) + arm(64, "#ffd3e2", 1) + P(bell, "#ffb3cf") + i.g + fface(50, 38, 9), k, i.defs); },

    // WHALE: side-on, a darker back and a cream grooved belly, a fluke with a notch line, a two-tone flipper, a long smile, a spout of drops
    "Whale": (k) => whale6(k, { body: "#5b80dc", back: "#4a6cc6", spout: true }),
    // WHALE SHARK: the same gentle shape in blue-grey, a checker of pale spots and stripes, three gill slits, a wide smile
    "Whale Shark": (k) => whale6(k, { body: "#7f95c4", back: "#6c82b2", shark: true }),

    // KOI (kohaku, Jaime's pick): white with red patches, flat scales all over, whiskers, long rayed fins with pale edges
    "Koi": (k) => koi6(k, { body: "#fffaf3", scale: "#ead6cc", patchC: "#f2604a", patchS: "#d9493a", fin: "#fff6ef", edge: "#ffffff", ray: "#f0cfc4",
      patches: [`M58 30 L84 30 C84 38 81 42 76 42.5 C72 43 69 41 66 42 C62 43 59 41 58 38 Z`, `M30 30 L54 30 C56 36 55 42 51 46 C47 50 46 55 41 58 C37 60 33 58 31 54 C29 50 31 46 30 42 Z`, `M21 47 C23 44 27 44 28 47 C29 51 26 55 22 55 Z`] }),
    // GOLDEN KOI: gold with orange fin tips and amber scales, his little crown back on (Jaime), and flat sparkles
    "Golden Koi": (k) => koi6(k, { body: "#ffd45e", scale: "#f2ad2c", patchC: "#ffe9a0", belly: true, fin: "#ffc86a", edge: "#ff9f3a", ray: "#f29a3a",
      top: crown(62, 37, 16, "#fff3b8") + sparkle(26, 22, 4.4, "#fff3b8") + sparkle(90, 74, 3.4, "#fff3b8") + sparkle(86, 22, 2.8, "#fff3b8") }),
  });
  // koi: long body, forked flowing tail, long low back fin, whiskers at the snout
  function koi6(k, c) {
    const b = `M18 52 C22 40 40 34 56 34 C72 34 82 42 87 52 C82 62 72 70 56 70 C40 70 22 64 18 52 Z`;
    const tl = finE(`M22 50 C14 40 8 32 2 32 C4 42 5 47 8 52 C5 57 4 62 2 72 C8 72 14 64 22 54 Z`, c.fin, c.edge, 5, rays(21, 52, [[4, 35], [5, 44], [6, 52], [5, 60], [4, 69]], c.ray));
    const df = finE(`M60 36 C56 28 46 24 30 25 C33 30 33 35 28 40 Z`, c.fin, c.edge, 4.4, rays(52, 37, [[34, 27], [40, 27], [46, 28], [53, 31]], c.ray));
    const pf = finE(pec(62, 66, 12), c.fin, c.edge, 4, rays(62, 66, [[52, 77], [51, 73], [55, 78]], c.ray), 3);
    const pf2 = finE(pec(68, 63, 10), c.fin, c.edge, 4, rays(68, 63, [[59, 72], [60, 74]], c.ray), 3);
    const af = finE(`M36 66 C34 72 30 75 25 75 C27 71 27 68 27 65 Z`, c.fin, c.edge, 3.6, "", 2.6);
    const patches = (c.patches || []).map((d) => D(d, c.patchC)).join("");
    const detail = (c.belly ? D(`M14 62 Q54 72 90 58 L90 90 L14 90 Z`, c.patchC) : patches) + scales(24, 66, 38, 68, 3.6, c.scale, 1.3) + gill(72, 41, 62, c.scale, 2);
    const whisk = A(`M86 54 C89 58 88 62 85 64 M84 55 C86 60 84 63 81 64`, "#c9a080", 1.6);
    return build(k, [tl, df, af, pf], b, c.body, detail, [pf2, { g: whisk }], sface(76, 47, 86, 52, 1, "pout"), c.top || "");
  }
  // whale and whale shark: drawn facing left, turned to face right like every other friend; the face goes on after the turn
  function whale6(k, o) {
    const b = `M8 56 C8 38 24 30 42 30 C60 30 70 40 76 50 C80 44 84 38 88 34 C92 31 96 34 94 38 L88 48 C92 46 96 48 95 52 C88 60 80 62 74 62 C66 72 52 78 38 78 C20 78 8 70 8 56 Z`;
    const marks = o.shark ? [[30, 40], [40, 36], [50, 38], [36, 47], [46, 45], [56, 44], [26, 50], [62, 38], [52, 51], [66, 46], [20, 44]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.9" fill="#eef4ff"/>`).join("") +
        A(`M14 48 Q40 40 70 46 M18 56 Q42 50 72 54`, "#eef4ff", 1.4) + A(`M33 43 Q30 50 33 57 M38 42 Q35 50 38 58 M43 41 Q40 50 43 59`, "#4d5f88", 1.8)
      : "";
    const i = inside(b, D(`M0 0 L100 0 L100 40 Q60 36 30 36 Q12 38 0 48 Z`, o.back) + D(`M4 60 Q38 74 72 60 L72 92 L4 92 Z`, "#fff3dc") +
      A(`M18 66 L19.5 72 M25 68.5 L26 75 M32 70 L32.5 77 M39 70.5 L39 77 M46 70 L45.5 76 M53 68.5 L52 74`, "#e2c79e", 1.5) + marks + A(`M85 39 L89 47 M88 50 L94 50`, "#3f5ea8", 1.4));
    const flip = finE(`M50 63 C53 71 59 75 65 74 C61 70 60 66 60 61 Z`, o.body, "#9db8f2", 3.6, "", 3);
    const drops = o.spout ? [[40, 13, 3.6], [32, 18, 2.8], [48, 18, 2.8]].map(([x, y, r]) => P(`M${x} ${y - r * 1.6} C${x + r} ${y - r * 0.2} ${x + r} ${y + r} ${x} ${y + r} C${x - r} ${y + r} ${x - r} ${y - r * 0.2} ${x} ${y - r * 1.6} Z`, "#d8f4ff", 2.6)).join("") + L("M40 27 L40 21", 2.6) : "";
    const turned = `<g transform="translate(100 0) scale(-1 1)">${drops}${P(b, o.body)}${i.g}${flip.g}</g>`;
    const smile6 = L(o.shark ? `M80 55 Q88 60 94 54` : `M78 56 Q86 60 92 55`, 2.4);
    return svg(turned + eye(72, 47, 1.05) + cheek(68.5, 54.5, 4.6) + smile6, k, i.defs + flip.defs);
  }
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
