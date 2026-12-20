/* Let's Go Fishing! - all the art, drawn in Jaime's flat retro chibi house style:
 * one warm-brown outline (#7a4e32), dot eyes, pink cheeks, flat fills and smooth paths.
 * The fish reuse Double Bubble's construction (lens body, swept-back fins tucked behind the body,
 * colour patterns clipped inside the outline) with new lake and river species.
 * LGF_ART.fish[id]() / LGF_ART.dog[id](pose) / LGF_ART.boat() return SVG image URLs.
 */
(function () {
  "use strict";
  const O = "#7a4e32", CH = "#ffb0c0", SW = 3.6;
  const f = (n) => (+n).toFixed(1);
  let uid = 0;

  const P = (d, fill, w = SW) => `<path d="${d}" fill="${fill}" stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const D = (d, fill) => `<path d="${d}" fill="${fill}"/>`;
  const L = (d, w = 2.4, col = O) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const dot = (x, y, r, col = O) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${col}"/>`;
  const ell = (cx, cy, rx, ry, fill, rot = 0) => `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}" transform="rotate(${rot} ${f(cx)} ${f(cy)})" fill="${fill}"/>`;
  const cheek = (x, y, rx = 4.4) => ell(x, y, rx, rx * 0.62, CH);
  const smile = (x, y, w = 4.6, sw = 2.4) => L(`M${f(x - w / 2)} ${f(y)} Q${f(x)} ${f(y + w * 0.55)} ${f(x + w / 2)} ${f(y)}`, sw);
  const wmouth = (x, y, w = 6, sw = 2.4) => L(`M${f(x - w / 2)} ${f(y)} Q${f(x - w / 4)} ${f(y + w * 0.45)} ${f(x)} ${f(y)} Q${f(x + w / 4)} ${f(y + w * 0.45)} ${f(x + w / 2)} ${f(y)}`, sw);
  const face = (ex, ey, s = 1, mouth) => dot(ex, ey, 3.4 * s) + cheek(ex - 3.4 * s, ey + 6.8 * s, 4.4 * s) + (mouth === "w" ? wmouth(ex + 6 * s, ey + 5 * s, 5.5 * s) : smile(ex + 6.5 * s, ey + 5.2 * s, 4.6 * s));
  const sparkle = (x, y, r, col = "#fff") => { const k = r * 0.2; return D(`M${x} ${y - r} Q${x + k} ${y - k} ${x + r} ${y} Q${x + k} ${y + k} ${x} ${y + r} Q${x - k} ${y + k} ${x - r} ${y} Q${x - k} ${y - k} ${x} ${y - r} Z`, col); };
  const clip = (d) => { const id = "c" + (++uid); return [`<clipPath id="${id}"><path d="${d}"/></clipPath>`, `clip-path="url(#${id})"`]; };
  // an outlined shape with a pattern clipped inside it
  const inside = (b, fill, content) => { const [cd, cp] = clip(b); return { defs: cd, g: P(b, fill, 0).replace(/ stroke="[^"]*" stroke-width="0"/, "") + `<g ${cp}>${content}</g>` + P(b, "none") }; };
  function body(x0, x1, cy, h, round = 0.15) { const w = x1 - x0;
    return `M${f(x0)} ${f(cy)} C${f(x0 + w * 0.12)} ${f(cy - h * 0.6)} ${f(x1 - w * round)} ${f(cy - h * 0.62)} ${f(x1)} ${f(cy + h * 0.02)} C${f(x1 - w * round)} ${f(cy + h * 0.62)} ${f(x0 + w * 0.12)} ${f(cy + h * 0.6)} ${f(x0)} ${f(cy)} Z`; }
  function tail(x, cy, s, spread = 0.65) {
    return `M${f(x + 3)} ${f(cy - 2)} C${f(x - s * 0.35)} ${f(cy - s * 0.2)} ${f(x - s * 0.75)} ${f(cy - s * spread)} ${f(x - s)} ${f(cy - s * spread * 0.95)} C${f(x - s * 0.8)} ${f(cy - s * 0.2)} ${f(x - s * 0.8)} ${f(cy + s * 0.2)} ${f(x - s)} ${f(cy + s * spread * 0.95)} C${f(x - s * 0.75)} ${f(cy + s * spread)} ${f(x - s * 0.35)} ${f(cy + s * 0.2)} ${f(x + 3)} ${f(cy + 2)} Z`; }
  function fan(x, cy, s, h) {
    return `M${f(x + 3)} ${f(cy - 3)} C${f(x - s * 0.4)} ${f(cy - h * 0.9)} ${f(x - s * 1.05)} ${f(cy - h * 1.05)} ${f(x - s)} ${f(cy - h * 0.2)} Q${f(x - s * 1.12)} ${f(cy)} ${f(x - s)} ${f(cy + h * 0.2)} C${f(x - s * 1.05)} ${f(cy + h * 1.05)} ${f(x - s * 0.4)} ${f(cy + h * 0.9)} ${f(x + 3)} ${f(cy + 3)} Z`; }
  // a small lens-shaped side fin hanging down-back from (x, y)
  const pec = (x, y, s) => `M${f(x)} ${f(y)} C${f(x - s * 0.2)} ${f(y + s * 0.8)} ${f(x - s * 0.9)} ${f(y + s * 1.1)} ${f(x - s * 1.1)} ${f(y + s * 0.7)} C${f(x - s * 0.8)} ${f(y + s * 0.3)} ${f(x - s * 0.4)} ${f(y + s * 0.1)} ${f(x)} ${f(y)} Z`;
  // a soft fin swept back from a base: front base (x, y), height h, length len; dir -1 = up (back fin), 1 = down (belly fin)
  const soft = (x, y, len, h, dir = -1) => `M${f(x)} ${f(y)} C${f(x - 1)} ${f(y + dir * h * 0.7)} ${f(x - len * 0.4)} ${f(y + dir * h)} ${f(x - len)} ${f(y + dir * h)} C${f(x - len * 0.9)} ${f(y + dir * h * 0.55)} ${f(x - len * 0.92)} ${f(y + dir * h * 0.15)} ${f(x - len - 1)} ${f(y - dir * 5)} Z`;
  // a spiny fin: n soft points along a base from x0 to x1 (front to back), rising h above y
  function spiny(x0, x1, y, h, n) {
    // a webbed spiny fin: n rounded spine tips joined by soft dips, tallest near the front
    const pts = [];
    for (let i = 0; i <= n; i++) { const t = i / n; pts.push([x1 - 3 - (x1 - 3 - x0) * t, y - h * (1 - t * 0.5)]); }
    let d = `M${f(x1 + 1)} ${f(y + 5)} Q${f(x1)} ${f(pts[0][1] + h * 0.3)} ${f(pts[0][0])} ${f(pts[0][1])}`;
    for (let i = 1; i <= n; i++) { const [px, py] = pts[i - 1], [qx, qy] = pts[i];
      d += ` Q${f((px + qx) / 2)} ${f(Math.max(py, qy) + h * 0.22)} ${f(qx)} ${f(qy)}`; }
    return d + ` L${f(x0 - 1)} ${f(y + 5)} Z`;
  }
  // outline weight: strokes are written at Double Bubble's numbers and scaled to this game's sizes
  const SK = 0.56;
  function svg(inner, w = 100, h = 100, defs = "") {
    inner = inner.replace(/stroke-width="([\d.]+)"/g, (_, n) => `stroke-width="${(n * SK).toFixed(2)}"`);
    const s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w * 4}" height="${h * 4}"><defs>${defs}</defs>${inner}</svg>`;
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(s);
  }

  // ---------------- fish (all face right) ----------------
  const fish = {
    // tiny silver-green minnow with a dark side stripe
    minnow: () => { const b = body(30, 78, 52, 24, 0.22), i = inside(b, "#e6f2dc", D(`M20 52 L90 50 L90 55 L20 57 Z`, "#9fc9a8") + D(`M20 58 Q54 66 90 56 L90 80 L20 80 Z`, "#f6faf0"));
      return svg(P(tail(32, 52, 15), "#c4dfbf") + P(soft(58, 43, 12, 8), "#c4dfbf", 3) + P(b, "none") + i.g + face(66, 48, 0.9), 100, 100, i.defs); },
    // tall round bluegill: blue-green with soft bars, orange breast and a navy "ear" spot
    bluegill: () => { const b = `M22 52 C24 33 40 26 56 26 C72 26 84 38 87 52 C84 66 72 78 56 78 C40 78 24 71 22 52 Z`;
      const bars = [34, 46, 58].map((x) => D(`M${x - 4} 20 L${x + 4} 20 L${x + 2} 84 L${x - 2} 84 Z`, "#93bcae")).join("");
      const i = inside(b, "#a9d2c4", bars + D(`M24 62 Q56 74 90 58 L90 90 L24 90 Z`, "#ffcf8f") + ell(66, 54, 5.4, 3.8, "#4b5a99", 8));
      return svg(P(fan(26, 52, 18, 22), "#93c4b4") + P(`M63 29 C56 18 40 17 29 30 C32 34 34 37 36 41 Z`, "#93c4b4", 3) +
        P(`M58 75 C54 84 44 86 36 80 C40 78 41 75 41 71 Z`, "#93c4b4", 3) + i.g + P(pec(60, 60, 9), "#ffcf8f", 2.6) + face(73, 45), 100, 100, i.defs); },
    // yellow perch: dark green saddle bars, a spiny front fin, orange lower fins
    perch: () => { const b = body(22, 86, 52, 32, 0.2);
      const bars = [32, 42, 52, 62, 72].map((x, j) => D(`M${x - 4} 30 L${x + 4} 30 L${x + 1.5} ${62 - j} L${x - 1.5} ${62 - j} Z`, "#93b062")).join("");
      const i = inside(b, "#ece17e", bars + D(`M20 60 Q54 70 90 58 L90 80 L20 80 Z`, "#fff6d8"));
      return svg(P(tail(24, 52, 18), "#eccb6c") + P(spiny(46, 62, 39, 11, 3), "#f2d27a", 2.8) + P(soft(43, 40, 12, 8), "#eccb6c", 3) +
        P(`M50 63 C48 70 44 73 38 73 C40 70 40 67 40 63 Z`, "#ffab6e", 3) + i.g + P(pec(64, 58, 9), "#ffab6e", 2.6) + face(73, 47), 100, 100, i.defs); },
    // largemouth bass: green with a dark blotchy side stripe and a big grin
    bass: () => { const b = body(18, 86, 54, 36, 0.2);
      const stripe = `M18 52 C26 49 30 54 38 50 C46 47 50 53 58 49 C66 46 70 52 78 49 L90 49 L90 57 L78 57 C70 59 66 54 58 57 C50 60 46 55 38 58 C30 61 26 57 18 58 Z`;
      const i = inside(b, "#a6cc84", D(stripe, "#76a265") + D(`M18 64 Q54 74 90 60 L90 90 L18 90 Z`, "#eef5d2"));
      return svg(P(tail(20, 54, 18), "#94c07a") + P(spiny(46, 62, 40, 10, 3), "#94c07a", 2.8) + P(soft(45, 40, 16, 10), "#94c07a", 3) +
        P(`M48 67 C46 74 41 77 35 77 C37 74 37 70 37 66 Z`, "#94c07a", 3) + i.g + P(pec(62, 61, 9), "#94c07a", 2.6) +
        dot(72, 47, 3.4) + cheek(68.5, 54.5, 4.4) + L(`M86 55 Q80 61 72 58`, 2.4), 100, 100, i.defs); },
    // whiskery catfish: slate body, flat wide head, small tall back fin
    catfish: () => { const b = `M20 54 C26 45 44 39 62 39 C77 39 88 45 90 54 C88 62 78 66 62 66 C44 66 26 62 20 54 Z`;
      const i = inside(b, "#a9b3c4", D(`M18 58 Q56 68 92 57 L92 80 L18 80 Z`, "#e9edf3") + ell(40, 48, 2.2, 1.6, "#8e99ab") + ell(50, 45, 1.8, 1.4, "#8e99ab") + ell(32, 52, 1.6, 1.2, "#8e99ab"));
      return svg(P(tail(22, 54, 16, 0.75), "#97a2b5") + P(`M62 41 C61 32 57 27 50 26 C51 31 51 36 48 42 Z`, "#97a2b5", 3) + P(`M32 46 C31 42 28 41 26 42 C27 44 27 46 27 48 Z`, "#97a2b5", 2.4) +
        P(`M52 64 C49 70 42 72 34 70 C37 68 38 65 38 62 Z`, "#97a2b5", 3) + i.g + P(pec(70, 60, 9), "#97a2b5", 2.6) +
        L(`M86 50 Q93 43 99 44`, 2.2) + L(`M88 56 Q95 58 98 64`, 2.2) + L(`M85 59 Q90 66 89 72`, 2.2) +
        dot(77, 48, 3) + cheek(74, 55, 4) + L(`M89 55 Q85 58 80 56.5`, 2.4), 100, 100, i.defs); },
    // rainbow trout: silver-green back, a pink side stripe and little dark spots
    trout: () => { const b = body(20, 86, 52, 30, 0.2);
      const spots = [[34, 42], [42, 39], [50, 41], [58, 38], [66, 41], [38, 47], [54, 46], [46, 44], [28, 46], [62, 45]].map(([x, y]) => dot(x, y, 1.4, "#6f8a74")).join("");
      const i = inside(b, "#b4d4b6", D(`M18 50 C36 47 54 47 62 49 C65 50 65 56 62 57 C54 58 36 58 18 57 Z`, "#ffa3b8") + D(`M18 58 Q54 68 90 57 L90 80 L18 80 Z`, "#f0f4ee") + spots);
      return svg(P(tail(22, 52, 18), "#a6c9aa") + P(soft(58, 40, 15, 11), "#a6c9aa", 3) + P(`M33 41 C32 37 29 36 27 37 C28 39 28 41 28 43 Z`, "#a6c9aa", 2.4) +
        P(`M46 63 C44 69 40 72 35 72 C37 69 37 66 37 62 Z`, "#ffc2cf", 3) + dot(14, 46, 1.2, "#6f8a74") + dot(11, 54, 1.2, "#6f8a74") + i.g + P(pec(64, 58, 9), "#ffc2cf", 2.6) + face(72, 46), 100, 100, i.defs); },
    // walleye: golden-olive, big glassy eye, spiny front back fin, white tail tip
    walleye: () => { const b = body(18, 88, 52, 32, 0.2);
      const saddles = [30, 44, 58, 70].map((x) => D(`M${x - 5} 30 L${x + 5} 30 L${x + 3} 46 L${x - 3} 46 Z`, "#b9aa55")).join("");
      const i = inside(b, "#dcc86e", saddles + D(`M18 60 Q54 70 92 58 L92 80 L18 80 Z`, "#fff2cc"));
      const tl = tail(20, 52, 18), ti = inside(tl, "#c9b65e", D(`M0 60 L20 56 L20 80 L0 80 Z`, "#fff8e6"));
      return svg(ti.g + P(spiny(44, 60, 39, 12, 3), "#d2be66", 2.8) + P(soft(42, 40, 13, 8), "#c9b65e", 3) +
        P(`M48 63 C46 70 42 73 36 73 C38 70 38 67 38 63 Z`, "#c9b65e", 3) + i.g + P(pec(64, 58, 9), "#c9b65e", 2.6) +
        P(`M80.5 45 C80.5 49 77.5 52 74 52 C70.5 52 67.5 49 67.5 45 C67.5 41 70.5 38 74 38 C77.5 38 80.5 41 80.5 45 Z`, "#fff6dc", 2.4) + dot(74.6, 45.4, 3.8) + dot(73.2, 43.6, 1.2, "#fff") +
        cheek(68, 55, 4.4) + smile(82.5, 54, 4.6), 100, 100, i.defs + ti.defs); },
    // northern pike: long and slim, green with pale bean spots, duck-bill snout, back fin near the tail
    pike: () => { const b = `M16 54 C24 45 58 41 94 42 C112 43 126 47 136 53 C128 59 112 63 94 64 C58 66 24 63 16 54 Z`;
      const beans = [[34, 49], [46, 47], [58, 46], [70, 46], [82, 46], [40, 55], [52, 54], [64, 54], [76, 54], [28, 54], [88, 53]].map(([x, y]) => ell(x, y, 3.6, 1.6, "#e0ecbe", -4)).join("");
      const i = inside(b, "#93bd84", beans + D(`M14 58 Q70 68 140 55 L140 80 L14 80 Z`, "#f1f5dc"));
      return svg(P(tail(18, 54, 18, 0.7), "#f0b48c") + P(`M44 46 C42 38 36 34 28 34 C30 39 30 44 28 50 Z`, "#f0b48c", 3) +
        P(`M44 61 C42 69 36 72 29 72 C31 68 31 64 29 59 Z`, "#f0b48c", 3) + i.g + P(pec(94, 59, 8), "#f0b48c", 2.6) +
        dot(112, 48.5, 3.2) + cheek(108.5, 55, 4.2) + L(`M134 54.5 Q126 57.5 118 56`, 2.4), 140, 100, i.defs); },
    // golden trout: rare, gold with a coral stripe and soft oval side marks
    golden: () => { const b = body(20, 86, 52, 30, 0.2);
      const marks = [30, 40, 50, 60, 70].map((x) => ell(x, 52, 3.2, 5, "#ffc24a")).join("");
      const i = inside(b, "#ffd96a", marks + D(`M18 50 C36 48 54 48 62 49.5 C64.5 50.5 64.5 54.5 62 55 C54 56 36 56 18 55 Z`, "#ff8c7a") + D(`M18 59 Q54 68 90 57 L90 80 L18 80 Z`, "#ff9f7a"));
      return svg(P(tail(22, 52, 18), "#ffc95a") + P(soft(58, 40, 15, 11), "#ffc95a", 3) + P(`M33 41 C32 37 29 36 27 37 C28 39 28 41 28 43 Z`, "#ffc95a", 2.4) +
        P(`M46 63 C44 69 40 72 35 72 C37 69 37 66 37 62 Z`, "#fff2c4", 3) + i.g + P(pec(64, 58, 9), "#fff2c4", 2.6) + face(72, 46) +
        sparkle(14, 30, 4) + sparkle(84, 26, 3.2), 100, 100, i.defs); },
    // lake sturgeon: grey-blue, a row of little diamond plates, pointed snout, long upper tail lobe
    sturgeon: () => { const b = `M24 54 C34 44 66 40 100 41 C116 42 128 46 140 52 C132 58 118 63 100 64 C66 66 34 62 24 54 Z`;
      let scutes = ""; for (let x = 38; x <= 104; x += 11) scutes += P(`M${x} 41 L${x + 3.4} 44.5 L${x} 48 L${x - 3.4} 44.5 Z`, "#eef1f6", 1.8);
      const side = [44, 58, 72, 86].map((x) => P(`M${x} 52 L${x + 2.6} 54.5 L${x} 57 L${x - 2.6} 54.5 Z`, "#eef1f6", 1.6)).join("");
      const i = inside(b, "#a8b6cc", D(`M20 59 Q80 69 144 55 L144 80 L20 80 Z`, "#e9edf4"));
      const tl = `M27 53 C20 46 12 36 4 28 C8 38 10 46 14 54 C12 58 10 62 8 68 C14 64 20 60 27 57 Z`;
      return svg(P(tl, "#97a6bf") + P(`M46 46 C44 38 38 34 31 33 C32 38 32 42 30 48 Z`, "#97a6bf", 3) + P(`M48 62 C46 68 41 71 35 71 C37 68 37 64 36 60 Z`, "#97a6bf", 3) +
        i.g + scutes + side + P(pec(98, 59, 8), "#97a6bf", 2.6) + L(`M128 58 Q129 63 127 66`, 2) + L(`M133 57 Q135 61 134 65`, 2) +
        dot(116, 48.5, 3.2) + cheek(112.5, 55, 4.2) + L(`M136 56 Q131 58 126 57`, 2.2), 150, 100, i.defs); },
    // legendary oarfish: a long silver ribbon with a red frill along its back and a red head crest
    oarfish: () => {
      const N = 40, x0 = 14, x1 = 192, top = [], bot = [], fin = [];
      for (let j = 0; j <= N; j++) { const t = j / N, x = x0 + (x1 - x0) * t, c = 52 + Math.sin(t * Math.PI * 2.2) * 7 * (1 - t * 0.7), th = 0.6 + 12 * Math.pow(t, 0.55);
        top.push([x, c - th]); bot.push([x, c + th]); fin.push([x, c - th - 4 - 3 * Math.pow(t, 0.4) - (j % 2 ? 0 : 2.5)]); }
      const pt = ([x, y]) => `${f(x)} ${f(y)}`;
      const head = `C${f(x1 + 8)} ${f(top[N][1])} ${f(x1 + 10)} ${f(bot[N][1])} ${pt(bot[N])}`;
      const b = `M${pt(top[0])} L${top.slice(1).map(pt).join(" L")} ${head} L${bot.slice(0, N).reverse().map(pt).join(" L")} Z`;
      const fr = `M${pt([fin[0][0], top[0][1] + 2])} L${fin.slice(0, N - 2).map(pt).join(" L")} L${pt([top[N - 2][0], top[N - 2][1] + 3])} L${pt([top[0][0], top[0][1] + 2])} Z`;
      const spots = [40, 70, 100, 130, 160].map((x, j) => ell(x, 52 + Math.sin(((x - x0) / (x1 - x0)) * Math.PI * 2.2) * 7 * (1 - ((x - x0) / (x1 - x0)) * 0.7) + (j % 2 ? 2 : -2), 3, 1.8, "#c9d6ea")).join("");
      const i = inside(b, "#eef3fa", spots);
      const hx = top[N - 3][0], hy = top[N - 3][1];
      const crest = P(`M${f(hx + 2)} ${f(hy + 3)} C${f(hx - 2)} ${f(hy - 14)} ${f(hx - 14)} ${f(hy - 22)} ${f(hx - 30)} ${f(hy - 20)} C${f(hx - 16)} ${f(hy - 15)} ${f(hx - 8)} ${f(hy - 8)} ${f(hx - 4)} ${f(hy + 3)} Z`, "#ff6b6b", 2.8) +
        P(`M${f(hx + 6)} ${f(hy + 3)} C${f(hx + 4)} ${f(hy - 12)} ${f(hx - 4)} ${f(hy - 26)} ${f(hx - 18)} ${f(hy - 32)} C${f(hx - 8)} ${f(hy - 22)} ${f(hx - 2)} ${f(hy - 10)} ${f(hx)} ${f(hy + 3)} Z`, "#ff8a7a", 2.8);
      const ex = x1 - 6, ey = 52 + Math.sin(Math.PI * 2.2) * 7 * 0.3 - 3;
      return svg(P(fr, "#ff6b6b", 2.6) + crest + i.g + dot(ex, ey, 3) + cheek(ex - 4, ey + 6, 4) + smile(ex + 4.5, ey + 5.5, 3.6) +
        sparkle(10, 30, 4.4, "#ffd45e") + sparkle(196, 78, 3.6, "#ffd45e") + sparkle(120, 82, 3, "#ffe9a8"), 210, 100, i.defs); },
    // the funny catch: an old boot with a strand of pond weed
    boot: () => { const b = `M34 20 L62 20 L62 58 C62 62 66 64 72 65 C84 67 90 71 90 78 L90 82 L30 82 L30 70 C32 62 34 50 34 20 Z`;
      const i = inside(b, "#c4946a", D(`M28 74 L94 74 L94 90 L28 90 Z`, "#8f6a4e") + D(`M30 20 L66 20 L66 27 L30 27 Z`, "#a87b55"));
      return svg(P(`M30 82 L90 82 L90 86 C90 88 88 89 86 89 L32 89 C30 89 29 88 29 86 Z`, "#8f6a4e", 3) + i.g +
        L(`M52 34 L59 37 M52 42 L59 45 M52 50 L59 53`, 2.2) + dot(52, 34, 1.6, "#fff5e2") + dot(52, 42, 1.6, "#fff5e2") + dot(52, 50, 1.6, "#fff5e2") +
        P(`M44 20 C46 12 40 8 44 2 C50 8 52 14 50 20 Z`, "#8fcf8a", 2.4) + P(`M60 22 C66 18 70 22 76 18 C74 26 68 28 62 28 Z`, "#8fcf8a", 2.4) +
        D(`M80 90 C80 94 82 96 84 96 C86 96 88 94 88 90 C86 86 84 84 84 84 C84 84 82 86 80 90 Z`, "#b8e4ff"), 100, 100, i.defs); },
  };

  // name, rarity (0 common .. 3 legendary), size range in cm, one-line note
  const SPECIES = [
    { id: "minnow", name: "Minnow", rarity: 0, cm: [4, 9], note: "Small, shiny and always in a hurry." },
    { id: "bluegill", name: "Bluegill", rarity: 0, cm: [12, 24], note: "Look for the little navy spot behind its eye." },
    { id: "perch", name: "Yellow Perch", rarity: 0, cm: [15, 30], note: "Wears stripes like a tiger in a sunhat." },
    { id: "boot", name: "Old Boot", rarity: 0, cm: [26, 30], note: "Somebody's lost boot. Still a bit soggy.", junk: true },
    { id: "bass", name: "Largemouth Bass", rarity: 1, cm: [25, 55], note: "That big grin means it found a snack." },
    { id: "catfish", name: "Catfish", rarity: 1, cm: [30, 70], note: "Feels around the lakebed with its whiskers." },
    { id: "trout", name: "Rainbow Trout", rarity: 1, cm: [25, 60], note: "A pink stripe from nose to tail." },
    { id: "walleye", name: "Walleye", rarity: 2, cm: [30, 70], note: "Big glassy eyes for seeing in the dark." },
    { id: "pike", name: "Northern Pike", rarity: 2, cm: [50, 110], note: "Long, speedy, and very proud of its snout." },
    { id: "golden", name: "Golden Trout", rarity: 2, cm: [20, 45], note: "Lives in cold mountain streams. Sparkly!" },
    { id: "sturgeon", name: "Lake Sturgeon", rarity: 3, cm: [90, 180], note: "An old soul. Its family is older than dinosaurs." },
    { id: "oarfish", name: "Oarfish", rarity: 3, cm: [250, 600], note: "A ribbon from the deep with a bright red crest." },
  ];
  const RARITY = [
    { name: "Common", col: "#9fcf9a" }, { name: "Uncommon", col: "#8fc2ee" },
    { name: "Rare", col: "#c4a6ff" }, { name: "Legendary", col: "#ffc24a" },
  ];

  // ---------------- dogs (front-facing, sitting; 100 x 100) ----------------
  // pose: "sit" (default), "happy" (closed-eye smile), "sad" (droopy brows)
  function eyes(lx, rx, y, pose, r = 3.4) {
    if (pose === "happy") return L(`M${lx - 3.4} ${y + 1} Q${lx} ${y - 3} ${lx + 3.4} ${y + 1}`, 2.6) + L(`M${rx - 3.4} ${y + 1} Q${rx} ${y - 3} ${rx + 3.4} ${y + 1}`, 2.6);
    let s = dot(lx, y, r) + dot(rx, y, r);
    if (pose === "sad") s += L(`M${lx - 4} ${y - 5} L${lx + 3} ${y - 7}`, 2.2) + L(`M${rx + 4} ${y - 5} L${rx - 3} ${y - 7}`, 2.2);
    return s;
  }
  const nose = (x, y, w = 7) => P(`M${f(x - w / 2)} ${f(y)} C${f(x - w / 2)} ${f(y - w * 0.45)} ${f(x + w / 2)} ${f(y - w * 0.45)} ${f(x + w / 2)} ${f(y)} C${f(x + w * 0.3)} ${f(y + w * 0.4)} ${f(x - w * 0.3)} ${f(y + w * 0.4)} ${f(x - w / 2)} ${f(y)} Z`, "#5e3b26", 1.6);
  // seated pear body with two little front paws
  const sitBody = (fill) => P(`M37 62 C30 70 27 84 30 94 L70 94 C73 84 70 70 63 62 Z`, fill);
  const paws = (fill) => P(`M36 94 C35 88 39 85 43 86 C47 87 48 91 47 94 Z`, fill, 2.6) + P(`M53 94 C52 91 53 87 57 86 C61 85 65 88 64 94 Z`, fill, 2.6);
  const shadow = ell(50, 95, 26, 3.2, "rgba(0,0,0,.08)");

  const dog = {
    // Sheba, a tricolour Sheltie: dark chocolate fur, a white mane and blaze, a tan face, tipped ears, fluffy tail
    sheltie: (pose = "sit") => {
      const FUR = "#8e5f48", TAN = "#e9b27c", WH = "#fffaf0";
      const head = `M28 38 C28 22 39 14 50 14 C61 14 72 22 72 38 C72 48 64 58 50 62 C36 58 28 48 28 38 Z`;
      const hi = inside(head, FUR, D(`M20 31 C32 28.5 68 28.5 80 31 L80 70 L20 70 Z`, TAN) + D(`M47 14 C47 24 44 32 41 40 C38 48 40 58 50 62 C60 58 62 48 59 40 C56 32 53 24 53 14 Z`, WH));
      const ruff = `M33 46 C25 49 21 55 22 62 C23 69 28 71 31 75 C34 79 40 79 43 81 C47 83 53 83 57 81 C60 79 66 79 69 75 C72 71 77 69 78 62 C79 55 75 49 67 46 C60 55 40 55 33 46 Z`;
      const bd = `M37 62 C30 70 27 84 30 94 L70 94 C73 84 70 70 63 62 Z`, bi = inside(bd, FUR, D(`M40 62 C38 76 42 90 50 94 C58 90 62 76 60 62 Z`, WH));
      const earL = `M33 27 C30 20 29 14 31 8 C36 9 41 13 44 19 Z`, earR = `M67 27 C70 20 71 14 69 8 C64 9 59 13 56 19 Z`;
      // Sheltie ears are "tipped": the top folds over and down to the side
      const tipL = `M31.5 8 C28 9 25 12 23.5 16.5 C27 16 30.5 14.5 34 11.5 Z`, tipR = `M68.5 8 C72 9 75 12 76.5 16.5 C73 16 69.5 14.5 66 11.5 Z`;
      return svg(shadow + P(`M66 88 C78 90 86 82 84 72 C82 78 76 82 68 82 Z`, FUR) + D(`M84 72 C84.5 76 83.5 79 81.5 81.5 C80 79.5 80.5 77 81 75 Z`, WH) + bi.g + paws(WH) +
        P(earL, FUR) + P(earR, FUR) + D(`M34.5 23 C33 18 33 15 34 12.5 C37 13.5 39.5 16 40.5 19.5 Z`, "#ffc2b0") + D(`M65.5 23 C67 18 67 15 66 12.5 C63 13.5 60.5 16 59.5 19.5 Z`, "#ffc2b0") +
        P(tipL, "#7d5340", 2.8) + P(tipR, "#7d5340", 2.8) +
        P(ruff, WH) + hi.g + eyes(41, 59, 37, pose) + cheek(36, 45, 4.4) + cheek(64, 45, 4.4) + nose(50, 49, 6.5) + wmouth(50, 54, 6), 100, 100, hi.defs + bi.defs); },
    // Jessie, a tricolour Papillon: huge fringed butterfly ears, black side patches with tan eyebrow spots, white blaze
    papillon: (pose = "sit") => {
      const BK = "#5b4842", TAN = "#e8ad72", WH = "#fffaf0";
      const head = `M31 42 C31 28 40 21 50 21 C60 21 69 28 69 42 C69 52 61 60 50 62 C39 60 31 52 31 42 Z`;
      const hi = inside(head, WH, D(`M20 15 L46 15 C44 24 42 30 41 34 C38 38 34 44 30 48 L20 48 Z M80 15 L54 15 C56 24 58 30 59 34 C62 38 66 44 70 48 L80 48 Z`, BK) + ell(36, 47, 5, 3.6, TAN, 20) + ell(64, 47, 5, 3.6, TAN, -20));
      const earL = `M36 28 C28 22 18 18 8 6 C6 18 8 30 14 38 C20 42 28 40 35 36 Z`, earR = `M64 28 C72 22 82 18 92 6 C94 18 92 30 86 38 C80 42 72 40 65 36 Z`;
      const fringeL = `M8 6 C5 12 3 16 2 22 C6 21 6 24 4 29 C8 28 8 31 7 36 C11 34 12 38 14 38 C10 28 8 18 8 6 Z`, fringeR = fringeL.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (m, x, y) => `${100 - x} ${y}`);
      const bd = `M37 62 C30 70 27 84 30 94 L70 94 C73 84 70 70 63 62 Z`, bi = inside(bd, WH, ell(64, 72, 9, 7, BK, -20));
      return svg(shadow + P(`M66 84 C78 82 86 72 84 60 C80 66 74 72 66 76 Z`, WH) + bi.g + paws(WH) +
        P(fringeL, "#fff1e0", 2.4) + P(fringeR, "#fff1e0", 2.4) + P(earL, BK) + P(earR, BK) + D(`M33 32 C26 28 19 24 13 16 C13 24 15 30 19 34 C24 36 29 35 33 32 Z`, "#ffc2b0") + D(`M67 32 C74 28 81 24 87 16 C87 24 85 30 81 34 C76 36 71 35 67 32 Z`, "#ffc2b0") +
        hi.g + ell(41.5, 32.5, 2.4, 1.8, TAN) + ell(58.5, 32.5, 2.4, 1.8, TAN) + eyes(42, 58, 39, pose, 3.2) + cheek(38, 49.5, 3.8) + cheek(62, 49.5, 3.8) + nose(50, 50, 5.6) + wmouth(50, 54.5, 5.4), 100, 100, hi.defs + bi.defs); },
    // Oscar, a scruffy Shih Tzu x Peke: wide fluffy head with tufty edges, long caramel ears, a topknot bow,
    // a little dark mask and a jutting underbite chin (no teeth)
    shihpeke: (pose = "sit") => {
      const CR = "#f4e2c4", CA = "#c9996a", MASK = "#b98a66";
      const head = `M24 40 C22 34 25 30 24 26 C28 25 28 20 33 19 C36 15 41 17 44 14 C48 16 52 16 56 14 C59 17 64 15 67 19 C72 20 72 25 76 26 C75 30 78 34 76 40 C78 46 74 50 75 55 C70 56 68 61 62 61 C58 64 42 64 38 61 C32 61 30 56 25 55 C26 50 22 46 24 40 Z`;
      const hi = inside(head, CR, D(`M38 44 C38 38 44 36 50 36 C56 36 62 38 62 44 C62 52 56 56 50 56 C44 56 38 52 38 44 Z`, MASK));
      const earL = `M30 28 C22 30 17 40 18 52 C17 58 19 64 22 68 C24 64 27 66 29 62 C31 64 33 61 33 58 C35 50 35 38 30 28 Z`;
      const earR = earL.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (m, x, y) => `${100 - x} ${y}`);
      const bd = `M36 60 C29 69 26 84 29 94 L71 94 C74 84 71 69 64 60 Z`;
      return svg(shadow + P(`M66 86 C76 88 84 82 84 74 C80 72 78 76 74 74 C76 78 72 80 68 80 Z`, CR) + P(bd, CR) + paws(CR) +
        P(earL, CA) + P(earR, CA) + hi.g +
        P(`M44 17 C42 10 46 6 50 5 C54 6 58 10 56 17 Z`, CR, 2.8) + P(`M43 9 C38 5 37 13 41 13 L50 10 L59 13 C63 13 62 5 57 9 L50 11 Z`, "#ff9fb6", 2.4) + dot(50, 10.6, 2.1, "#ffc8d6") +
        eyes(40, 60, 36, pose, 3.6) + cheek(34, 45, 4.4) + cheek(66, 45, 4.4) + nose(50, 44, 7) +
        P(`M45 52 C45.5 55.4 47.6 56.6 50 56.6 C52.4 56.6 54.5 55.4 55 52 C52.5 53 47.5 53 45 52 Z`, "#dcb894", 2.2) + L(`M45.5 50.2 Q50 48.4 54.5 50.2`, 2.2), 100, 100, hi.defs); },
  };
  const DOGS = [
    { id: "sheltie", name: "Sheba", breed: "Sheltie", perk: "Herder", perkText: "The green reel zone is a bit bigger." },
    { id: "papillon", name: "Jessie", breed: "Papillon", perk: "Big Ears", perkText: "Hears every nibble: an early wiggle before a bite." },
    { id: "shihpeke", name: "Oscar", breed: "Shih Tzu × Peke", perk: "Lucky Mop", perkText: "Rare fish bite a little more often." },
  ];

  // ---------------- boat, bobber, rod (side view) ----------------
  // a little wooden rowboat, 200 x 70; the rim is at y 22
  function boat() {
    const hull = `M6 22 L194 22 C188 44 170 60 144 62 L56 62 C30 60 12 44 6 22 Z`;
    const i = inside(hull, "#f59f86", D(`M0 22 L200 22 L200 31 L0 31 Z`, "#fff1d8") + L(`M14 42 L186 42 M28 53 L172 53`, 2.2) + D(`M0 22 L200 22 L200 24 L0 24 Z`, "#e7896f"));
    return svg(i.g + P(`M2 20 C2 17 4 16 7 16 L193 16 C196 16 198 17 198 20 C198 23 196 24 193 24 L7 24 C4 24 2 23 2 20 Z`, "#c98d63", 3) +
      P(`M158 46 C152 40 148 36 148 33 C148 30 150 28 153 28 C155.5 28 157 29.5 158 31 C159 29.5 160.5 28 163 28 C166 28 168 30 168 33 C168 36 164 40 158 46 Z`, "#fff1d8", 2.4), 200, 70, i.defs);
  }
  // red-and-white bobber, 30 x 40
  function bobber() {
    const b = `M15 6 C24 6 27 14 27 20 C27 28 22 34 15 34 C8 34 3 28 3 20 C3 14 6 6 15 6 Z`, i = inside(b, "#fffaf0", D(`M0 0 L30 0 L30 20 L0 20 Z`, "#ff7a7a"));
    return svg(P(`M13 6 L13 1 C13 0 17 0 17 1 L17 6 Z`, "#fffaf0", 2) + i.g + sparkle(10, 13, 2.6), 30, 40, i.defs);
  }

  window.LGF_ART = { fish, SPECIES, RARITY, dog, DOGS, boat, bobber, O, CH, sparkle, svg, P, D, L, dot, ell, inside };
})();
