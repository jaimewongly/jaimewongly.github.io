/* Fins & Frosting - tile themes.
 *
 * A theme is a list of tiles, one per level: level 1 is the "2" tile, level 2 is "4",
 * level 11 is "2048", and so on. Each tile has:
 *   name  - what the tile is called ("Clownfish")
 *   art   - an image URL (a drawn SVG here, but a photo like "images/photos/3.jpg" works too)
 *   bg    - the tile's background (any CSS colour or gradient)
 * Optional theme settings: fit: "cover" makes photos fill the whole tile.
 * Levels past the end of the list reuse the last tile with a colour twist.
 *
 * To add a photo theme later, see the example at the bottom of this file.
 */
(function () {
  "use strict";

  // ---------- small helpers ----------
  function shade(hex, amt) {
    // amt -1..1: negative darkens, positive lightens
    const n = parseInt(hex.slice(1), 16);
    let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    const t = amt < 0 ? 0 : 255, p = Math.abs(amt);
    r = Math.round((t - r) * p + r); g = Math.round((t - g) * p + g); b = Math.round((t - b) * p + b);
    return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }
  function rng(seed) {
    let s = seed >>> 0;
    return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  }
  function svgURL(inner) {
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">' + inner + "</svg>";
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }
  function star4(x, y, r, color) {
    const k = r * 0.28;
    return `<path d="M${x} ${y - r} Q${x + k} ${y - k} ${x + r} ${y} Q${x + k} ${y + k} ${x} ${y + r} Q${x - k} ${y + k} ${x - r} ${y} Q${x - k} ${y - k} ${x} ${y - r} Z" fill="${color}"/>`;
  }
  function star5(x, y, r, fill, line) {
    let d = "";
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.48 : r;
      d += (i ? "L" : "M") + (x + rr * Math.cos(a)).toFixed(1) + " " + (y + rr * Math.sin(a)).toFixed(1);
    }
    return `<path d="${d}Z" fill="${fill}" stroke="${line}" stroke-width="1.6" stroke-linejoin="round"/>`;
  }
  function crown(x, y, w) {
    const h = w * 0.62, l = x - w / 2, r = x + w / 2;
    return `<path d="M${l} ${y} L${l - 1} ${y - h} L${l + w * 0.27} ${y - h * 0.5} L${x} ${y - h * 1.15} L${r - w * 0.27} ${y - h * 0.5} L${r + 1} ${y - h} L${r} ${y} Z" fill="#ffd34d" stroke="#d99a16" stroke-width="1.6" stroke-linejoin="round"/>` +
      `<circle cx="${x}" cy="${y - h * 0.42}" r="${w * 0.09}" fill="#ff6fa8"/>` +
      `<circle cx="${l - 1}" cy="${y - h}" r="${w * 0.07}" fill="#fff6c7"/><circle cx="${r + 1}" cy="${y - h}" r="${w * 0.07}" fill="#fff6c7"/><circle cx="${x}" cy="${y - h * 1.15}" r="${w * 0.08}" fill="#fff6c7"/>`;
  }

  // ---------- fishies ----------
  // Each fish has a fish-shaped body (rounded head on the right, tapering to the tail on the left),
  // set by its length (len) and half-height (h), plus fins and a tail that suit the species.
  const TAIL_LEN = { fan: 22, bigfan: 28, fork: 20, small: 13, flowing: 26, betta: 32 };
  function fishSVG(o, uid) {
    const cy = 50, L = o.len, H = o.h;
    const tl = TAIL_LEN[o.tail];
    const hx = 50 + (L + tl) / 2, tx = hx - L;          // head tip, tail root
    const th = H * (o.root || 0.26);                     // body thickness where the tail joins
    const cx = tx + L * 0.55, rx = L / 2, ry = H;        // rough centre, for patterns
    const line = o.line || shade(o.body, -0.38);
    const fin = o.fin, finLine = o.finLine || shade(fin, -0.35);
    const tailC = o.tailColor || fin, tailLine = o.finLine || shade(tailC, -0.35);
    const sw = 'stroke-width="2.1" stroke-linejoin="round"';
    const f = (n) => n.toFixed(1);
    let s = "";

    const body = `M${f(tx)} ${f(cy - th)} C${f(tx + L * 0.28)} ${f(cy - H * 1.08)} ${f(hx - L * 0.2)} ${f(cy - H * 1.02)} ${f(hx)} ${f(cy + H * 0.06)}` +
      ` C${f(hx - L * 0.16)} ${f(cy + H * 1.0)} ${f(tx + L * 0.3)} ${f(cy + H * 1.04)} ${f(tx)} ${f(cy + th)} Z`;

    // tail
    const a = tx + 3;
    const tails = {
      fan: `M${a} ${cy} C${a - 8} ${cy - 6} ${a - 18} ${cy - 18} ${a - 22} ${cy - 15} Q${a - 26} ${cy} ${a - 22} ${cy + 15} C${a - 18} ${cy + 18} ${a - 8} ${cy + 6} ${a} ${cy} Z`,
      bigfan: `M${a} ${cy} C${a - 8} ${cy - 8} ${a - 22} ${cy - 24} ${a - 28} ${cy - 18} Q${a - 33} ${cy} ${a - 28} ${cy + 18} C${a - 22} ${cy + 24} ${a - 8} ${cy + 8} ${a} ${cy} Z`,
      fork: `M${a} ${cy} C${a - 6} ${cy - 6} ${a - 14} ${cy - 16} ${a - 21} ${cy - 18} Q${a - 15} ${cy - 6} ${a - 12} ${cy} Q${a - 15} ${cy + 6} ${a - 21} ${cy + 18} C${a - 14} ${cy + 16} ${a - 6} ${cy + 6} ${a} ${cy} Z`,
      small: `M${a} ${cy} L${a - 12} ${cy - 9} Q${a - 15} ${cy} ${a - 12} ${cy + 9} Z`,
      flowing: `M${a} ${cy} C${a - 12} ${cy - 18} ${a - 26} ${cy - 26} ${a - 26} ${cy - 11} C${a - 24} ${cy - 4} ${a - 19} ${cy} ${a - 24} ${cy + 9} C${a - 26} ${cy + 26} ${a - 12} ${cy + 18} ${a} ${cy} Z`,
      betta: `M${a} ${cy} C${a - 10} ${cy - 28} ${a - 32} ${cy - 34} ${a - 32} ${cy - 12} C${a - 31} ${cy - 4} ${a - 26} ${cy} ${a - 32} ${cy + 12} C${a - 32} ${cy + 34} ${a - 10} ${cy + 28} ${a} ${cy} Z`,
    };
    s += `<path d="${tails[o.tail]}" fill="${tailC}" stroke="${tailLine}" ${sw}/>`;
    if (["betta", "flowing", "bigfan"].includes(o.tail)) {
      for (const k of [-13, -5, 5, 13]) s += `<path d="M${a} ${cy} Q${a - 13} ${cy + k} ${a - 21} ${cy + k * 1.5}" stroke="${tailLine}" stroke-width="1.1" fill="none" opacity=".45"/>`;
    }

    // top fin (s = 1) and bottom fin (s = -1); Y(k) is k units outside the body edge
    const finPath = (type, sg) => {
      const Y = (k) => f(cy - sg * (H + k));
      const front = hx - L * 0.38, back = tx + L * 0.3;
      switch (type) {
        case "tri": return `M${f(front)} ${Y(-5)} Q${f(front - 3)} ${Y(8)} ${f(back - 3)} ${Y(11)} L${f(back)} ${Y(-5)} Z`;
        case "round": return `M${f(front)} ${Y(-5)} C${f(front - 2)} ${Y(13)} ${f(back - 4)} ${Y(13)} ${f(back - 3)} ${Y(-5)} Z`;
        case "small": return `M${f(cx + 4)} ${Y(-4)} Q${f(cx)} ${Y(7)} ${f(cx - 8)} ${Y(5)} L${f(cx - 8)} ${Y(-4)} Z`;
        case "long": return `M${f(hx - L * 0.3)} ${Y(-5)} C${f(hx - L * 0.38)} ${Y(5)} ${f(tx + 8)} ${Y(5)} ${f(tx + 2)} ${Y(-H * 0.6)} Z`;
        case "tall": return `M${f(cx + 5)} ${Y(-5)} C${f(cx + 2)} ${Y(10)} ${f(cx - 8)} ${Y(19)} ${f(tx - 3)} ${Y(21)} C${f(tx + 3)} ${Y(10)} ${f(cx - 12)} ${Y(1)} ${f(cx - 14)} ${Y(-5)} Z`;
        case "flow": return `M${f(cx + 8)} ${Y(-5)} C${f(cx + 2)} ${Y(14)} ${f(tx - 4)} ${Y(22)} ${f(tx - 14)} ${Y(14)} C${f(tx - 6)} ${Y(6)} ${f(tx)} ${Y(-2)} ${f(tx + 4)} ${Y(-6)} Z`;
        default: return "";
      }
    };
    for (const [type, sg] of [[o.top, 1], [o.bottom, -1]]) {
      const d = type && finPath(type, sg);
      if (d) s += `<path d="${d}" fill="${fin}" stroke="${finLine}" ${sw}/>`;
    }
    // puffer spikes
    if (o.spikes) {
      for (let i = 0; i < 14; i++) {
        const an = (i / 14) * Math.PI * 2 + 0.2;
        if (Math.cos(an) < -0.7) continue;
        const bx = cx + Math.cos(an) * rx * 0.95, by = cy + Math.sin(an) * ry * 0.95;
        const tx2 = cx + Math.cos(an) * (rx + 6), ty = cy + Math.sin(an) * (ry + 6);
        const px = -Math.sin(an) * 2.6, py = Math.cos(an) * 2.6;
        s += `<path d="M${f(bx + px)} ${f(by + py)} L${f(tx2)} ${f(ty)} L${f(bx - px)} ${f(by - py)} Z" fill="${shade(o.body, -0.15)}" stroke="${line}" stroke-width="1.2" stroke-linejoin="round"/>`;
      }
    }

    // body, with its pattern clipped inside
    const clip = "b" + uid;
    s += `<defs><clipPath id="${clip}"><path d="${body}"/></clipPath></defs>`;
    s += `<path d="${body}" fill="${o.body}"/>`;
    let p = "";
    if (o.belly) p += `<ellipse cx="${f(cx + 2)}" cy="${f(cy + H * 0.7)}" rx="${f(rx)}" ry="${f(H * 0.55)}" fill="${o.belly}"/>`;
    else p += `<ellipse cx="${f(cx + 2)}" cy="${f(cy + H * 0.8)}" rx="${f(rx * 0.9)}" ry="${f(H * 0.5)}" fill="#fff" opacity=".28"/>`;
    const pat = o.pattern;
    if (pat === "neon") {
      p += `<rect x="${f(tx)}" y="${cy + 1}" width="${f(L * 0.62)}" height="${f(H * 0.5)}" fill="#ff4f6d"/>`;
      p += `<rect x="${f(tx)}" y="${f(cy - H * 0.38)}" width="${f(L)}" height="${f(H * 0.36)}" fill="#3df2ff"/>`;
    } else if (pat === "clown") {
      for (const [x, w] of [[hx - L * 0.34, 7], [cx - L * 0.12, 8], [tx + 1, 5]]) p += `<rect x="${f(x)}" y="${cy - H - 2}" width="${w}" height="${H * 2 + 4}" rx="3" fill="#fff" stroke="#2b2b2b" stroke-width="1.6"/>`;
    } else if (pat === "tang") {
      p += `<path d="M${f(tx + 2)} ${cy - 2} Q${f(cx - 4)} ${f(cy - H * 0.95)} ${f(hx - L * 0.22)} ${f(cy - H * 0.35)} Q${f(cx)} ${f(cy - H * 0.1)} ${f(cx - 8)} ${f(cy + H * 0.45)} Q${f(tx + 10)} ${cy + 2} ${f(tx + 2)} ${cy - 2} Z" fill="#1b2f6b"/>`;
    } else if (pat === "spots") {
      for (const [dx, dy, r] of [[-0.2, -0.55, 3], [0.08, -0.65, 2.6], [-0.05, -0.2, 2.2], [-0.32, 0.05, 2.4], [0.2, -0.3, 2], [-0.18, 0.38, 2]]) p += `<circle cx="${f(cx + dx * L)}" cy="${f(cy + dy * H)}" r="${r}" fill="${o.spotColor}"/>`;
    } else if (pat === "angel") {
      for (const x of [hx - L * 0.36, cx - L * 0.1, tx + L * 0.2]) p += `<rect x="${f(x)}" y="${cy - H - 2}" width="4.5" height="${H * 2 + 4}" rx="2" fill="#5d5f86" opacity=".85"/>`;
    } else if (pat === "koi") {
      p += `<ellipse cx="${f(cx - 4)}" cy="${f(cy - H * 0.5)}" rx="11" ry="7" fill="#f05a28"/><ellipse cx="${f(hx - L * 0.2)}" cy="${f(cy - H * 0.6)}" rx="6" ry="4.5" fill="#f05a28"/><ellipse cx="${f(tx + 8)}" cy="${f(cy + H * 0.2)}" rx="6" ry="4" fill="#f05a28"/><ellipse cx="${f(cx + 6)}" cy="${f(cy + H * 0.1)}" rx="4" ry="3" fill="#2b2b2b" opacity=".8"/>`;
    } else if (pat === "scales" || pat === "rainbow" || pat === "stars") {
      const cols = ["#ff7aa8", "#ffb057", "#ffe066", "#7be08a", "#6cc8ff", "#a98bff"];
      let i = 0;
      for (let y = cy - H + 3, row = 0; y <= cy + H; y += 7, row++) {
        for (let x = tx + 6 + (row % 2) * 4; x <= hx - L * 0.36; x += 8) {
          if (pat === "stars") { if ((i++ + row) % 3 === 0) p += star4(x, y, 3.2, "#ffe27a"); continue; }
          if (pat === "rainbow") p += `<path d="M${f(x - 4)} ${y} a4 4 0 0 0 8 0 Z" fill="${cols[(i++ + row) % cols.length]}" opacity=".9"/>`;
          p += `<path d="M${f(x - 4)} ${y} a4 4 0 0 0 8 0" stroke="${pat === "rainbow" ? "#fff" : shade(o.body, 0.45)}" stroke-width="1.3" fill="none" opacity=".75"/>`;
        }
      }
    }
    // gill line behind the eye
    if (!o.fry) p += `<path d="M${f(hx - L * 0.36)} ${f(cy - H * 0.55)} Q${f(hx - L * 0.29)} ${cy} ${f(hx - L * 0.36)} ${f(cy + H * 0.55)}" stroke="${line}" stroke-width="1.5" fill="none" opacity=".45"/>`;
    s += `<g clip-path="url(#${clip})">${p}</g>`;
    s += `<path d="${body}" fill="none" stroke="${line}" stroke-width="2.3" stroke-linejoin="round"/>`;
    if (o.fry) {
      s += `<circle cx="${f(cx - 2)}" cy="${f(cy + H * 0.55)}" r="5.5" fill="#ffb347" stroke="#e08a2a" stroke-width="1.5"/>`;
      s += `<path d="M${f(tx + 2)} ${cy} Q${f(cx - 4)} ${cy - 2} ${f(hx - L * 0.38)} ${cy - 1}" stroke="${line}" stroke-width="1.2" fill="none" opacity=".5" stroke-dasharray="2 3"/>`;
    }
    // side fin
    const px0 = hx - L * 0.42, py0 = cy + H * 0.25;
    s += `<path d="M${f(px0 + 3)} ${f(py0)} Q${f(px0 - 7)} ${f(py0 + 1)} ${f(px0 - 10)} ${f(py0 + 8)} Q${f(px0 - 2)} ${f(py0 + 9)} ${f(px0 + 4)} ${f(py0 + 4)} Z" fill="${fin}" stroke="${finLine}" stroke-width="1.7" stroke-linejoin="round"/>`;
    // face
    const er = o.fry ? 7.8 : Math.min(7, H * 0.42);
    const ex = hx - L * 0.2 - (o.fry ? 2 : 0), ey = cy - H * 0.22;
    s += `<circle cx="${f(ex)}" cy="${f(ey)}" r="${f(er)}" fill="#fff" stroke="${line}" stroke-width="1.5"/>`;
    s += `<circle cx="${f(ex + er * 0.18)}" cy="${f(ey + er * 0.08)}" r="${f(er * 0.62)}" fill="#2a2440"/>`;
    s += `<circle cx="${f(ex + er * 0.38)}" cy="${f(ey - er * 0.2)}" r="${f(er * 0.25)}" fill="#fff"/>`;
    s += `<circle cx="${f(ex - er * 0.05)}" cy="${f(ey + er * 0.35)}" r="${f(er * 0.12)}" fill="#fff"/>`;
    s += `<ellipse cx="${f(ex - 2)}" cy="${f(cy + H * 0.42)}" rx="3.8" ry="2.3" fill="#ff7fa0" opacity=".55"/>`;
    const mx = hx - 4, my = cy + H * 0.28;
    s += `<path d="M${f(mx - 3)} ${f(my)} q2.5 2.8 5 0" stroke="#2a2440" stroke-width="1.7" fill="none" stroke-linecap="round"/>`;
    if (o.whiskers) s += `<path d="M${f(hx - 2)} ${f(cy + H * 0.35)} q4 4 1 9 M${f(hx - 5)} ${f(cy + H * 0.45)} q2 5 -2 8" stroke="${line}" stroke-width="1.4" fill="none" stroke-linecap="round"/>`;
    if (o.crown) s += crown(ex - 4, cy - H - 1, 16);
    let out = `<g transform="translate(50 50) scale(${o.size}) translate(-50 -50)">${s}</g>`;
    if (o.bubbles) out += `<circle cx="88" cy="24" r="3.4" fill="none" stroke="#fff" stroke-width="1.6" opacity=".9"/><circle cx="82" cy="14" r="2.2" fill="none" stroke="#fff" stroke-width="1.4" opacity=".8"/>`;
    if (o.sparkles) out += star4(14, 16, 6, "#fff") + star4(86, 82, 5, "#fff") + star4(86, 18, 4, "#fff8c4") + star4(16, 84, 3.5, "#fff8c4");
    return out;
  }

  const FISH = [
    { name: "Tiny Fry", size: 0.66, len: 40, h: 11, root: 0.35, body: "#fdf1dc", fin: "#f6e0b8", tail: "small", fry: true, bubbles: true, bg: "#e6f8fb" },
    { name: "Guppy", size: 0.72, len: 44, h: 12, body: "#ffd36e", fin: "#ff9f5a", tail: "bigfan", top: "tri", bg: "#d3f1f7" },
    { name: "Neon Tetra", size: 0.76, len: 54, h: 13, body: "#62b8f0", belly: "#f4fbff", fin: "#cdeeff", pattern: "neon", tail: "fork", top: "tri", bottom: "small", bg: "#bde9f4" },
    { name: "Goldfish", size: 0.78, len: 48, h: 18, root: 0.3, body: "#ff9a3c", fin: "#ffc078", tail: "flowing", top: "round", bottom: "small", bubbles: true, bg: "#a6dfef" },
    { name: "Clownfish", size: 0.82, len: 54, h: 17, root: 0.38, body: "#ff8a2a", fin: "#ff9a40", finLine: "#2b2b2b", pattern: "clown", tail: "fan", top: "round", bottom: "round", bg: "#8fd4ea" },
    { name: "Blue Tang", size: 0.86, len: 58, h: 15, root: 0.42, body: "#4a86f2", fin: "#3466d0", tailColor: "#ffd23f", pattern: "tang", tail: "fork", top: "long", bottom: "long", bg: "#7ac6e6" },
    { name: "Pufferfish", size: 0.8, len: 50, h: 23, root: 0.3, body: "#ffe17a", belly: "#fff7d6", fin: "#f7c948", pattern: "spots", spotColor: "#d39b35", spikes: true, tail: "small", top: "small", bg: "#70b9e3" },
    { name: "Angelfish", size: 0.84, len: 46, h: 20, root: 0.3, body: "#f6f2ff", fin: "#ddd3ff", pattern: "angel", tail: "fork", top: "tall", bottom: "tall", bg: "#7da5e4" },
    { name: "Koi", size: 0.86, len: 62, h: 15, root: 0.32, body: "#ffffff", fin: "#ffe3d8", pattern: "koi", tail: "flowing", top: "long", bottom: "small", whiskers: true, bubbles: true, bg: "#8b93de" },
    { name: "Betta", size: 0.84, len: 50, h: 14, root: 0.4, body: "#b44bd6", fin: "#e862c8", pattern: "scales", tail: "betta", top: "flow", bottom: "flow", bg: "#a184d8" },
    { name: "Rainbow Fish", size: 0.88, len: 58, h: 17, root: 0.3, body: "#8fdcff", fin: "#c9b0ff", pattern: "rainbow", tail: "flowing", top: "tri", bottom: "small", sparkles: true,
      bg: "linear-gradient(135deg,#ffd1e8 0%,#ffe9a8 30%,#c8f5c8 55%,#b8e4ff 78%,#dcc8ff 100%)" },
    { name: "Golden Koi", size: 0.86, len: 62, h: 15, root: 0.32, body: "#ffd34d", fin: "#ffae2b", pattern: "scales", tail: "betta", top: "long", bottom: "small", whiskers: true, sparkles: true,
      bg: "linear-gradient(135deg,#ffe8a3,#ffc96b)" },
    { name: "Royal Fish", size: 0.84, len: 54, h: 16, root: 0.35, body: "#ff8fc8", fin: "#ffd34d", pattern: "scales", tail: "betta", top: "flow", bottom: "flow", crown: true, sparkles: true,
      bg: "linear-gradient(135deg,#ffc2e2,#c9b5ff)" },
    { name: "Starlight Fish", size: 0.84, len: 56, h: 16, root: 0.35, body: "#34479e", fin: "#9ec2ff", line: "#1c275e", pattern: "stars", tail: "betta", top: "flow", bottom: "flow", crown: true, sparkles: true,
      bg: "linear-gradient(135deg,#5a5fc4,#a77fe0)" },
  ];

  // ---------- cupcakes ----------
  function cupcakeSVG(o, seed) {
    const R = rng(seed * 7919 + 13);
    let s = "";
    const wl = shade(o.wrapper, -0.32);
    // wrapper
    s += `<path d="M23 62 L77 62 L70 92 L30 92 Z" fill="${o.wrapper}" stroke="${wl}" stroke-width="2.2" stroke-linejoin="round"/>`;
    for (let i = 1; i < 6; i++) {
      const x1 = 23 + (i * 54) / 6, x2 = 30 + (i * 40) / 6;
      if (o.wrapStyle === "stripes" && i % 2) {
        const xa = 23 + ((i + 1) * 54) / 6, xb = 30 + ((i + 1) * 40) / 6;
        s += `<path d="M${x1} 62.6 L${xa} 62.6 L${xb} 91.4 L${x2} 91.4 Z" fill="${o.stripe}" opacity=".9"/>`;
      }
      s += `<path d="M${x1} 63 L${x2} 91" stroke="${wl}" stroke-width="1.1" opacity=".45"/>`;
    }
    if (o.wrapStyle === "dots") for (const [x, y] of [[33, 68], [50, 87], [66, 68], [40, 86], [61, 86]]) s += `<circle cx="${x}" cy="${y}" r="1.8" fill="${o.stripe}"/>`;
    // face
    s += `<circle cx="42.5" cy="73" r="2.7" fill="#3a2a2a"/><circle cx="57.5" cy="73" r="2.7" fill="#3a2a2a"/>`;
    s += `<circle cx="43.4" cy="72" r=".9" fill="#fff"/><circle cx="58.4" cy="72" r=".9" fill="#fff"/>`;
    s += `<path d="M46.5 77 q3.5 3.4 7 0" stroke="#3a2a2a" stroke-width="1.8" fill="none" stroke-linecap="round"/>`;
    s += `<ellipse cx="37.5" cy="77.5" rx="3.4" ry="2" fill="#ff7fa0" opacity=".55"/><ellipse cx="62.5" cy="77.5" rx="3.4" ry="2" fill="#ff7fa0" opacity=".55"/>`;
    // cake top (only shows on the plain muffin: frosting covers it on the others)
    const cake = o.cake || "#e0a25a";
    const frostCols = o.frosts || (o.frost ? [o.frost, o.frost, o.frost] : []);
    const tiers = o.tiers || 0;
    let topY = 44;
    const T = [];
    if (!tiers) {
      s += `<path d="M21 63 Q20 44 50 42 Q80 44 79 63 Z" fill="${cake}" stroke="${shade(cake, -0.35)}" stroke-width="2.2" stroke-linejoin="round"/>`;
      for (const [x, y] of [[34, 52], [46, 48], [58, 51], [66, 56], [40, 58], [52, 56]]) s += `<circle cx="${x}" cy="${y}" r="1.6" fill="${shade(cake, 0.35)}"/>`;
      s += `<path d="M30 50 Q40 44 52 45" stroke="#fff" stroke-width="2.4" fill="none" opacity=".35" stroke-linecap="round"/>`;
    }
    // frosting: stacked swirls; the bottom one is as wide as the wrapper's rim and sits right on it,
    // with a scalloped edge that tucks just over the rim
    const TIER = [{ w: 29, b: 63.5, h: 14 }, { w: 22, b: 54.5, h: 12.5 }, { w: 15, b: 46.5, h: 10.5 }];
    for (let t = 0; t < tiers; t++) {
      const { w, b, h } = TIER[t];
      const col = frostCols[t], ln = shade(col, -0.25);
      const l = 50 - w, r = 50 + w, top = b - h;
      let d = `M${l} ${b} C${l - 3} ${b - h * 0.55} ${50 - w * 0.62} ${top} 50 ${top} C${50 + w * 0.62} ${top} ${r + 3} ${b - h * 0.55} ${r} ${b}`;
      const n = Math.max(3, Math.round(w / 5)), step = (2 * w) / n;
      for (let i = 0; i < n; i++) d += ` q${(-step / 2).toFixed(2)} ${t ? 2.6 : 2.2} ${(-step).toFixed(2)} 0`;
      s += `<path d="${d} Z" fill="${col}" stroke="${ln}" stroke-width="2" stroke-linejoin="round"/>`;
      s += `<path d="M${50 - w * 0.68} ${b - h * 0.42} Q${50 - w * 0.45} ${top + h * 0.18} ${50 - w * 0.1} ${top + h * 0.14}" stroke="#fff" stroke-width="2.2" fill="none" opacity=".6" stroke-linecap="round"/>`;
      T.push({ cy: b - h * 0.45, rx: w * 0.92, ry: h * 0.55 });
      topY = top;
    }
    if (tiers && o.drip) {
      const { w, b } = TIER[0];
      let d = `M${50 - w + 1} ${b - 3}`;
      for (const k of [-22, -14, -6, 3, 11, 19, 25]) {
        const len = 3 + R() * 5;
        d += ` L${50 + k - 2} ${b - 1} q2 ${len.toFixed(1)} 4 0`;
      }
      d += ` L${50 + w - 1} ${b - 3} C${50 + w * 0.5} ${b - 7} ${50 - w * 0.5} ${b - 7} ${50 - w + 1} ${b - 3} Z`;
      s += `<path d="${d}" fill="${o.drip}" stroke="${shade(o.drip, -0.25)}" stroke-width="1.3" stroke-linejoin="round"/>`;
    }
    if (tiers) {
      // swirl tip
      const col = frostCols[tiers - 1], ln = shade(col, -0.25);
      s += `<path d="M44 ${topY + 3} Q45 ${topY - 6} 51 ${topY - 11} Q55 ${topY - 4} 56 ${topY + 3} Z" fill="${col}" stroke="${ln}" stroke-width="2" stroke-linejoin="round"/>`;
      topY -= 10;
    }
    // sprinkles / chips / berries scattered on the frosting
    const scatter = (n, fn) => {
      for (let i = 0; i < n; i++) {
        const c = T[Math.floor(R() * T.length)];
        const a = R() * Math.PI * 2, d = Math.sqrt(R()) * 0.72;
        fn(50 + Math.cos(a) * c.rx * d, c.cy - 1 + Math.sin(a) * c.ry * d * 0.8, i);
      }
    };
    if (tiers && o.sprinkles) {
      const cols = o.sprinkleCols || ["#ff5f8f", "#ffd23f", "#5fc9ff", "#7be08a", "#b48bff", "#fff"];
      scatter(o.sprinkles, (x, y, i) => {
        s += `<rect x="${(x - 2.6).toFixed(1)}" y="${(y - 0.9).toFixed(1)}" width="5.2" height="1.8" rx=".9" fill="${cols[i % cols.length]}" transform="rotate(${Math.floor(R() * 180)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`;
      });
    }
    if (tiers && o.chips) scatter(o.chips, (x, y) => { s += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="1.8" ry="1.4" fill="#4a2e22"/>`; });
    if (tiers && o.berries) {
      for (const [x, y] of [[30, 58], [42, 59.5], [58, 59.5], [70, 58], [37, 49], [63, 49], [50, 40]]) {
        s += `<circle cx="${x}" cy="${y}" r="3.6" fill="#4a5fd1" stroke="#2c3a96" stroke-width="1.2"/><path d="M${x - 1} ${y - 2} l1 1 l1 -1" stroke="#9fb0ff" stroke-width=".9" fill="none"/>`;
      }
    }
    if (o.galaxy) for (const [x, y, r] of [[34, 54, 1.5], [46, 49, 1], [60, 55, 1.6], [66, 50, 1], [42, 40, 1.2], [56, 36, 1], [50, 52, 2.2]]) s += star4(x, y, r * 2.2, "#fff");
    // toppers
    const tp = o.topper;
    if (tp === "cherry") {
      s += `<path d="M50 ${topY + 1} Q52 ${topY - 10} 60 ${topY - 14}" stroke="#5b8a3a" stroke-width="2" fill="none" stroke-linecap="round"/>`;
      s += `<circle cx="50" cy="${topY + 2}" r="6.5" fill="#e8314f" stroke="#a5172f" stroke-width="1.8"/><circle cx="47.6" cy="${topY}" r="1.8" fill="#fff" opacity=".8"/>`;
    } else if (tp === "strawberry") {
      const y = topY + 1;
      s += `<path d="M42 ${y - 3} Q50 ${y - 6} 58 ${y - 3} Q58 ${y + 8} 50 ${y + 12} Q42 ${y + 8} 42 ${y - 3} Z" fill="#f2445f" stroke="#a91d36" stroke-width="1.8" stroke-linejoin="round"/>`;
      for (const [x, yy] of [[46, y + 1], [50, y + 5], [54, y + 1], [48, y - 1.5], [52, y - 1.5]]) s += `<ellipse cx="${x}" cy="${yy}" rx=".7" ry="1.1" fill="#ffe28a"/>`;
      s += `<path d="M43 ${y - 4} L47 ${y - 8} L50 ${y - 4} L53 ${y - 8} L57 ${y - 4} Z" fill="#59b85a" stroke="#357a37" stroke-width="1.3" stroke-linejoin="round"/>`;
    } else if (tp === "star") {
      s += star5(50, topY - 2, 9, "#ffd34d", "#d99a16");
    } else if (tp === "heart") {
      const y = topY - 2;
      s += `<path d="M50 ${y + 8} C40 ${y + 1} 42 ${y - 8} 50 ${y - 3} C58 ${y - 8} 60 ${y + 1} 50 ${y + 8} Z" fill="#ff5f8f" stroke="#c62f63" stroke-width="1.8" stroke-linejoin="round"/>`;
    } else if (tp === "leaf") {
      s += `<path d="M50 ${topY + 2} Q42 ${topY - 6} 38 ${topY - 2} Q44 ${topY + 4} 50 ${topY + 2} Z M50 ${topY + 2} Q58 ${topY - 6} 62 ${topY - 2} Q56 ${topY + 4} 50 ${topY + 2} Z" fill="#59c27a" stroke="#2f8a4d" stroke-width="1.4" stroke-linejoin="round"/>`;
      s += `<circle cx="50" cy="${topY + 1}" r="4" fill="#4a2e22"/>`;
    } else if (tp === "candle") {
      const y = topY + 2;
      s += `<rect x="46.5" y="${y - 17}" width="7" height="18" rx="1.5" fill="#bfe6ff" stroke="#5a8fc7" stroke-width="1.5"/>`;
      s += `<path d="M46.5 ${y - 12} l7 -3 M46.5 ${y - 6} l7 -3 M46.5 ${y} l7 -3" stroke="#ff6fa8" stroke-width="1.8"/>`;
      s += `<path d="M50 ${y - 30} Q55 ${y - 23} 50 ${y - 19} Q45 ${y - 23} 50 ${y - 30} Z" fill="#ffb02e" stroke="#ff7a1a" stroke-width="1.2"/><path d="M50 ${y - 25} Q52 ${y - 22} 50 ${y - 20.5} Q48 ${y - 22} 50 ${y - 25} Z" fill="#fff3a8"/>`;
    } else if (tp === "crown") {
      s += crown(50, topY + 2, 20);
    } else if (tp === "horn") {
      const y = topY + 3;
      s += `<path d="M45 ${y} L50 ${y - 22} L55 ${y} Z" fill="#ffe27a" stroke="#d6a321" stroke-width="1.6" stroke-linejoin="round"/>`;
      s += `<path d="M46.4 ${y - 5} l7.6 -2.4 M47.6 ${y - 10} l5.6 -1.8 M48.8 ${y - 15} l3.4 -1.1" stroke="#d6a321" stroke-width="1.4" stroke-linecap="round"/>`;
      s += `<path d="M40 ${y + 1} q-3 -7 1 -10 q3 4 4 9 Z M60 ${y + 1} q3 -7 -1 -10 q-3 4 -4 9 Z" fill="#fff" stroke="#e4a9c8" stroke-width="1.4" stroke-linejoin="round"/>`;
    } else if (tp === "moon") {
      s += `<path d="M52 ${topY - 10} A9 9 0 1 0 58 ${topY + 4} A7 7 0 1 1 52 ${topY - 10} Z" fill="#ffe27a" stroke="#d6a321" stroke-width="1.6"/>`;
    }
    if (o.sparkles) s += star4(15, 22, 6, "#fff") + star4(86, 30, 5, "#fff8c4") + star4(84, 84, 4.5, "#fff") + star4(14, 78, 3.5, "#fff8c4");
    const sc = o.size || 1;
    return `<g transform="translate(50 ${tiers ? 56 : 62}) scale(${sc}) translate(-50 ${tiers ? -60 : -66})">${s}</g>`;
  }

  const CAKES = [
    { name: "Plain Muffin", size: 0.98, wrapper: "#f3d6a7", cake: "#d9934c", bg: "#fff6ea" },
    { name: "Vanilla Swirl", size: 0.96, wrapper: "#bfe4f7", tiers: 1, frost: "#fff6e1", bg: "#fff0de" },
    { name: "Strawberry Swirl", size: 0.95, wrapper: "#ffe08a", tiers: 2, frost: "#ffbdd0", bg: "#ffe9ec" },
    { name: "Sprinkle Swirl", size: 0.95, wrapper: "#c4ecd0", wrapStyle: "dots", stripe: "#fff", tiers: 2, frost: "#e3d1ff", sprinkles: 16, bg: "#ffe0e8" },
    { name: "Cherry Top", size: 0.92, wrapper: "#ffb6c9", wrapStyle: "stripes", stripe: "#fff", tiers: 3, frost: "#fff7ea", topper: "cherry", bg: "#ffd8e2" },
    { name: "Chocolate Drip", size: 0.94, wrapper: "#ffcfa8", tiers: 2, frost: "#8a5537", cake: "#7a4a2e", drip: "#f9ecdf", topper: "strawberry", bg: "#fbcfd9" },
    { name: "Mint Choc Chip", size: 0.92, wrapper: "#8fd6c4", wrapStyle: "stripes", stripe: "#d6f5ec", tiers: 3, frost: "#c7f2dd", chips: 14, topper: "leaf", bg: "#e6d8f7" },
    { name: "Lemon Star", size: 0.88, wrapper: "#b6dcff", wrapStyle: "dots", stripe: "#fff", tiers: 3, frost: "#fff0a6", sprinkles: 10, sprinkleCols: ["#fff", "#ffb02e", "#ff8fb4"], topper: "star", bg: "#dcd6f9" },
    { name: "Blueberry Dream", size: 0.92, wrapper: "#ffe6f2", wrapStyle: "stripes", stripe: "#d9c9ff", tiers: 3, frost: "#d8ccff", berries: true, bg: "#cfe2fb" },
    { name: "Rainbow Swirl", size: 0.9, wrapper: "#fff3b0", wrapStyle: "stripes", stripe: "#ffc6dc", tiers: 3, frosts: ["#ffb3c8", "#ffe28a", "#b8e7ff"], sprinkles: 14, topper: "heart", bg: "#c9f0e2" },
    { name: "Birthday Cupcake", size: 0.8, wrapper: "#ffd34d", wrapStyle: "stripes", stripe: "#ffe9a0", tiers: 3, frosts: ["#ff9ec0", "#ffb6cf", "#ffcfe0"], sprinkles: 18, topper: "candle", sparkles: true,
      bg: "linear-gradient(135deg,#ffd1e8 0%,#ffe9a8 30%,#c8f5c8 55%,#b8e4ff 78%,#dcc8ff 100%)" },
    { name: "Royal Cupcake", size: 0.86, wrapper: "#c9a7ff", wrapStyle: "dots", stripe: "#ffd34d", tiers: 3, frosts: ["#fff4fb", "#ffe3f1", "#ffd1e8"], sprinkles: 8, sprinkleCols: ["#ffd34d", "#fff"], topper: "crown", sparkles: true,
      bg: "linear-gradient(135deg,#ffe8a3,#ffc96b)" },
    { name: "Galaxy Cupcake", size: 0.9, wrapper: "#2f2a5c", wrapStyle: "dots", stripe: "#ffe27a", tiers: 3, frosts: ["#4b3a9c", "#6a4fc4", "#8f6fe0"], cake: "#4a2e22", galaxy: true, topper: "moon", sparkles: true,
      bg: "linear-gradient(135deg,#ffc2e2,#c9b5ff)" },
    { name: "Unicorn Cupcake", size: 0.84, wrapper: "#ffffff", wrapStyle: "stripes", stripe: "#ffd9ec", tiers: 3, frosts: ["#ffc9e3", "#d9ccff", "#c4ecff"], sprinkles: 10, sprinkleCols: ["#ffd34d", "#fff", "#ff8fb4"], topper: "horn", sparkles: true,
      bg: "linear-gradient(135deg,#c9efff,#ffd6ec)" },
  ];

  // ---------- build themes ----------
  function build(defs, draw) {
    return defs.map((d, i) => ({ name: d.name, bg: d.bg, art: svgURL(draw(d, i + 1)) }));
  }

  const THEMES = {
    fish: {
      id: "fish", label: "Fishies", collection: "Your fish tank", newWord: "New fish",
      tiles: build(FISH, fishSVG),
    },
    cupcake: {
      id: "cupcake", label: "Cupcakes", collection: "Your bakery", newWord: "New cupcake",
      tiles: build(CAKES, cupcakeSVG),
    },
    /* A photo theme would look like this (put the pictures in images/photos/):
    photo: {
      id: "photo", label: "Photos", collection: "Your album", newWord: "New photo", fit: "cover",
      tiles: [
        { name: "Photo 1", bg: "#fff", art: "images/photos/1.jpg" },
        { name: "Photo 2", bg: "#fff", art: "images/photos/2.jpg" },
        // ...one per level, up to 2048 (11 photos) or more
      ],
    },
    */
  };

  // tile for a level (1 = "2"); levels past the list reuse the last tile with a hue twist
  function tileFor(theme, level) {
    const list = theme.tiles;
    if (level <= list.length) return { ...list[level - 1], hue: 0 };
    const extra = level - list.length;
    return { ...list[list.length - 1], name: list[list.length - 1].name + " " + "★".repeat(Math.min(extra, 3)), hue: extra * 50 };
  }

  window.FF_THEMES = THEMES;
  window.FF_tileFor = tileFor;
})();
