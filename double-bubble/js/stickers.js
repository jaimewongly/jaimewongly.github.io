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

  // Wrap a drawing: scale k around its centre (52,48) so the chain grows, return an image URL.
  function svg(inner, k, defs = "") {
    k = ((0.9 + ((k - 0.56) / 0.39) * 0.2) * 1.08).toFixed(3); // the box below is 14% bigger, so tall toppers (leaf, candle, horn) are never cut off // level 1 about 0.82x, top level about 1.08x
    const g = `<g transform="translate(50 47) scale(${k}) translate(-50 -50)">${inner}</g>`;
    const s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-7 -14 114 114"><defs>${defs}</defs>${g}</svg>`;
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(s);
  }
  const clip = (d) => { const id = "c" + (++uid); return [`<clipPath id="${id}"><path d="${d}"/></clipPath>`, `clip-path="url(#${id})"`]; };

  // ---------- cupcakes ----------
  // pleated wrapper from y0 to y1
  function wrapper(y0, y1, wt, wb, fill, pleat) {
    const cx = 50;
    const d = `M${cx - wt} ${y0} L${cx + wt} ${y0} L${cx + wb} ${y1} Q${cx} ${y1 + 3} ${cx - wb} ${y1} Z`;
    let lines = "";
    for (let i = 1; i < 5; i++) {
      const t = i / 5, xt = cx - wt + 2 * wt * t, xb = cx - wb + 2 * wb * t;
      lines += D(`M${f(xt - 1.8)} ${y0} L${f(xt + 1.8)} ${y0} L${f(xb + 1.3)} ${y1} L${f(xb - 1.3)} ${y1} Z`, pleat);
    }
    return P(d, fill) + lines + P(d, "none");
  }
  // soft-serve frosting: one silhouette with three rolls and a curl on top
  const SWIRL = "M20 60 C13 59 14 46 25 46 C20 37 29 30 38 33 C37 24 45 19 52 18 C55 17 58 15 58 11 C65 16 66 25 62 31 C71 30 79 37 75 46 C86 46 87 59 80 60 Z";
  const swirlLines = () => L("M25 46 Q50 55 75 46") + L("M38 33 Q50 40 62 31");
  const cface = (y, s = 1, mouth = "smile") => dot(42, y, 3.1 * s) + dot(58, y, 3.1 * s) + cheek(36, y + 5, 4 * s) + cheek(64, y + 5, 4 * s) + (mouth === "w" ? wmouth(50, y + 3, 6 * s) : smile(50, y + 2.8, 5.2 * s));
  // a cupcake: wrapper, frosting (flat colour or clipped bands), toppings, face
  function cake({ wrap = "#ffd7a8", pleat = "#f5bd85", icing, bands, k, top = "", extra = "", under = "", dy = 0 }) {
    let s = under + wrapper(58, 86, 25, 18, wrap, pleat);
    let defs = "";
    if (bands) {
      const [cd, cp] = clip(SWIRL); defs = cd;
      s += P(SWIRL, bands[0]) + `<g ${cp}>` + bands.map((c, i) => D(`M0 ${60 - i * 13} L100 ${60 - i * 13} L100 ${47 - i * 13} L0 ${47 - i * 13} Z`, c)).join("") + `</g>` + P(SWIRL, "none");
    } else s += P(SWIRL, icing);
    s += swirlLines() + extra + top + cface(70);
    return svg(`<g transform="translate(0 ${dy})">${s}</g>`, k, defs);
  }
  const sprinkles = (list) => list.map(([x, y, a, c]) => `<rect x="${x - 3.2}" y="${y - 1.3}" width="6.4" height="2.6" rx="1.3" fill="${c}" transform="rotate(${a} ${x} ${y})"/>`).join("");
  const SPR = (c1, c2, c3, c4) => sprinkles([[30, 54, 20, c1], [44, 50, -30, c2], [62, 53, 40, c3], [70, 50, -10, c4], [48, 39, 60, c1], [40, 28, 10, c3], [58, 36, -40, c2]]);
  const berry = (x, y, r, col) => P(`M${x - r} ${y} C${x - r} ${y - r * 1.25} ${x + r} ${y - r * 1.25} ${x + r} ${y} C${x + r} ${y + r * 1.15} ${x - r} ${y + r * 1.15} ${x - r} ${y} Z`, col, 2.4);
  const cherry = (x, y, r = 6.5) => L(`M${x + 1} ${y - r + 1} Q${x + 3} ${y - r - 6} ${x + 8} ${y - r - 8}`, 2.4) + berry(x, y, r, "#ff6f8e") + sparkle(x - 2.2, y - 2.2, 1.9);

  const cupcake = [
    // 1 Plain Muffin: a little muffin top, no frosting yet
    () => svg(wrapper(58, 86, 25, 18, "#ffe2b8", "#f6c98f") + P(`M15 60 C10 53 15 45 24 45 C23 35 35 30 42 35 C46 26 60 25 63 34 C71 30 82 36 77 45 C86 46 90 56 85 60 Z`, "#f4c27c") +
      L("M24 45 Q30 50 38 46") + L("M62 46 Q70 50 77 45") +
      D(`M33 52 l3.4 -2.4 l2.2 3.4 Z M47 41 l3.4 -2.4 l2.2 3.4 Z M60 52 l3.4 -2.4 l2.2 3.4 Z M68 43 l3.4 -2.4 l2.2 3.4 Z`, "#8a5a3c") + cface(70), 0.56),
    // 2 Vanilla Swirl
    () => cake({ wrap: "#c9ecd9", pleat: "#a6dcc0", icing: "#fff4d8", k: 0.62 }),
    // 3 Strawberry Swirl
    () => cake({ wrap: "#fff3d6", pleat: "#f6dfae", icing: "#ffb1c1", k: 0.66, dy: 4, top: P(`M46 6 C52 0 64 0 68 8 C70 16 62 24 56 25 C50 24 43 15 46 6 Z`, "#f2604a", 2.4) + P(`M50 5 L57 8 L64 4 L60 0 L57 3 L54 -1 Z`, "#7cc46a", 2) + D(`M52 12 l1.6 1.6 M60 11 l1.6 1.6 M56 18 l1.6 1.6`, "none").replace("/>", ' stroke="#fff3d6" stroke-width="1.8" stroke-linecap="round"/>') }),
    // 4 Sprinkle Swirl
    () => cake({ wrap: "#d8f2ff", pleat: "#b9e3fa", icing: "#fffaf0", k: 0.7, extra: SPR("#5fb4f0", "#ffc83d", "#6fcf86", "#ff7f6b") }),
    // 5 Cherry Top
    () => cake({ wrap: "#ffb3a3", pleat: "#f58f7c", icing: "#fffaf3", k: 0.74, dy: 4, top: cherry(55, 14) }),
    // 6 Chocolate Swirl
    () => cake({ wrap: "#fff1c9", pleat: "#f3dc98", icing: "#b97a56", k: 0.78, dy: 3, under: P(`M60 26 L70 2 L77 5 L67 29 Z`, "#f4c27c", 2.4) + L(`M66 14 L72 16.5 M63 21 L69 23.5 M69 7 L75 9.5`, 1.6), extra: L(`M27 52 q4 4 8 0 q4 -4 8 0 q4 4 8 0 q4 -4 8 0 q4 4 8 0 q4 -4 8 0`, 2).replace('stroke="#7a4e32"', 'stroke="#fffaf3"') }),
    // 7 Mint Chocolate Chip
    () => cake({ wrap: "#d9a982", pleat: "#c08d66", icing: "#b7ecd2", k: 0.8, dy: 3, top: P(`M56 12 C52 4 56 -4 66 -6 C70 2 66 10 58 13 Z`, "#7cc46a", 2.4) + L(`M58 11 L64 -1`, 1.6),
      extra: D(`M31 52 l3.4 -2.4 l2.2 3.4 Z M46 49 l3.4 -2.4 l2.2 3.4 Z M63 51 l3.4 -2.4 l2.2 3.4 Z M54 40 l3.4 -2.4 l2.2 3.4 Z M40 38 l3.4 -2.4 l2.2 3.4 Z M50 26 l3 -2 l2 3 Z`, "#8a5a3c") }),
    // 8 Lemon Star
    () => cake({ wrap: "#fff6c4", pleat: "#f7e08f", icing: "#ffe68a", k: 0.84, dy: 5, top: star(56, 9, 9, "#ffd45e") }),
    // 9 Blueberry Dream
    () => cake({ wrap: "#fff3d6", pleat: "#f6dfae", icing: "#a9c8ff", k: 0.86, dy: 3,
      top: berry(44, 32, 5, "#4f6fd8") + berry(60, 30, 5, "#4f6fd8") + berry(53, 15, 6, "#4f6fd8") + berry(34, 46, 4.4, "#4f6fd8") + berry(68, 45, 4.4, "#4f6fd8") }),
    // 10 Rainbow Swirl: each roll a different pastel
    () => cake({ wrap: "#c9ecd9", pleat: "#a6dcc0", bands: ["#ff9f8f", "#ffd76a", "#9ee0a4", "#8fd0ff"], k: 0.88 }),
    // 11 Birthday Cupcake: a candle with a flame
    () => cake({ wrap: "#b8e4ff", pleat: "#9cd3f7", icing: "#fffaf3", k: 0.9, dy: 6,
      top: P(`M50 19 L50 7 L56 7 L56 19 Z`, "#ff8f6b", 2.6) + D(`M50 13 L56 10 L56 12.5 L50 15.5 Z`, "#fff") + P(`M53 5 C49 1 51 -4 53 -7 C55 -4 57 1 53 5 Z`, "#ffd45e", 2.4),
      extra: SPR("#ff7f6b", "#5fb4f0", "#ffc83d", "#6fcf86") }),
    // 12 Royal Cupcake: gold wrapper and a crown
    () => cake({ wrap: "#ffd45e", pleat: "#f2bb3a", icing: "#ffb8dc", k: 0.92, dy: 7, top: crown(54, 17, 22) }),
    // 13 Galaxy Cupcake: deep violet frosting with stars
    () => cake({ wrap: "#c9b5ff", pleat: "#b49cf5", icing: "#7f6bd6", k: 0.93,
      extra: star(34, 52, 3.6, "#fff3b8", false) + star(62, 50, 3, "#fff3b8", false) + star(50, 42, 2.6, "#fff", false) + star(44, 27, 2.8, "#fff3b8", false) + star(68, 40, 2.2, "#fff", false),
      top: sparkle(82, 18, 5, "#fff3b8") + sparkle(18, 28, 3.6, "#fff3b8") }),
    // 14 Unicorn Cupcake: pastel bands, little ears and a golden horn
    () => cake({ wrap: "#ffd6ec", pleat: "#ffbfdf", bands: ["#d8f2ff", "#ffd6ec", "#c9efe0", "#fff3c4"], k: 0.95, dy: 6,
      under: "",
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

  const fish = {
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
    // a betta: small body, huge flowing fins in the body colour with pale pink edges and rays
    "Betta": (k) => { const b = body(40, 86, 50, 28, 0.2);
      const tl = rimmed(`M44 46 C34 30 22 22 8 22 C12 32 10 40 4 50 C10 60 12 70 8 80 C22 80 34 72 44 56 Z`, "#9c7cff", "#ffaedb", 12);
      const tr = A(`M42 48 L12 28 M41 50 L8 44 M41 52 L8 60 M42 54 L12 74`, "#8466ea");
      const df = rimmed(`M63 39.5 C59 29 50 20 35 16 C39 24 43 33 49 45 Z`, "#9c7cff", "#ffaedb", 9);
      const af = rimmed(`M63 60.5 C60 72 50 82 31 88 C35 80 41 68 48 55 Z`, "#9c7cff", "#ffaedb", 10);
      const vf = P(`M70 60 C69 68 66 76 61 83 C62 75 63 68 65 61 Z`, "#ffaedb", 2.2);
      return svg(tl.g + tr + df.g + af.g + P(b, "#8f6ae8") + vf + P(pec(68, 54, 7), "#ffaedb", 2.4) + face(73, 45), k, tl.defs + df.defs + af.defs); },
    // a deep-bodied rainbowfish: soft rainbow bands along the body, warm fins with red edges
    // the Goldfish's fantail shape in rainbow colours: bands from tail to nose, and fins striped to match
    "Rainbow Fish": (k) => { const b = `M30 54 C30 39 44 31 58 31 C72 31 82 41 82 54 C82 67 72 76 58 76 C44 76 30 69 30 54 Z`;
      const R = ["#ffc2d4", "#ffd7a8", "#ffe39a", "#c4f0b8", "#b8e4ff", "#d9c8ff"];
      const vband = (x0, x1, c) => D(`M${x0} 10 Q${x0 + 4} 54 ${x0} 95 L${x1} 95 Q${x1 + 4} 54 ${x1} 10 Z`, c);
      const i = inside(b, D(`M20 10 L95 10 L95 95 L20 95 Z`, R[5]) + [30, 40, 49, 58, 67, 75].map((x, j) => vband(j ? x : 20, [40, 49, 58, 67, 75, 95][j], R[j])).join(""));
      // tail: the rainbow carries on outward from the body
      const tl = `M34 51 C26 38 16 32 6 34 C8 41 12 45 17 48 C11 50 9 54 10 58 C14 57 18 57 21 58 C15 63 11 69 8 76 C18 78 28 70 34 58 Z`;
      const ti = inside(tl, D(`M0 10 L40 10 L40 95 L0 95 Z`, R[0]) + [[0, 9, R[3]], [9, 18, R[2]], [18, 27, R[1]]].map(([x0, x1, c]) => D(`M${x0} 10 L${x1} 10 L${x1} 95 L${x0} 95 Z`, c)).join("") + A(`M32 52 L10 37 M31 54 L12 54 M32 56 L11 73`, "#f3b3c8", 1.2) + `<path d="${tl}" fill="none" stroke="#ff6f8a" style="stroke-width:4.4"/>`);
      // tall back fin in stacked bands, with rays
      const df = `M64 34 C62 23 53 16 42 15 C44 22 43 30 40 37 Z`;
      const di = inside(df, D(`M30 10 L70 10 L70 40 L30 40 Z`, R[4]) + D(`M30 22 L70 22 L70 40 L30 40 Z`, R[3]) + D(`M30 29 L70 29 L70 40 L30 40 Z`, R[2]) + A(`M60 33 L52 20 M53 34 L46 19 M46 36 L42 20`, "#a9cff0", 1.2) + `<path d="${df}" fill="none" stroke="#b07cf0" style="stroke-width:4.4"/>`);
      const af = rimmed(`M52 74 C50 81 45 85 38 86 C40 82 40 78 41 73 Z`, R[4], "#4fa3f0", 3.6, 2.6), pf = rimmed(pec(60, 63, 10), R[5], "#ff7fb0", 3.6, 2.6);
      return svg(P(tl, R[0]) + ti.g + P(df, R[2], 3) + di.g + af.g + P(b, R[5]) + i.g + pf.g + face(69, 51, 1.05), k, i.defs + ti.defs + di.defs + af.defs + pf.defs); },
    "Golden Koi": (k) => koi(k, { fin: "#ffe592", ray: "#f2c75a",
      spots: P(`M20 52 C24 40 40 34 56 34 C72 34 82 42 86 52 C82 62 72 70 56 70 C40 70 24 64 20 52 Z`, "#ffd45e", 0) + D(`M18 62 Q54 72 90 58 L90 90 L18 90 Z`, "#ffe9a0") + sparkle(44, 44, 3.6, "#f2ad2c") + sparkle(33, 52, 2.6, "#f2ad2c") + sparkle(56, 52, 2.2, "#f2ad2c") + sparkle(60, 41, 2, "#f2ad2c"),
      top: crown(58, 38, 16, "#fff3b8") + sparkle(28, 24, 4) + sparkle(88, 72, 3) }),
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
  const CHAIN = ["Tiny Fry", "Guppy", "Neon Tetra", "Goldfish", "Clownfish", "Blue Tang", "Pufferfish", "Sunfish", "Koi", "Betta", "Rainbow Fish", "Golden Koi", "Royal Fish", "Starlight Fish"];

  // fish grow up the chain: about 0.82x at level 1 to 1.08x at the top
  const kAt = (i) => +(0.82 + (i / 13) * 0.26).toFixed(3);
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
