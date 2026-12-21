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
    // walleye: golden-olive, a slightly bigger dot eye (a nod to its glassy eyes), spiny front back fin, white tail tip
    walleye: () => { const b = body(18, 88, 52, 32, 0.2);
      const saddles = [30, 44, 58, 70].map((x) => D(`M${x - 5} 30 L${x + 5} 30 L${x + 3} 46 L${x - 3} 46 Z`, "#b9aa55")).join("");
      const i = inside(b, "#dcc86e", saddles + D(`M18 60 Q54 70 92 58 L92 80 L18 80 Z`, "#fff2cc"));
      const tl = tail(20, 52, 18), ti = inside(tl, "#c9b65e", D(`M0 60 L20 56 L20 80 L0 80 Z`, "#fff8e6"));
      return svg(ti.g + P(spiny(44, 60, 39, 12, 3), "#d2be66", 2.8) + P(soft(42, 40, 13, 8), "#c9b65e", 3) +
        P(`M48 63 C46 70 42 73 36 73 C38 70 38 67 38 63 Z`, "#c9b65e", 3) + i.g + P(pec(64, 58, 9), "#c9b65e", 2.6) +
        face(73.5, 45.5, 1.22), 100, 100, i.defs + ti.defs); },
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
      const top = (x) => 41 + 6 * Math.pow(Math.max(0, (90 - x) / 52), 2);
      let scutes = ""; for (let x = 40; x <= 104; x += 11) { const y = top(x) + 4.6; scutes += P(`M${x} ${f(y - 3)} L${x + 3} ${f(y)} L${x} ${f(y + 3)} L${x - 3} ${f(y)} Z`, "#eef1f6", 1.8); }
      const side = [44, 58, 72, 86].map((x) => P(`M${x} 52 L${x + 2.6} 54.5 L${x} 57 L${x - 2.6} 54.5 Z`, "#eef1f6", 1.6)).join("");
      const i = inside(b, "#a8b6cc", D(`M20 59 Q80 69 144 55 L144 80 L20 80 Z`, "#e9edf4") + scutes + side);
      const tl = `M27 53 C20 46 12 36 4 28 C8 38 10 46 14 54 C12 58 10 62 8 68 C14 64 20 60 27 57 Z`;
      return svg(P(tl, "#97a6bf") + P(`M46 46 C44 38 38 34 31 33 C32 38 32 42 30 48 Z`, "#97a6bf", 3) + P(`M48 62 C46 68 41 71 35 71 C37 68 37 64 36 60 Z`, "#97a6bf", 3) +
        i.g + P(pec(98, 59, 8), "#97a6bf", 2.6) + L(`M128 58 Q129 63 127 66`, 2) + L(`M133 57 Q135 61 134 65`, 2) +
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
      return svg(P(`M30 82 L90 82 L90 86 C90 88 88 89 86 89 L32 89 C30 89 29 88 29 86 Z`, "#8f6a4e", 3) + i.g + P(`M35.5 20.5 C35.5 17.6 41 16 48 16 C55 16 60.5 17.6 60.5 20.5 C60.5 23 55 24.4 48 24.4 C41 24.4 35.5 23 35.5 20.5 Z`, "#5e4232", 2.6) +
        L(`M52 34 L59 37 M52 42 L59 45 M52 50 L59 53`, 2.2) + dot(52, 34, 1.6, "#fff5e2") + dot(52, 42, 1.6, "#fff5e2") + dot(52, 50, 1.6, "#fff5e2") +
        P(`M43 21 C45 13 39 9 43 3 C49 9 51 15 49 21 Z`, "#8fcf8a", 2.4) + P(`M53 21 C56 13 64 10 72 13 C68 15 63 17 58 21.5 Z`, "#8fcf8a", 2.4) +
        D(`M80 90 C80 94 82 96 84 96 C86 96 88 94 88 90 C86 86 84 84 84 84 C84 84 82 86 80 90 Z`, "#b8e4ff"), 100, 100, i.defs); },
  };

  // name, rarity (0 common .. 3 legendary), size range in cm, one-line note
  const SPECIES = [
    { id: "minnow", name: "Minnow", rarity: 0, cm: [4, 9], note: "Small, shiny and always in a hurry." },
    { id: "bluegill", name: "Bluegill", rarity: 0, cm: [12, 24], note: "Look for the little navy spot behind its eye." },
    { id: "perch", name: "Yellow Perch", rarity: 0, cm: [15, 30], note: "Wears stripes like a tiger in a sunhat." },
    { id: "boot", name: "Old Boot", rarity: 0, cm: [26, 30], note: "Somebody's lost boot. Still a bit soggy.", junk: true },
    { id: "bass", name: "Largemouth Bass", rarity: 1, cm: [25, 55], note: "That big grin means it found a snack." },
    { id: "catfish", name: "Catfish", rarity: 1, cm: [30, 70], note: "Feels around the lakebed with its whiskers.", best: "night" },
    { id: "trout", name: "Rainbow Trout", rarity: 1, cm: [25, 60], note: "A pink stripe from nose to tail.", best: "dawn" },
    { id: "walleye", name: "Walleye", rarity: 2, cm: [30, 70], note: "Big glassy eyes for seeing in the dark.", best: "dusk" },
    { id: "pike", name: "Northern Pike", rarity: 2, cm: [50, 110], note: "Long, speedy, and very proud of its snout.", best: "dusk" },
    { id: "golden", name: "Golden Trout", rarity: 2, cm: [20, 45], note: "Lives in cold mountain streams. Sparkly!", best: "dawn" },
    { id: "sturgeon", name: "Lake Sturgeon", rarity: 3, cm: [90, 180], note: "An old soul. Its family is older than dinosaurs." },
    { id: "oarfish", name: "Oarfish", rarity: 3, cm: [250, 600], note: "A ribbon from the deep with a bright red crest. Only rises at night.", best: "night", only: "night" },
  ];
  const RARITY = [
    { name: "Common", col: "#9fcf9a" }, { name: "Uncommon", col: "#8fc2ee" },
    { name: "Rare", col: "#c4a6ff" }, { name: "Legendary", col: "#ffc24a" },
  ];

  // ---------------- dogs (front-facing, sitting; 100 x 100) ----------------
  // Soft chibis like the arcade's clown bear: each dog's body is ONE silhouette (every fur shape is
  // stroked at double width, then all are filled on top, so only the outer edge has an outline).
  // Markings are flat colour clipped inside. Fur is a few big rounded tufts, never spikes.
  // In the boat the rim sits at y 72, so the head and the top of the chest peek over it.
  // pose: "sit" (default), "happy" (closed-eye smile), "sad" (droopy brows)
  const EYE = "#3b2a22";
  function eyes(lx, rx, y, pose, r = 3.4, col = EYE) {
    if (pose === "happy") return L(`M${lx - 3.4} ${y + 1} Q${lx} ${y - 3} ${lx + 3.4} ${y + 1}`, 2.6, col) + L(`M${rx - 3.4} ${y + 1} Q${rx} ${y - 3} ${rx + 3.4} ${y + 1}`, 2.6, col);
    // house eyes: tall ovals scaled from the old dot (k = r / 6.2), a touch higher, with a small highlight up and to the right
    const k = r / 6.2, oval = (x) => ell(x, y - k, 5.33 * k, 10.4 * k, col) + dot(x + 1.82 * k, y - 5.68 * k, 1.71 * k, "#fff");
    let s = oval(lx) + oval(rx);
    if (pose === "sad") s += L(`M${lx - 4} ${y - 9} L${lx + 3} ${y - 11}`, 2.2, col) + L(`M${rx + 4} ${y - 9} L${rx - 3} ${y - 11}`, 2.2, col);
    return s;
  }
  const nose = (x, y, w = 7, col = "#4a3128") => P(`M${f(x - w / 2)} ${f(y)} C${f(x - w / 2)} ${f(y - w * 0.45)} ${f(x + w / 2)} ${f(y - w * 0.45)} ${f(x + w / 2)} ${f(y)} C${f(x + w * 0.3)} ${f(y + w * 0.42)} ${f(x - w * 0.3)} ${f(y + w * 0.42)} ${f(x - w / 2)} ${f(y)} Z`, col, 1.8);
  const paths = (ds) => ds.map((d) => `<path d="${d}"/>`).join("");
  // one outlined silhouette from several shapes, with markings clipped inside it
  function blob(ds, fill, marks = "", w = SW) {
    const id = "c" + (++uid);
    return { defs: `<clipPath id="${id}">${paths(ds)}</clipPath>`,
      g: `<g stroke="${O}" stroke-width="${w * 2}" stroke-linejoin="round" fill="${O}">${paths(ds)}</g><g fill="${fill}">${paths(ds)}</g><g clip-path="url(#${id})">${marks}</g>` };
  }
  // a rounded, tufty ellipse: k soft bumps around the edge (the bear's ruffle shape)
  function fluff(cx, cy, rx, ry, k, bulge = 1.14, rot = 0) {
    let d = "";
    for (let i = 0; i <= k; i++) {
      const sp = (Math.PI * 2) / k, t = i * sp + rot, X = (a, r) => f(cx + rx * r * Math.cos(a)), Y = (a, r) => f(cy + ry * r * Math.sin(a));
      if (!i) { d = `M${X(t, 1)} ${Y(t, 1)}`; continue; }
      const t0 = t - sp;
      d += ` C${X(t0 + sp * 0.12, bulge)} ${Y(t0 + sp * 0.12, bulge)} ${X(t0 + sp * 0.88, bulge)} ${Y(t0 + sp * 0.88, bulge)} ${X(t, 1)} ${Y(t, 1)}`;
    }
    return d + "Z";
  }
  const mirror = (d) => d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (m, x, y) => `${f(100 - x)} ${y}`);
  const shadow = ell(50, 97, 27, 3, "rgba(0,0,0,.08)");
  const feet = [`M34 97 C32 92 35 89 41 89 C47 89 49 92 47 97 Z`, `M66 97 C68 92 65 89 59 89 C53 89 51 92 53 97 Z`];
  const toes = (col = O) => L(`M39 97 L39 94.5 M44 97 L44 94.5 M61 97 L61 94.5 M56 97 L56 94.5`, 1.8, col);

  const dog = {
    // Sheba, a tricolour Sheltie: deep chocolate back, head and tail; a big white mane, chest and front legs;
    // tan cheeks, brows and hips; a long fine muzzle and semi-erect ears that fold over at the tips
    sheltie: (pose = "sit") => {
      const BR = "#6e4636", BR2 = "#5c392b", TAN = "#e0a36c", WH = "#fffaf0";
      const tail = blob([`M64 92 C76 95 88 90 90 79 C91 71 87 66 82 68 C84 76 79 84 68 85 Z`], BR, ell(87, 70, 6, 5.5, WH) + ell(80, 84, 7, 4, TAN, -20));
      const bd = blob([`M50 58 C63 58 70 70 71 83 C72 92 67 97 60 97 L40 97 C33 97 28 92 29 83 C30 70 37 58 50 58 Z`, fluff(50, 64, 30, 15, 11, 1.13, 0.29), ...feet], WH,
        D(`M10 70 C22 72 33 77 37 86 C38.5 90 38.5 94 38 98 L10 98 Z`, BR) + D(mirror(`M10 70 C22 72 33 77 37 86 C38.5 90 38.5 94 38 98 L10 98 Z`), BR) +
        D(`M18 98 C20 90 24 85 30 84 C33 86 34 92 33 98 Z`, TAN) + D(mirror(`M18 98 C20 90 24 85 30 84 C33 86 34 92 33 98 Z`), TAN) + L(`M50 82 L50 96`, 2, "#e6dccb"));
      // ears: rounded, standing up, the top third flopping outward. Head and ears are ONE silhouette (no inner outline).
      const ear = `M30 31 C26.5 24 25.5 16 27.5 10.5 C29 6.5 34 6 37 8.5 C41 12 44 16 46 22 Z`;
      const earInk = D(`M33 27 C31.5 23 31.8 19.5 33 17 C35.5 18 38.5 20.5 40 23.5 Z`, "#f2b8a6") + D(`M20 0 L42 0 L42 14 C36 13 30 14 20 18 Z`, BR2) + L(`M27.5 17 C32 14.6 36.5 14 40.5 14.6`, 2, "#4a2d22");
      // a round skull and full cheeks, then a longer, finer Sheltie snout
      const head = `M50 15 C63 15 71 23 71 34 C71 41 68.5 45.5 64.5 48.5 C61 51 58 53.5 56.2 57.5 C54.8 61 53.2 64.6 50 64.6 C46.8 64.6 45.2 61 43.8 57.5 C42 53.5 39 51 35.5 48.5 C31.5 45.5 29 41 29 34 C29 23 37 15 50 15 Z`;
      const hd = blob([ear, mirror(ear), head], BR,
        earInk + mirror(earInk) +
        D(`M26 38.5 C33 36 40 38 45 40.5 C47.5 41.5 52.5 41.5 55 40.5 C60 38 67 36 74 38.5 L74 72 L26 72 Z`, TAN) +
        // a soft white wedge between the eyes that widens into the white muzzle and chin
        D(`M49.3 29.5 C49 34 48.3 38 47 42 C45.2 47 44.6 53 45.8 58 C46.8 62 48.2 64.6 50 64.6 C51.8 64.6 53.2 62 54.2 58 C55.4 53 54.8 47 53 42 C51.7 38 51 34 50.7 29.5 Z`, WH) +
        ell(41.5, 28.4, 2.4, 1.7, TAN) + ell(58.5, 28.4, 2.4, 1.7, TAN));
      return svg(shadow + tail.g + bd.g + toes("#cdbfae") + hd.g + eyes(41.5, 58.5, 36.5, pose, 3.3) + cheek(35.5, 45.5, 4.2) + cheek(64.5, 45.5, 4.2) +
        nose(50, 57, 6, "#3b2a22") + wmouth(50, 60.8, 4.6, 2.2), 100, 100, tail.defs + bd.defs + hd.defs); },

    // Jessie, a tricolour Papillon: big upright black butterfly ears with a soft fringe, a white blaze up a
    // black face, tan brows and cheeks, a white muzzle; a small, silky, mostly white body with black patches
    papillon: (pose = "sit") => {
      const BK = "#4e3f3a", TAN = "#e3a46c", WH = "#fffaf0", PK = "#f2b8a6";
      const tail = blob([`M62 90 C70 91 76 86 77 80 L70 79 Z`, fluff(76, 72, 7.5, 12, 7, 1.18, 0.4)], WH);
      const bd = blob([`M50 58 C61 58 67 70 68 83 C69 92 65 97 58 97 L42 97 C35 97 31 92 32 83 C33 70 39 58 50 58 Z`, fluff(50, 64, 18, 11, 8, 1.16, 0.39), ...feet], WH,
        L(`M50 80 L50 96`, 2, "#e6dccb"));
      // butterfly ears: one smooth sweep up to a round tip, with a soft fringe of 3 bumps underneath
      const ear = `M46 30 C42 20 32 10 20 6 C14 4 9.5 8 10.5 13.5 C6.5 16.5 7.5 22 12.5 23 C10 27.5 13 31.5 18 30.5 C17.5 35.5 22.5 38.5 26.5 36.5 C28 40.5 33 42 36 39 Z`;
      const inner = `M41 30.5 C37.5 23 30 15.5 21.5 12 C19.5 18.5 23 27.5 32 34.5 Z`;
      const ears = P(ear, BK) + P(mirror(ear), BK) + D(inner, PK) + D(mirror(inner), PK);
      const hd = blob([`M50 25 C61.5 25 69 33 69 43.5 C69 53 60.5 60 50 60 C39.5 60 31 53 31 43.5 C31 33 38.5 25 50 25 Z`], BK,
        D(`M47.4 25 C47.4 31 46.8 36 46 40 C42.5 42 40 45 40.5 49 C41.5 55 46 58 50 58 C54 58 58.5 55 59.5 49 C60 45 57.5 42 54 40 C53.2 36 52.6 31 52.6 25 Z`, WH) +
        ell(37.8, 48.5, 3.6, 3.2, TAN, 25) + ell(62.2, 48.5, 3.6, 3.2, TAN, -25) + ell(41, 33.2, 2.4, 1.7, TAN) + ell(59, 33.2, 2.4, 1.7, TAN));
      return svg(shadow + tail.g + bd.g + toes("#cdbfae") + ears + hd.g + eyes(41, 59, 41.5, pose, 3.5, "#24180f") + cheek(41.5, 52.2, 3) + cheek(58.5, 52.2, 3) +
        nose(50, 51, 5.4, "#3b2a22") + wmouth(50, 54.6, 4.8, 2.2), 100, 100, tail.defs + bd.defs + hd.defs); },

    // Oscar, a scruffy Shih Tzu x Peke: wavy wheat coat all in soft tufts, long floppy ears with grey tips,
    // a short flat face with grey-brown shading, the nose up high, and an underbite with two little bottom teeth
    shihpeke: (pose = "sit") => {
      const WT = "#e8d0a4", WT2 = "#d8b885", GR = "#9a8574", GR2 = "#7e6a5c";
      const tail = blob([fluff(73, 66, 8, 7, 6, 1.2, 0.2)], WT, ell(76, 63, 4, 3, WT2));
      const bd = blob([fluff(50, 78, 21, 18, 10, 1.1, 0.3), ...feet], WT, ell(50, 76, 9, 11, "#f1dfbb") + D(`M28 60 C34 70 34 84 30 98 L18 98 L18 60 Z`, WT2) + D(mirror(`M28 60 C34 70 34 84 30 98 L18 98 L18 60 Z`), WT2));
      // his long ears are part of the shaggy head: one outline, the hair falling to just below the chin
      const ear = `M31 26 C23 28 18.5 36 18.5 46 C18 51 16.5 55 18 58.5 C17 61.5 19.5 64 22.5 63 C24 66 28 66 29.5 63 C32 64.5 35 62 34 59 Z`;
      const hd = blob([ear, mirror(ear), fluff(50, 40, 25.5, 21, 11, 1.11, -1.57), fluff(50, 20, 7.5, 5, 5, 1.25, -1.57)], WT,
        D(ear, WT2) + D(mirror(ear), WT2) + ell(24, 64.5, 9, 3.4, "#c9b296") + ell(76, 64.5, 9, 3.4, "#c9b296") + D(fluff(50, 40, 25.5, 21, 11, 1.11, -1.57), WT) +
        L(`M27.5 42 C26.5 48 26.5 54 28 59 M72.5 42 C73.5 48 73.5 54 72 59`, 1.8, "#c7a675") +
        ell(50, 50, 14, 10.5, GR) + ell(50, 44, 9, 5.5, GR2) + ell(36, 33, 6, 5, WT2) + ell(64, 33, 6, 5, WT2));
      const teeth = P(`M46.9 53 L47.1 50.9 C47.3 50.2 48.5 50.2 48.7 50.9 L48.9 53 Z`, "#fffaf0", 1.2) + P(`M51.1 53 L51.3 50.9 C51.5 50.2 52.7 50.2 52.9 50.9 L53.1 53 Z`, "#fffaf0", 1.2);
      return svg(shadow + tail.g + bd.g + toes("#b89b70") + hd.g + eyes(39.5, 60.5, 37.5, pose, 3.6) + cheek(33, 45, 4.2) + cheek(67, 45, 4.2) +
        nose(50, 44, 7.5, "#3b2a22") + L(`M44 50.4 Q50 48.6 56 50.4`, 2.2) +
        P(`M45.5 52.2 C46 55.6 48 56.8 50 56.8 C52 56.8 54 55.6 54.5 52.2 C52 53 48 53 45.5 52.2 Z`, GR2, 1.8) + teeth, 100, 100, tail.defs + bd.defs + hd.defs); },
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

  // ---------------- treats and tank decorations (100 x 100, sitting on y 96) ----------------
  const bone = () => svg(P(`M30 44 C26 36 14 38 15 46 C10 48 10 56 16 58 C16 66 28 66 30 58 L70 58 C72 66 84 66 84 58 C90 56 90 48 85 46 C86 38 74 36 70 44 Z`, "#fff3dc", 4.4) +
    L(`M34 51 L66 51`, 2.4, "#ead3ad"), 100, 100);
  const DECOR = {
    // a pink branching coral with pale dots
    coral: () => { const b = `M40 96 C41 84 33 76 27 66 C23 59 28 53 33 58 C37 63 41 69 45 71 C43 60 41 46 47 39 C52 34 58 39 56 47 C54 57 54 65 56 71 C60 65 64 58 70 54 C76 50 81 56 77 62 C71 72 62 82 62 96 Z`;
      const i = inside(b, "#ff9fb2", [[31, 61], [50, 46], [73, 58], [44, 82], [57, 86], [50, 62]].map(([x, y]) => dot(x, y, 2.2, "#ffd0da")).join(""));
      return svg(i.g, 100, 100, i.defs); },
    // a sandcastle with three towers, an arched door and a pink flag
    castle: () => { const b = `M22 96 L22 50 L20 50 L20 40 L27 40 L27 45 L32 45 L32 40 L38 40 L38 34 L36 34 L36 24 L43 24 L43 29 L47 29 L47 24 L53 24 L53 29 L57 29 L57 24 L64 24 L64 34 L62 34 L62 40 L68 40 L68 45 L73 45 L73 40 L80 40 L80 50 L78 50 L78 96 Z`;
      const i = inside(b, "#f4d79c", D(`M0 50 L100 50 L100 54 L0 54 Z M38 34 L62 34 L62 38 L38 38 Z`, "#e6c07e") + D(`M10 84 L100 84 L100 100 L10 100 Z`, "#e9c88a"));
      return svg(P(`M50 24 L50 8`, "none", 2.6) + P(`M50 8 L63 12.5 L50 17 Z`, "#ff9fb6", 2.4) + i.g + P(`M43 96 L43 74 C43 66 57 66 57 74 L57 96 Z`, "#9a6b4a", 2.8) +
        P(`M27 62 C27 58 33 58 33 62 L33 68 L27 68 Z M67 62 C67 58 73 58 73 62 L73 68 L67 68 Z M47 44 C47 40 53 40 53 44 L53 50 L47 50 Z`, "#7fc5da", 2.4), 100, 100, i.defs); },
    // a treasure chest, lid open a crack with gold showing
    chest: () => { const box = `M18 60 L82 60 L82 92 C82 94.5 80.5 96 78 96 L22 96 C19.5 96 18 94.5 18 92 Z`, lid = `M17 60 L17 50 C17 36 30 30 50 30 C70 30 83 36 83 50 L83 60 Z`;
      const bi = inside(box, "#c98d5c", D(`M44 60 L56 60 L56 96 L44 96 Z`, "#ffd45e") + L(`M18 76 L44 76 M56 76 L82 76`, 2, "#a8714a")), li = inside(lid, "#d49a68", D(`M44 20 L56 20 L56 60 L44 60 Z`, "#ffd45e"));
      return svg(P(`M24 60 C28 54 36 52 42 55 C46 51 54 51 58 55 C64 52 72 54 76 60 Z`, "#ffd45e", 2.6) + bi.g + li.g + P(`M45 64 L55 64 L55 74 C55 77 45 77 45 74 Z`, "#fff3c0", 2.4) + dot(50, 69, 1.6) + sparkle(30, 46, 4) + sparkle(74, 42, 3), 100, 100, bi.defs + li.defs); },
    // a brass diver's helmet with a round window and bolts
    helmet: () => { const h = `M22 96 L22 62 C22 42 34 30 50 30 C66 30 78 42 78 62 L78 96 Z`;
      const i = inside(h, "#e9b55a", D(`M10 84 L90 84 L90 100 L10 100 Z`, "#cf9a45") + D(`M30 34 C36 32 40 36 38 44 C36 52 30 56 26 54 Z`, "#f6cf7e"));
      return svg(i.g + P(`M36 60 C36 51 42 46 50 46 C58 46 64 51 64 60 C64 69 58 74 50 74 C42 74 36 69 36 60 Z`, "#9fdcea", 3.2) + L(`M42 54 L46 51`, 2.4, "#e8f8fc") +
        [[30, 90], [42, 90], [58, 90], [70, 90]].map(([x, y]) => dot(x, y, 2.2, "#a8752f")).join(""), 100, 100, i.defs); },
  };
  // A dog picture: an image file from js/sprites.js when one is listed, otherwise the drawn dog.
  // where: "card" (picker, HUD, sheets) or "boat" (peeking over the rim in the game).
  const dogCache = {};
  function dogImage(id, pose = "sit", where = "card") {
    const S = window.LGF_SPRITES || {}, list = (S.dogs && S.dogs[id]) || {}, dir = (S.base || "") + (S.dir || "img/dogs/");
    const q = S.v ? "?v=" + S.v : "";
    if (where === "boat") {
      const anyBoat = list["boat-sit"] || list["boat-happy"] || list["boat-sad"];
      if (anyBoat) return dir + (list["boat-" + pose] || list["boat-sit"] || anyBoat) + q;
    }
    if (list[pose]) return dir + list[pose] + q;
    return dogCache[id + pose] || (dogCache[id + pose] = dog[id](pose));
  }
  // a soft fish shadow (any species): what you see swimming before you hook it
  const shade = () => svg(D(`M24 22 C34 8 60 5 78 9 C90 12 97 17 98 22 C97 27 90 32 78 35 C60 39 34 36 24 22 Z M26 22 C19 14 11 8 3 6 C6 13 7 18 6 22 C7 26 6 31 3 38 C11 36 19 30 26 22 Z`, "#1f4a63") +
    D(`M52 8 C56 2 64 1 70 7 Z`, "#1f4a63"), 100, 44);
  window.LGF_ART = { fish, SPECIES, RARITY, dog, DOGS, shade, dogImage, boat, bobber, bone, DECOR, O, CH, sparkle, svg, P, D, L, dot, ell, inside };
})();
