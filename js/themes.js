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
  function fishSVG(o, uid) {
    const cx = 56, cy = 50;
    const rx = o.shape === "round" ? 27 : o.shape === "tall" ? 25 : 30;
    const ry = o.shape === "round" ? 25 : o.shape === "tall" ? 25 : 20;
    const line = o.line || shade(o.body, -0.38);
    const fin = o.fin, finLine = shade(fin, -0.35);
    const tailC = o.tailColor || fin, tailLine = shade(tailC, -0.35);
    const left = cx - rx + 3;
    let s = "";
    const sw = 'stroke-width="2.2" stroke-linejoin="round"';

    // tail
    const tails = {
      fan: `M${left} ${cy} L${left - 20} ${cy - 17} Q${left - 27} ${cy} ${left - 20} ${cy + 17} Z`,
      fork: `M${left} ${cy} L${left - 21} ${cy - 19} L${left - 13} ${cy} L${left - 21} ${cy + 19} Z`,
      small: `M${left} ${cy} L${left - 13} ${cy - 10} Q${left - 16} ${cy} ${left - 13} ${cy + 10} Z`,
      flowing: `M${left + 2} ${cy} C${left - 12} ${cy - 20} ${left - 28} ${cy - 26} ${left - 26} ${cy - 10} C${left - 24} ${cy - 3} ${left - 20} ${cy} ${left - 25} ${cy + 9} C${left - 28} ${cy + 26} ${left - 12} ${cy + 20} ${left + 2} ${cy} Z`,
      betta: `M${left + 3} ${cy} C${left - 12} ${cy - 30} ${left - 34} ${cy - 36} ${left - 32} ${cy - 12} C${left - 31} ${cy - 4} ${left - 26} ${cy} ${left - 32} ${cy + 12} C${left - 34} ${cy + 36} ${left - 12} ${cy + 30} ${left + 3} ${cy} Z`,
    };
    s += `<path d="${tails[o.tail]}" fill="${tailC}" stroke="${tailLine}" ${sw}/>`;
    if (o.tail === "betta" || o.tail === "flowing") {
      for (const k of [-14, -5, 5, 14]) s += `<path d="M${left} ${cy} Q${left - 14} ${cy + k} ${left - 22} ${cy + k * 1.5}" stroke="${tailLine}" stroke-width="1.1" fill="none" opacity=".45"/>`;
    }
    // fins on top/bottom
    const top = cy - ry;
    if (o.shape === "tall" || o.longFins) {
      s += `<path d="M${cx - 12} ${top + 5} C${cx - 10} ${top - 24} ${cx + 2} ${top - 30} ${cx + 14} ${top + 4} Z" fill="${fin}" stroke="${finLine}" ${sw}/>`;
      s += `<path d="M${cx - 12} ${cy + ry - 5} C${cx - 10} ${cy + ry + 24} ${cx + 2} ${cy + ry + 30} ${cx + 12} ${cy + ry - 4} Z" fill="${fin}" stroke="${finLine}" ${sw}/>`;
    } else if (!o.fry) {
      s += `<path d="M${cx - 12} ${top + 4} Q${cx - 2} ${top - 14} ${cx + 12} ${top + 3} Z" fill="${fin}" stroke="${finLine}" ${sw}/>`;
      s += `<path d="M${cx - 6} ${cy + ry - 3} Q${cx} ${cy + ry + 8} ${cx + 8} ${cy + ry - 3} Z" fill="${fin}" stroke="${finLine}" ${sw}/>`;
    }
    // puffer spikes
    if (o.spikes) {
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2 + 0.2;
        if (Math.cos(a) < -0.75) continue; // leave room for the tail
        const bx = cx + Math.cos(a) * rx, by = cy + Math.sin(a) * ry;
        const tx = cx + Math.cos(a) * (rx + 6), ty = cy + Math.sin(a) * (ry + 6);
        const px = -Math.sin(a) * 2.6, py = Math.cos(a) * 2.6;
        s += `<path d="M${(bx + px).toFixed(1)} ${(by + py).toFixed(1)} L${tx.toFixed(1)} ${ty.toFixed(1)} L${(bx - px).toFixed(1)} ${(by - py).toFixed(1)} Z" fill="${shade(o.body, -0.15)}" stroke="${line}" stroke-width="1.2" stroke-linejoin="round"/>`;
      }
    }
    // body + pattern clipped inside it
    const clip = "b" + uid;
    s += `<defs><clipPath id="${clip}"><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/></clipPath></defs>`;
    s += `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${o.body}" ${o.fry ? 'opacity=".92"' : ""}/>`;
    let p = "";
    if (o.belly) p += `<ellipse cx="${cx + 2}" cy="${cy + ry * 0.62}" rx="${rx * 0.85}" ry="${ry * 0.55}" fill="${o.belly}"/>`;
    else p += `<ellipse cx="${cx + 2}" cy="${cy + ry * 0.7}" rx="${rx * 0.8}" ry="${ry * 0.5}" fill="#fff" opacity=".28"/>`;
    const pat = o.pattern;
    if (pat === "neon") {
      p += `<rect x="${cx - rx}" y="${cy + 1}" width="${rx * 1.45}" height="7" fill="#ff4f6d"/>`;
      p += `<rect x="${cx - rx}" y="${cy - 5}" width="${rx * 2}" height="5" fill="#3df2ff"/>`;
    } else if (pat === "clown") {
      for (const [x, w] of [[cx - 15, 8], [cx + 8, 7]]) p += `<rect x="${x}" y="${cy - ry}" width="${w}" height="${ry * 2}" rx="3" fill="#fff" stroke="#2b2b2b" stroke-width="1.6"/>`;
    } else if (pat === "tang") {
      p += `<path d="M${cx - 24} ${cy - 2} Q${cx - 2} ${cy - 20} ${cx + 22} ${cy - 6} Q${cx + 4} ${cy - 2} ${cx - 6} ${cy + 8} Q${cx - 16} ${cy + 4} ${cx - 24} ${cy - 2} Z" fill="#1b2f6b"/>`;
    } else if (pat === "spots") {
      for (const [x, y, r] of [[cx - 12, cy - 12, 3], [cx + 2, cy - 16, 2.6], [cx - 4, cy - 4, 2.2], [cx - 18, cy + 2, 2.4], [cx + 8, cy - 6, 2], [cx - 10, cy + 10, 2]]) p += `<circle cx="${x}" cy="${y}" r="${r}" fill="${o.spotColor}"/>`;
    } else if (pat === "angel") {
      for (const x of [cx - 14, cx - 2, cx + 10]) p += `<rect x="${x}" y="${cy - ry}" width="4.5" height="${ry * 2}" rx="2" fill="#5d5f86" opacity=".85"/>`;
    } else if (pat === "koi") {
      p += `<ellipse cx="${cx - 8}" cy="${cy - 9}" rx="11" ry="8" fill="#f05a28"/><ellipse cx="${cx + 12}" cy="${cy - 12}" rx="7" ry="5" fill="#f05a28"/><ellipse cx="${cx - 20}" cy="${cy + 5}" rx="6" ry="4" fill="#f05a28"/><ellipse cx="${cx + 2}" cy="${cy + 2}" rx="4" ry="3" fill="#2b2b2b" opacity=".8"/>`;
    } else if (pat === "scales" || pat === "rainbow") {
      const cols = ["#ff7aa8", "#ffb057", "#ffe066", "#7be08a", "#6cc8ff", "#a98bff"];
      let i = 0;
      for (let y = cy - 16, row = 0; y <= cy + 16; y += 7, row++) {
        for (let x = cx - 26 + (row % 2) * 4; x <= cx + 8; x += 8) {
          if (pat === "rainbow") p += `<path d="M${x - 4} ${y} a4 4 0 0 0 8 0 Z" fill="${cols[(i++ + row) % cols.length]}" opacity=".9"/>`;
          p += `<path d="M${x - 4} ${y} a4 4 0 0 0 8 0" stroke="${pat === "rainbow" ? "#fff" : shade(o.body, 0.45)}" stroke-width="1.3" fill="none" opacity=".75"/>`;
        }
      }
    }
    s += `<g clip-path="url(#${clip})">${p}</g>`;
    s += `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="${line}" stroke-width="2.4"/>`;
    if (o.fry) {
      s += `<circle cx="${cx - 2}" cy="${cy + 9}" r="7" fill="#ffb347" stroke="#e08a2a" stroke-width="1.6"/>`;
      s += `<path d="M${cx - 22} ${cy} Q${cx - 6} ${cy - 3} ${cx + 8} ${cy - 1}" stroke="${line}" stroke-width="1.2" fill="none" opacity=".5" stroke-dasharray="2 3"/>`;
    }
    // side fin
    s += `<path d="M${cx + 2} ${cy + 4} Q${cx - 8} ${cy + 6} ${cx - 10} ${cy + 14} Q${cx - 2} ${cy + 14} ${cx + 4} ${cy + 8} Z" fill="${fin}" stroke="${finLine}" stroke-width="1.8" stroke-linejoin="round"/>`;
    // face
    const ex = cx + rx * 0.5, ey = cy - ry * 0.22, er = o.fry ? 10 : 7.2;
    s += `<circle cx="${ex}" cy="${ey}" r="${er}" fill="#fff" stroke="${line}" stroke-width="1.6"/>`;
    s += `<circle cx="${ex + er * 0.18}" cy="${ey + er * 0.08}" r="${er * 0.62}" fill="#2a2440"/>`;
    s += `<circle cx="${ex + er * 0.38}" cy="${ey - er * 0.2}" r="${er * 0.25}" fill="#fff"/>`;
    s += `<circle cx="${ex - er * 0.05}" cy="${ey + er * 0.35}" r="${er * 0.12}" fill="#fff"/>`;
    s += `<ellipse cx="${ex - 1}" cy="${cy + ry * 0.42}" rx="4.2" ry="2.6" fill="#ff7fa0" opacity=".55"/>`;
    const mx = cx + rx - 5, my = cy + ry * 0.2;
    s += `<path d="M${mx - 3} ${my} q2.5 3 5 0" stroke="#2a2440" stroke-width="1.8" fill="none" stroke-linecap="round"/>`;
    if (o.crown) s += crown(cx + 2, top - 4, 18);
    // scale the whole fish by its size, centred on the tile
    let out = `<g transform="translate(51 50) scale(${o.size}) translate(-51 -50)">${s}</g>`;
    if (o.bubbles) out += `<circle cx="88" cy="24" r="3.4" fill="none" stroke="#fff" stroke-width="1.6" opacity=".9"/><circle cx="82" cy="14" r="2.2" fill="none" stroke="#fff" stroke-width="1.4" opacity=".8"/>`;
    if (o.sparkles) out += star4(16, 18, 6, "#fff") + star4(86, 80, 5, "#fff") + star4(84, 22, 4, "#fff8c4") + star4(18, 82, 3.5, "#fff8c4");
    return out;
  }

  const FISH = [
    { name: "Tiny Fry", size: 0.6, body: "#fdf1dc", fin: "#f6e0b8", tail: "small", fry: true, bubbles: true, bg: "#e6f8fb" },
    { name: "Guppy", size: 0.66, body: "#ffd36e", fin: "#ff9f5a", tail: "fan", bg: "#d3f1f7" },
    { name: "Neon Tetra", size: 0.72, body: "#62b8f0", belly: "#f4fbff", fin: "#cdeeff", pattern: "neon", tail: "fork", bg: "#bde9f4" },
    { name: "Goldfish", size: 0.78, body: "#ff9a3c", fin: "#ffc078", tail: "flowing", bubbles: true, bg: "#a6dfef" },
    { name: "Clownfish", size: 0.82, body: "#ff8a2a", fin: "#ff9a40", pattern: "clown", tail: "fan", bg: "#8fd4ea" },
    { name: "Blue Tang", size: 0.86, body: "#4a86f2", fin: "#3466d0", tailColor: "#ffd23f", pattern: "tang", tail: "fork", bg: "#7ac6e6" },
    { name: "Pufferfish", size: 0.82, body: "#ffe17a", belly: "#fff7d6", fin: "#f7c948", pattern: "spots", spotColor: "#d39b35", shape: "round", spikes: true, tail: "small", bg: "#70b9e3" },
    { name: "Angelfish", size: 0.84, body: "#f6f2ff", fin: "#ddd3ff", pattern: "angel", shape: "tall", tail: "fork", bg: "#7da5e4" },
    { name: "Koi", size: 0.94, body: "#ffffff", fin: "#ffe3d8", pattern: "koi", tail: "flowing", bubbles: true, bg: "#8b93de" },
    { name: "Betta", size: 0.88, body: "#b44bd6", fin: "#e862c8", pattern: "scales", tail: "betta", longFins: true, bg: "#a184d8" },
    { name: "Rainbow Fish", size: 0.94, body: "#8fdcff", fin: "#c9b0ff", pattern: "rainbow", tail: "flowing", sparkles: true,
      bg: "linear-gradient(135deg,#ffd1e8 0%,#ffe9a8 30%,#c8f5c8 55%,#b8e4ff 78%,#dcc8ff 100%)" },
    { name: "Golden Koi", size: 0.88, body: "#ffd34d", fin: "#ffae2b", pattern: "scales", tail: "betta", longFins: true, sparkles: true,
      bg: "linear-gradient(135deg,#ffe8a3,#ffc96b)" },
    { name: "Royal Fish", size: 0.9, body: "#ff8fc8", fin: "#ffd34d", pattern: "scales", tail: "betta", crown: true, sparkles: true,
      bg: "linear-gradient(135deg,#ffc2e2,#c9b5ff)" },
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
    // cake top
    const cake = o.cake || "#e0a25a";
    s += `<path d="M21 63 Q20 44 50 42 Q80 44 79 63 Z" fill="${cake}" stroke="${shade(cake, -0.35)}" stroke-width="2.2" stroke-linejoin="round"/>`;
    let topY = 44;
    const frostCols = o.frosts || (o.frost ? [o.frost, o.frost, o.frost] : []);
    const tiers = o.tiers || 0;
    const T = [];
    if (!tiers) {
      for (const [x, y] of [[34, 52], [46, 48], [58, 51], [66, 56], [40, 58], [52, 56]]) s += `<circle cx="${x}" cy="${y}" r="1.6" fill="${shade(cake, 0.35)}"/>`;
      s += `<path d="M30 50 Q40 44 52 45" stroke="#fff" stroke-width="2.4" fill="none" opacity=".35" stroke-linecap="round"/>`;
    }
    for (let t = 0; t < tiers; t++) {
      const cy = 57 - t * 10.5, rx = 30 - t * 7.5, ry = 9.5 - t * 0.9;
      const col = frostCols[t], ln = shade(col, -0.25);
      // wavy blob tier
      s += `<path d="M${50 - rx} ${cy + 1} C${50 - rx - 2} ${cy - ry} ${50 - rx * 0.4} ${cy - ry - 3} 50 ${cy - ry} C${50 + rx * 0.4} ${cy - ry - 3} ${50 + rx + 2} ${cy - ry} ${50 + rx} ${cy + 1} C${50 + rx * 0.6} ${cy + ry + 1} ${50 - rx * 0.6} ${cy + ry + 1} ${50 - rx} ${cy + 1} Z" fill="${col}" stroke="${ln}" stroke-width="2" stroke-linejoin="round"/>`;
      s += `<path d="M${50 - rx * 0.7} ${cy - 1} Q${50 - rx * 0.35} ${cy - ry * 0.75} ${50 - rx * 0.05} ${cy - ry * 0.7}" stroke="#fff" stroke-width="2.2" fill="none" opacity=".6" stroke-linecap="round"/>`;
      T.push({ cy, rx, ry });
      topY = cy - ry;
    }
    if (tiers && o.drip) {
      const c = T[0];
      let d = `M${50 - c.rx + 1} ${c.cy}`;
      const xs = [-22, -14, -6, 3, 11, 19, 25];
      for (const k of xs) {
        const len = 4 + R() * 6;
        d += ` L${50 + k - 2} ${c.cy + 2} q2 ${len} 4 0`;
      }
      d += ` L${50 + c.rx - 1} ${c.cy} Z`;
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
      for (const [x, y] of [[32, 55], [44, 58], [58, 57], [69, 54], [38, 46], [62, 46], [50, 37]]) {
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
