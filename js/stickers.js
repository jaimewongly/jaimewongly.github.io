/* Double Bubble - sticker art.
 * Every tile picture is a hand-drawn SVG in a flat "sticker" style: soft outlines, flat colours,
 * a thick white border and a little shadow. Each drawing is auto-fitted so it fills its tile.
 * FF_STICKERS.fish[i]() / FF_STICKERS.cupcake[i]() draw the picture for level i + 1 and return it as an image URL.
 */
(function () {
  "use strict";
  function shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    const t = amt < 0 ? 0 : 255, p = Math.abs(amt);
    r = Math.round((t - r) * p + r); g = Math.round((t - g) * p + g); b = Math.round((t - b) * p + b);
    return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }
  function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  const f1 = (n) => (+n).toFixed(1);
  let uid = 0;
  const clip = (defs, d) => { const id = "k" + (++uid); defs.push(`<clipPath id="${id}"><path d="${d}"/></clipPath>`); return `url(#${id})`; };

  // ---------- auto-fit: measure the drawing and scale it to fill the tile ----------
  let meter;
  function fit(inner, defs, fill) {
    if (!meter) {
      meter = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      meter.setAttribute("viewBox", "0 0 100 100");
      meter.style.cssText = "position:absolute;left:-9999px;top:0;width:100px;height:100px;visibility:hidden";
      document.body.appendChild(meter);
    }
    meter.innerHTML = `<defs>${defs.join("")}</defs><g>${inner}</g>`;
    for (const el of meter.querySelectorAll(".nb")) el.remove();
    const b = meter.querySelector("g").getBBox();
    const room = 81 * fill; // leaves space for the white border and shadow
    const k = Math.min(room / b.width, room / b.height);
    const cx = b.x + b.width / 2, cy = b.y + b.height / 2;
    return `<g transform="translate(50 49.5) scale(${k.toFixed(3)}) translate(${f1(-cx)} ${f1(-cy)})">${inner}</g>`;
  }
  function sticker(inner, defs, fill, extra = "") {
    const fid = "s" + (++uid);
    const filt = `<filter id="${fid}" x="-25%" y="-25%" width="150%" height="150%"><feMorphology in="SourceAlpha" operator="dilate" radius="3.2" result="d"/>` +
      `<feGaussianBlur in="d" stdDeviation="1.3" result="b"/><feOffset in="b" dy="1.7" result="o"/><feFlood flood-color="#3a2a4a" flood-opacity=".22"/><feComposite in2="o" operator="in" result="sh"/>` +
      `<feFlood flood-color="#fff"/><feComposite in2="d" operator="in" result="w"/><feMerge><feMergeNode in="sh"/><feMergeNode in="w"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
    const body = fit(inner, defs, fill);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs>${defs.join("")}${filt}</defs><g filter="url(#${fid})">${body}</g>${extra}</svg>`;
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  // ---------- shared bits ----------
  function eye(x, y, r, line) {
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="${line}" stroke-width="1.3"/>` +
      `<circle cx="${f1(x + r * 0.14)}" cy="${f1(y + r * 0.08)}" r="${f1(r * 0.72)}" fill="#2a2346"/>` +
      `<circle cx="${f1(x + r * 0.36)}" cy="${f1(y - r * 0.26)}" r="${f1(r * 0.3)}" fill="#fff"/>` +
      `<circle cx="${f1(x - r * 0.12)}" cy="${f1(y + r * 0.38)}" r="${f1(r * 0.14)}" fill="#fff" opacity=".9"/>`;
  }
  const blush = (x, y, rx = 3.6) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${f1(rx * 0.6)}" fill="#ff7f9e" opacity=".5"/>`;
  const smile = (x, y, col = "#3a2630", w = 4.4) => `<path d="M${x} ${y} q${f1(-w / 2)} ${f1(w / 2)} ${-w} ${f1(w * 0.23)}" stroke="${col}" stroke-width="1.5" fill="none" stroke-linecap="round"/>`;
  function bubble(x, y, r) {
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" fill-opacity=".18" stroke="#fff" stroke-width="${f1(Math.max(1, r * 0.35))}" stroke-opacity=".9"/>` +
      `<path d="M${f1(x - r * 0.45)} ${f1(y - r * 0.15)} a${f1(r * 0.5)} ${f1(r * 0.5)} 0 0 1 ${f1(r * 0.45)} -${f1(r * 0.4)}" stroke="#fff" stroke-width="${f1(Math.max(0.8, r * 0.25))}" fill="none" stroke-linecap="round"/>`;
  }
  function sparkle(x, y, r, col = "#fff") {
    const k = r * 0.22;
    return `<path d="M${x} ${y - r} Q${x + k} ${y - k} ${x + r} ${y} Q${x + k} ${y + k} ${x} ${y + r} Q${x - k} ${y + k} ${x - r} ${y} Q${x - k} ${y - k} ${x} ${y - r} Z" fill="${col}"/>`;
  }
  const sparkles = () => sparkle(12, 14, 5.5) + sparkle(89, 84, 4.5) + sparkle(88, 14, 3.8, "#fff6c4") + sparkle(11, 86, 3.2, "#fff6c4");
  const bubbles = () => bubble(90, 22, 3) + bubble(85, 12, 1.9);
  function rays(pts, col) { return pts.map(([a, b, c, d]) => `<path d="M${a} ${b} Q${f1((a + c) / 2 + 1)} ${f1((b + d) / 2)} ${c} ${d}" stroke="${col}" stroke-width=".9" fill="none" opacity=".45" stroke-linecap="round"/>`).join(""); }
  const part = (d, fill, line, w = 1.6, extra = "") => `<path d="${d}" fill="${fill}" stroke="${line}" stroke-width="${w}" stroke-linejoin="round"${extra}/>`;
  function crown(x, y, w) {
    const h = w * 0.62, l = x - w / 2, r = x + w / 2;
    return `<path d="M${l} ${y} L${f1(l - 1)} ${f1(y - h)} L${f1(l + w * 0.27)} ${f1(y - h * 0.5)} L${x} ${f1(y - h * 1.15)} L${f1(r - w * 0.27)} ${f1(y - h * 0.5)} L${f1(r + 1)} ${f1(y - h)} L${r} ${y} Z" fill="#ffd34d" stroke="#c98a10" stroke-width="1.5" stroke-linejoin="round"/>` +
      `<circle cx="${x}" cy="${f1(y - h * 0.42)}" r="${f1(w * 0.09)}" fill="#ff6fa8"/>` +
      `<circle cx="${f1(l - 1)}" cy="${f1(y - h)}" r="${f1(w * 0.07)}" fill="#fff6c7"/><circle cx="${f1(r + 1)}" cy="${f1(y - h)}" r="${f1(w * 0.07)}" fill="#fff6c7"/><circle cx="${x}" cy="${f1(y - h * 1.15)}" r="${f1(w * 0.08)}" fill="#fff6c7"/>`;
  }
  function star5(x, y, r, fill, line) {
    let d = "";
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.5 : r;
      d += (i ? "L" : "M") + f1(x + rr * Math.cos(a)) + " " + f1(y + rr * Math.sin(a));
    }
    return `<path d="${d}Z" fill="${fill}" stroke="${line}" stroke-width="1.5" stroke-linejoin="round"/>`;
  }
  // body + clipped pattern + outline
  function body(defs, d, col, line, pattern = "") {
    const cp = clip(defs, d);
    return `<path d="${d}" fill="${col}"/><g class="nb" clip-path="${cp}">${pattern}</g><path d="${d}" fill="none" stroke="${line}" stroke-width="1.8" stroke-linejoin="round"/>`;
  }
  function scales(x0, x1, y0, y1, col, step = 7, r = 3.5) {
    let p = "";
    for (let row = 0, y = y0; y <= y1; y += step * 0.86, row++) for (let x = x0 + (row % 2) * (step / 2); x <= x1; x += step) p += `<path d="M${f1(x - r)} ${f1(y)} a${r} ${r} 0 0 0 ${r * 2} 0" stroke="${col}" stroke-width="1.2" fill="none" opacity=".8"/>`;
    return p;
  }

  // ---------- fishies ----------
  function fry() {
    const defs = [], line = "#d9996a";
    let s = part("M44 45 C34 40 22 37 13 41 C9 44 9 56 13 59 C22 63 34 60 44 55 Z", "#ffdcb8", line, 1.2);
    s += rays([[40, 47, 14, 43], [40, 50, 11, 50], [40, 53, 14, 57], [40, 48.5, 12, 46.5], [40, 51.5, 12, 53.5]], line);
    s += part("M84 49 C84 38 74 33 63 34 C52 35 42 42 30 47 C27 48 27 52 30 53 C42 58 52 64 63 65 C74 66 84 61 84 49 Z", "#ffe6cc", line, 1.7);
    s += `<path d="M33 50 Q48 49 62 47.5" stroke="${line}" stroke-width="1.3" stroke-dasharray="1.6 2.4" fill="none" stroke-linecap="round" opacity=".7"/>`;
    s += `<ellipse cx="57" cy="57.5" rx="9" ry="6" fill="#ffb347" stroke="#e08a2c" stroke-width="1.2"/><ellipse cx="54" cy="55.5" rx="3" ry="1.6" fill="#fff" opacity=".7"/>`;
    s += part("M65 56 C61 58.5 59 62 60.5 64.5 C63.5 63 65.5 60 66.5 57 Z", "#ffd3a6", line, 1);
    s += eye(71.5, 45.5, 9, line) + blush(76, 56.5, 3.4) + smile(82.6, 52.6, "#4a2f3a");
    return sticker(s, defs, 0.86, bubbles());
  }
  function guppy() {
    const defs = [], line = "#c98a1e", fl = "#c8562a";
    let s = part("M40 50 C34 40 22 30 12 32 C6 36 5 46 6 50 C5 54 6 64 12 68 C22 70 34 60 40 50 Z", "#ff8a4c", fl, 1.4);
    s += part("M38 50 C33 43 25 37 17 37 C13 42 13 58 17 63 C25 63 33 57 38 50 Z", "#ffb36b", "none", 0);
    for (const [x, y, r] of [[14, 42, 2.2], [20, 55, 2.6], [11, 52, 1.8], [24, 45, 1.8], [16, 61, 1.6]]) s += `<circle cx="${x}" cy="${y}" r="${r}" fill="#5fa8ff"/>`;
    s += rays([[38, 49, 10, 36], [38, 50, 7, 50], [38, 51, 10, 64]], fl);
    s += part("M54 41 C52 34 56 30 62 31 C63 34 62 38 61 41 Z", "#ff9f5a", fl, 1.3);
    s += body(defs, "M78 50 C78 43 71 40 63 40 C53 40 45 44 38 48 C37 49 37 51 38 52 C45 56 53 60 63 60 C71 60 78 57 78 50 Z", "#ffd36e", line,
      `<ellipse cx="60" cy="58" rx="16" ry="4.5" fill="#fff3c8"/><path d="M42 48 Q55 43 70 44" stroke="#ffe9a8" stroke-width="2" fill="none"/>`);
    s += part("M63 53 C59 55 57 58 58.5 60.5 C61.5 59.5 63.5 57 64.5 54 Z", "#ff9f5a", fl, 1);
    s += eye(69, 47, 5.8, line) + blush(72, 54.5, 2.8) + smile(77.5, 52);
    return sticker(s, defs, 0.88, bubbles());
  }
  function tetra() {
    const defs = [], line = "#5a7fa8", fin = "#e6f4ff";
    let s = part("M32 50 C26 44 20 38 14 36 C16 42 18 46 21 50 C18 54 16 58 14 64 C20 62 26 56 32 50 Z", fin, line, 1.3);
    s += part("M52 40 C52 34 55 31 59 31 C59 35 58 38 57 40 Z", fin, line, 1.2);
    s += part("M50 60 C49 64 46 67 42 68 C46 68 50 66 54 60 Z", fin, line, 1.2);
    s += body(defs, "M84 50 C82 43 74 39 62 39 C50 39 40 43 30 48 C29 49 29 51 30 52 C40 57 50 61 62 61 C74 61 82 57 84 50 Z", "#dbeaf6", line,
      `<path d="M28 38 L86 38 L86 45 C70 43 50 44 28 49 Z" fill="#8fb2d4"/>` +
      `<path d="M28 49.5 C44 45 60 43.5 80 45 L82 48.5 C62 47.5 46 49 28 52.5 Z" fill="#2fe0ff"/>` +
      `<path d="M28 53 C38 52.5 50 52.5 62 53.5 C60 59 52 62 44 60 C36 58 30 55.5 28 53 Z" fill="#ff4060"/>`);
    s += part("M62 54 C58 56 56 59 57.5 61.5 C60.5 60.5 62.5 58 63.5 55 Z", fin, line, 1);
    s += eye(74, 46, 6, line) + blush(76, 54.5, 2.8) + smile(83, 52.2);
    return sticker(s, defs, 0.9, bubbles());
  }
  function goldfish() {
    const defs = [], line = "#c4540f", fl = "#b84a0a", fin = "#ff9a40";
    let s = part("M41 46 C32 36 20 21 9 22 C4.5 23 3.5 28.5 6.5 32.5 C9 35.5 7.5 39.5 10.5 42.5 C14.5 47 24 49 35 51 Z", fin, line, 1.3);
    s += part("M41 56 C32 65 21 80 10 80 C5 80 4 74.5 7 70.5 C9.5 67.5 8 63.5 11 60.5 C15 56 24 54 35 52 Z", fin, line, 1.3);
    s += rays([[38, 49, 10, 26], [38, 50, 8, 36], [38, 50.5, 13, 44], [38, 53, 10, 76], [38, 52, 8, 66], [38, 51.5, 13, 58]], fl);
    s += part("M49 33 C48 22 55 13 64 14 C67 19 67 26 64 32 Z", fin, line, 1.3) + rays([[54, 31, 55, 18], [58, 31, 60, 16], [61, 31, 64, 18]], fl);
    s += part("M54 66 C52 72 49 77 44 79 C49 79.5 56 75 60 67 Z", fin, line, 1.2);
    s += body(defs, "M80 51 C81 40 73 30 60 29 C49 28 41 35 38 44 C36 50 37 57 41 62 C47 69 62 71 72 65 C77 62 80 57 80 51 Z", "#ff8a2a", line,
      `<ellipse cx="60" cy="65" rx="20" ry="7.5" fill="#ffe1bd"/>` + scales(42, 66, 36, 62, "#ffc27a") + `<path d="M70 37 Q65.5 48 70 59" stroke="${line}" stroke-width="1.4" fill="none" opacity=".45"/>`);
    s += part("M64 56 C58 58 55 63 57 67.5 C61.5 65.5 65 61.5 67 57 Z", "#ffa24d", line, 1.1);
    s += eye(70.5, 43, 6.8, line) + blush(73.5, 55, 3.3) + smile(79.4, 52.4, "#5a2a10");
    return sticker(s, defs, 0.92, bubbles());
  }
  function clownfish() {
    const defs = [], line = "#2b2b2b", or = "#ff8a2a";
    let s = part("M33 50 C27 42 18 38 13 41 C10 45 10 55 13 59 C18 62 27 58 33 50 Z", or, line, 2.2);
    s += part("M44 36 C42 27 50 23 56 26 C60 23 67 27 66 34 Z", or, line, 2.2);
    s += part("M50 65 C48 72 54 76 60 72 C62 70 62 67 61 65 Z", or, line, 2.2);
    s += body(defs, "M82 50 C82 39 72 33 58 33 C46 33 36 39 31 47 C30 49 30 51 31 53 C36 61 46 67 58 67 C72 67 82 61 82 50 Z", or, "#7a3a10",
      `<path d="M66 30 C62 40 62 60 66 70 L73 70 C69 60 69 40 73 30 Z" fill="#fff" stroke="${line}" stroke-width="1.6"/>` +
      `<path d="M47 30 C44 38 44 62 50 70 L57 70 C52 60 52 40 55 30 Z" fill="#fff" stroke="${line}" stroke-width="1.6"/>` +
      `<path d="M28 40 L36 40 C34 46 34 54 36 60 L28 60 Z" fill="#fff" stroke="${line}" stroke-width="1.6"/>`);
    s += part("M60 54 C55 57 54 63 57 66 C61 64 63 60 64 55 Z", or, line, 2);
    s += eye(75.5, 45, 5.6, "#7a3a10") + blush(76.5, 54.5, 2.6) + smile(81.4, 52.4, "#3a1a0a", 3.6);
    return sticker(s, defs, 0.93, bubbles());
  }
  function tang() {
    const defs = [], line = "#1b3f8f";
    let s = part("M32 50 C26 42 18 36 11 34 C13 41 16 46 19 50 C16 54 13 59 11 66 C18 64 26 58 32 50 Z", "#ffd23f", "#b8901a", 1.4);
    s += part("M78 38 C72 28 48 26 32 42 L37 45 C48 35 66 34 76 41 Z", "#2a5fd0", "#1b2f6b", 1.4);
    s += part("M78 62 C72 72 48 74 32 58 L37 55 C48 65 66 66 76 59 Z", "#2a5fd0", "#1b2f6b", 1.4);
    s += body(defs, "M84 50 C84 38 72 31 56 31 C44 31 34 38 30 48 C29 49 29 51 30 52 C34 62 44 69 56 69 C72 69 84 62 84 50 Z", "#3d7ef0", line,
      `<path d="M33 48 C41 36 58 33 75 41 C64 41.5 56 44 51 49.5 C49 55 54 59.5 63 60 C55 64.5 44 63 38 56 C35.5 53.5 34 51 33 48 Z" fill="#1b2a5e"/>` +
      `<path d="M28 46 L34 46 L34 54 L28 54 Z" fill="#ffd23f"/><ellipse cx="62" cy="64" rx="16" ry="3.5" fill="#6fa2ff" opacity=".7"/>`);
    s += part("M64 54 C59 56 57 60 58.5 63 C62 61.5 64.5 59 65.5 55 Z", "#ffd23f", "#b8901a", 1.1);
    s += eye(73.5, 45, 6.2, line) + blush(76, 55, 2.8) + smile(83, 52.4, "#14204a");
    return sticker(s, defs, 0.94, bubbles());
  }
  function puffer() {
    const defs = [], line = "#b57a14";
    let s = part("M29 52 C23 44 15 42 11.5 46 C9.5 50 9.5 54 11.5 58 C15 62 23 60 29 52 Z", "#ffcf3d", line, 1.2) + rays([[27, 51, 12, 47], [27, 52, 10.5, 52], [27, 53, 12, 57]], line);
    s += part("M44 28 C42 21 46 16.5 52 18 C52.5 22 51 26 50.5 28.5 Z", "#ffcf3d", line, 1.1);
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2 + 0.15;
      if (Math.cos(a) < -0.72) continue;
      const cx = 54, cy = 51.5, R = 25.5, b1 = a - 0.07, b2 = a + 0.07, ta = a + 0.05;
      s += part(`M${f1(cx + Math.cos(b1) * R)} ${f1(cy + Math.sin(b1) * R)} Q${f1(cx + Math.cos(a) * (R + 4))} ${f1(cy + Math.sin(a) * (R + 4))} ${f1(cx + Math.cos(ta) * (R + 7.5))} ${f1(cy + Math.sin(ta) * (R + 7.5))} L${f1(cx + Math.cos(b2) * R)} ${f1(cy + Math.sin(b2) * R)} Z`, "#f6c33b", line, 1);
    }
    let p = `<ellipse cx="57" cy="70" rx="25" ry="12" fill="#fffbe8"/>`;
    for (const [x, y, r] of [[44, 36, 3.2], [54, 32, 2.4], [38, 46, 2.6], [48, 44, 2], [60, 38, 1.8], [36, 56, 2], [46, 54, 1.6], [42, 30.5, 1.6]]) p += `<circle cx="${x}" cy="${y}" r="${r}" fill="#c98a2b" opacity=".62"/>`;
    s += body(defs, "M80 50 C80 34 68 25.5 54 25.5 C40 25.5 29 36 28.5 50 C28 66 40 77.5 55 77.5 C70 77.5 80 66 80 50 Z", "#ffd84a", line, p);
    s += part("M60 56 C55.5 59.5 55.5 66 59.5 68.5 C63.5 66 66 61 65 56 Z", "#ffcf3d", line, 1.1);
    s += eye(65, 42, 8.6, line) + blush(70.5, 56.5, 3.6) + `<ellipse cx="78.3" cy="54.5" rx="2.6" ry="2.3" fill="#e0703f" stroke="#a8461f" stroke-width="1.1"/>`;
    return sticker(s, defs, 0.93, bubbles());
  }
  function angelfish() {
    const defs = [], line = "#6a6c94", fin = "#e2dbff";
    let s = part("M62 31 C56 22 44 14 30 12 C36 22 40 32 44 40 C50 36 56 33 62 31 Z", fin, line, 1.4) + rays([[58, 31, 38, 15], [52, 34, 34, 15]], line);
    s += part("M62 69 C56 78 44 86 30 88 C36 78 40 68 44 60 C50 64 56 67 62 69 Z", fin, line, 1.4) + rays([[58, 69, 38, 85], [52, 66, 34, 85]], line);
    s += part("M40 50 C34 44 28 41 24 42 C22 46 22 54 24 58 C28 59 34 56 40 50 Z", fin, line, 1.3);
    s += `<path d="M64 62 C62 72 60 80 63 88" stroke="#a99de0" stroke-width="1.8" fill="none" stroke-linecap="round"/>`;
    s += body(defs, "M80 50 C78 42 70 34 60 30 C52 34 44 42 38 50 C44 58 52 66 60 70 C70 66 78 58 80 50 Z", "#f6f2ff", line,
      `<path d="M66 28 L72 28 L74 72 L68 72 Z" fill="#4a4c70"/><path d="M53 28 L58 28 L58 72 L53 72 Z" fill="#4a4c70"/><path d="M42 36 L46 36 L46 64 L42 64 Z" fill="#4a4c70" opacity=".85"/><ellipse cx="62" cy="62" rx="12" ry="5" fill="#fff" opacity=".6"/>`);
    s += part("M64 55 C60 57 58 61 59.5 64 C63 62.5 65 60 66 56 Z", fin, line, 1);
    s += eye(71, 45, 5.6, line) + blush(73, 54, 2.6) + smile(79, 51.6, "#2f3050", 3.8);
    return sticker(s, defs, 0.95, bubbles());
  }
  function koi(o) {
    const defs = [], line = o.line, fin = o.fin;
    let s = part("M30 50 C24 42 16 32 8 30 C10 38 12 44 16 50 C12 56 10 62 8 70 C16 68 24 58 30 50 Z", fin, line, 1.3) + rays([[28, 49, 10, 33], [28, 50, 12, 50], [28, 51, 10, 67]], line);
    s += part("M70 39 C64 31 46 30 36 42 C46 40 58 39 68 41 Z", fin, line, 1.3);
    s += part("M50 61 C48 66 46 68 42 70 C46 70 50 67 54 61 Z", fin, line, 1.2);
    let p = `<ellipse cx="56" cy="43" rx="12" ry="7" fill="${o.patch}" transform="rotate(-8 56 43)"/><ellipse cx="76" cy="43" rx="5.5" ry="3.8" fill="${o.patch}"/><ellipse cx="40" cy="52" rx="7" ry="5" fill="${o.patch}"/><circle cx="62" cy="54" r="2.6" fill="${o.ink}" opacity=".85"/><ellipse cx="62" cy="60" rx="18" ry="3.5" fill="#fff" opacity=".5"/>`;
    if (o.shine) p += scales(36, 70, 41, 59, o.shine, 7, 3.3);
    s += body(defs, "M86 50 C85 42 76 38 62 38 C48 38 36 42 28 48 C27 49 27 51 28 52 C36 58 48 62 62 62 C76 62 85 58 86 50 Z", o.body, line, p);
    s += part("M66 56 C60 60 58 66 60 70 C64 68 68 63 69 57 Z", fin, line, 1.1);
    s += `<path d="M85.5 53 q3.5 4 1 8.5 M83 54.5 q1 5 -2.5 7" stroke="${line}" stroke-width="1.4" fill="none" stroke-linecap="round"/>`;
    s += eye(77.5, 46, 5.2, line) + blush(78, 54.5, 2.6) + smile(85.6, 51.8, "#4a2a22", 3.6);
    return sticker(s, defs, 0.96, o.sparkles ? sparkles() : bubbles());
  }
  function betta(o) {
    const defs = [], line = o.line, fl = o.finLine;
    let s = part("M44 50 C36 34 22 22 10 24 C4 30 4 40 8 46 C6 50 6 52 8 56 C4 62 4 72 10 78 C22 80 36 66 44 50 Z", o.tail, fl, 1.4);
    s += rays([[42, 49, 10, 28], [42, 50, 6, 42], [42, 51, 6, 58], [42, 52, 10, 74], [42, 50.5, 14, 36], [42, 51.5, 14, 66]], fl);
    s += part("M66 42 C62 30 50 22 38 24 C40 32 44 40 48 45 Z", o.fin, fl, 1.4) + rays([[60, 41, 44, 26], [55, 43, 40, 27]], fl);
    s += part("M66 58 C62 70 50 80 36 80 C38 72 44 62 48 55 Z", o.fin, fl, 1.4) + rays([[60, 59, 44, 76], [55, 57, 40, 75]], fl);
    let p = `<ellipse cx="64" cy="57" rx="14" ry="3.5" fill="#fff" opacity=".35"/>`;
    if (o.stars) for (const [x, y, r] of [[50, 47, 2.6], [58, 52, 2], [64, 45, 1.8], [46, 53, 1.6], [70, 53, 1.4]]) p += sparkle(x, y, r, "#ffe27a");
    else p += scales(46, 70, 44, 58, o.scale, 6.5, 3.1);
    s += body(defs, "M80 50 C80 44 74 41 66 41 C56 41 48 44 42 48 C41 49 41 51 42 52 C48 56 56 59 66 59 C74 59 80 56 80 50 Z", o.body, line, p);
    s += part("M66 53 C62 55 60 58 61.5 61 C64.5 60 66.5 57.5 67.5 54 Z", o.fin, fl, 1);
    s += eye(72.5, 47, 5.2, line) + blush(74, 54, 2.4) + smile(79.6, 52, "#2f1a3a", 3.4);
    if (o.crown) s += crown(70, 42, 12);
    return sticker(s, defs, 0.96, o.sparkles ? sparkles() : bubbles());
  }
  function rainbow() {
    const defs = [], line = "#5866c8", fin = "#a88cff";
    let s = part("M33 50 C26 40 16 28 5 22 C7 34 10 42 16.5 50 C10 58 7 66 5 78 C16 72 26 60 33 50 Z", fin, line, 1.3) + rays([[31, 49, 8, 26], [31, 50, 13, 40], [31, 51, 13, 60], [31, 52, 8, 74]], line);
    s += part("M63 35 C57 22 45 14 32 13 C36 22 40 32 44 39 Z", fin, line, 1.3) + rays([[58, 35, 46, 17], [53, 36, 40, 17], [48, 38, 36, 19]], line);
    s += part("M58 65 C52 74 42 80 32 81 C38 75 42 68 46 63 Z", fin, line, 1.2);
    const cols = ["#7fd6ff", "#9ab2ff", "#c09cff", "#ff9fd6", "#7ff0d2", "#ffd27a"];
    let p = "", i = 0;
    for (let row = 0, y = 37; y <= 66; y += 5.5, row++) for (let x = 35 + (row % 2) * 4; x <= 68; x += 8) {
      const holo = (row * 3 + i) % 7 === 0;
      p += `<path d="M${x - 4.5} ${y} a4.5 4.5 0 0 0 9 0 Z" fill="${holo ? "#f2f9ff" : cols[(i + row) % cols.length]}" stroke="#fff" stroke-width=".9" stroke-opacity=".8"/>`;
      if (holo) p += sparkle(x, y + 1.6, 1.6);
      i++;
    }
    p += `<path d="M71 39 Q66.5 50 71 61" stroke="${line}" stroke-width="1.4" fill="none" opacity=".5"/><ellipse cx="62" cy="64.5" rx="18" ry="4.5" fill="#fff" opacity=".35"/>`;
    s += body(defs, "M86 50 C84 39 72 33 58 33 C46 33 36 40 30 48 C29 49 29 51 30 52 C36 60 46 67 58 67 C72 67 84 61 86 50 Z", "#8fc6ff", line, p);
    s += part("M65 55 C59 57 56 62 58 66 C62 64.5 66 61 68 56 Z", "#b99cff", line, 1.1);
    s += eye(75.5, 45, 6.6, line) + blush(78, 55.5, 3.1) + smile(85, 52.5, "#2f2a5a");
    return sticker(s, defs, 0.96, sparkles());
  }

  // ---------- cupcakes ----------
  function wrapper(defs, o) {
    const n = 8, line = shade(o.wrap, -0.38), outline = "M21 60 L79 60 L71.5 89 Q50 92.5 28.5 89 Z";
    const cp = clip(defs, outline);
    let p = "";
    for (let i = 0; i < n; i++) {
      const xa = 21 + (i * 58) / n, xb = 21 + ((i + 1) * 58) / n, ya = 28.5 + (i * 43) / n, yb = 28.5 + ((i + 1) * 43) / n;
      p += `<path d="M${f1(xa)} 59 L${f1(xb)} 59 L${f1(yb)} 93 L${f1(ya)} 93 Z" fill="${i % 2 ? (o.wrap2 || shade(o.wrap, -0.1)) : o.wrap}"/>`;
      if (i) p += `<path d="M${f1(xa)} 60 L${f1(ya)} 92" stroke="${line}" stroke-width=".8" opacity=".35"/>`;
    }
    if (o.dots) for (const [x, y] of [[30, 66], [44, 84], [57, 66], [66, 81], [36, 79], [70, 68]]) p += `<circle cx="${x}" cy="${y}" r="1.7" fill="${o.dots}"/>`;
    if (o.foil) p += sparkle(33, 84, 2.4) + sparkle(66, 72, 2) + sparkle(58, 86, 1.6);
    let s = `<path d="${outline}" fill="${o.wrap}"/><g class="nb" clip-path="${cp}">${p}</g><path d="${outline}" fill="none" stroke="${line}" stroke-width="1.8" stroke-linejoin="round"/>`;
    const fc = o.face || "#3a2630";
    s += `<circle cx="42" cy="73.5" r="2.7" fill="${fc}"/><circle cx="58" cy="73.5" r="2.7" fill="${fc}"/>`;
    if (!o.face) s += `<circle cx="42.9" cy="72.5" r="1" fill="#fff"/><circle cx="58.9" cy="72.5" r="1" fill="#fff"/>`;
    s += `<path d="M46.6 77.4 q3.4 3.2 6.8 0" stroke="${fc}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
    return s + blush(36.5, 78, 3.3) + blush(63.5, 78, 3.3);
  }
  // a piped swirl: base ring overhangs the wrapper lip with soft drips, rings stack up to a curled tip
  function swirl(cols, rings = 3) {
    if (typeof cols === "string") cols = [cols];
    const col = (k) => cols[Math.min(k, cols.length - 1)];
    const ring = (k, d) => part(d, col(k), shade(col(k), -0.3), 1.6);
    let s = ring(0, "M15.5 61.5 C13.5 54 20 48.5 30 48 L70 48 C80 48.5 86.5 54 84.5 61.5 Q81 67 77 62.8 Q73 68.5 68 63.2 Q61.5 66.5 55 63.6 Q49 69 43 63.6 Q37.5 66.8 31.5 63.2 Q26 68 22.5 62.8 Q18.5 65.5 15.5 61.5 Z");
    s += `<path d="M20 56 Q24 50.5 33 50" stroke="#fff" stroke-width="2.2" fill="none" opacity=".6" stroke-linecap="round"/>`;
    const R = [{ y: 47, hw: 28.5, h: 11 }, { y: 37.5, hw: 21, h: 10 }, { y: 29, hw: 13.5, h: 9 }].slice(0, rings);
    let top = 48;
    R.forEach((r, k) => {
      const l = 50 - r.hw, rr = 50 + r.hw, yl = r.y - 1.6 * (k % 2 ? -1 : 1), yr = r.y + 1.6 * (k % 2 ? -1 : 1), c = col(cols.length > 1 ? k + 1 : k);
      s += part(`M${l} ${yl} C${l - 4} ${f1(yl - r.h * 0.95)} ${rr + 4} ${f1(yr - r.h * 0.95)} ${rr} ${yr} C${rr - 3} ${f1(yr + r.h * 0.5)} ${l + 3} ${f1(yl + r.h * 0.5)} ${l} ${yl} Z`, c, shade(c, -0.3), 1.6);
      s += `<path d="M${rr - 1.5} ${yr + 0.5} Q${f1(rr - r.hw * 0.4)} ${f1(yr + r.h * 0.42)} 50 ${f1((yl + yr) / 2 + r.h * 0.38)}" stroke="${shade(c, -0.3)}" stroke-width="1.1" fill="none" opacity=".45"/>`;
      s += `<path d="M${f1(l + r.hw * 0.22)} ${f1(yl - r.h * 0.35)} Q${f1(l + r.hw * 0.5)} ${f1(yl - r.h * 0.72)} ${f1(50 - r.hw * 0.05)} ${f1(yl - r.h * 0.72)}" stroke="#fff" stroke-width="2" fill="none" opacity=".6" stroke-linecap="round"/>`;
      top = Math.min(yl, yr) - r.h * 0.72;
    });
    const t = top + 2, tc = col(cols.length > 1 ? R.length + 1 : R.length), tl = shade(tc, -0.3);
    s += part(`M43.5 ${f1(t + 2)} C43.5 ${f1(t - 4)} 47.5 ${f1(t - 8)} 52 ${f1(t - 12)} C53.5 ${f1(t - 7)} 57 ${f1(t - 4)} 56.5 ${f1(t + 2)} C53 ${f1(t + 4)} 47 ${f1(t + 4)} 43.5 ${f1(t + 2)} Z`, tc, tl, 1.6);
    s += `<path d="M52 ${f1(t - 12)} C55.5 ${f1(t - 13.5)} 58 ${f1(t - 10.5)} 56 ${f1(t - 8.5)}" stroke="${tl}" stroke-width="1.5" fill="none" stroke-linecap="round"/>`;
    return { s, top: t - 12, rings: R };
  }
  function scatterOn(R, rings, n, fn) {
    for (let i = 0; i < n; i++) {
      const r = rings[Math.floor(R() * rings.length)], a = R() * Math.PI * 2, d = 0.25 + R() * 0.55;
      fn(50 + Math.cos(a) * r.hw * d, r.y - r.h * 0.35 + Math.sin(a) * r.h * 0.32, i);
    }
  }
  function sprinkles(R, rings, n, cols) {
    let s = "";
    scatterOn(R, rings, n, (x, y, i) => {
      const col = cols[i % cols.length];
      s += `<rect x="${f1(x - 2.8)}" y="${f1(y - 1)}" width="5.6" height="2" rx="1" fill="${col}" stroke="${shade(col, -0.3)}" stroke-width=".4" transform="rotate(${Math.floor(R() * 180)} ${f1(x)} ${f1(y)})"/>`;
    });
    return s;
  }
  const RAINBOW_SPRINKLES = ["#ff6f9c", "#ffd23f", "#5fc9ff", "#7be08a", "#ff9f43", "#ffffff"];
  function cherry(x, y, r = 6.2) {
    return `<path d="M${x} ${f1(y - r + 1)} Q${x + 1} ${f1(y - r - 8)} ${x + 8} ${f1(y - r - 11)}" stroke="#6b8f3a" stroke-width="1.8" fill="none" stroke-linecap="round"/>` +
      `<circle cx="${x}" cy="${f1(y)}" r="${r}" fill="#e8314f" stroke="#8f0d22" stroke-width="1.3"/><ellipse cx="${f1(x - r * 0.35)}" cy="${f1(y - r * 0.38)}" rx="${f1(r * 0.32)}" ry="${f1(r * 0.22)}" fill="#fff" opacity=".85"/>`;
  }
  function strawberry(x, y) {
    let s = part(`M${x - 7} ${y - 3} Q${x} ${y - 6.5} ${x + 7} ${y - 3} Q${x + 7.5} ${y + 7} ${x} ${y + 11} Q${x - 7.5} ${y + 7} ${x - 7} ${y - 3} Z`, "#f2445f", "#a91d36", 1.5);
    for (const [dx, dy] of [[-3.5, 0.5], [0, 4], [3.5, 0.5], [-2, -2], [2, -2], [-1.5, 7], [1.8, 7]]) s += `<ellipse cx="${x + dx}" cy="${y + dy}" rx=".6" ry="1" fill="#ffe28a"/>`;
    return s + part(`M${x - 6} ${y - 4} L${x - 3} ${y - 8} L${x} ${y - 4.5} L${x + 3} ${y - 8} L${x + 6} ${y - 4} Z`, "#59b85a", "#357a37", 1.2);
  }
  function drizzle(col, hi) {
    return `<path d="M24 52 Q30 58 36 50 Q42 57 48 49 Q54 57 60 49 Q66 57 72 50 Q75 54 77 52" stroke="${col}" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` +
      (hi ? `<path d="M24.5 51.3 Q30 56.6 35.6 49.4 M47.6 48.4 Q53.5 55.6 59.6 48.4" stroke="${hi}" stroke-width=".7" fill="none" opacity=".8"/>` : "");
  }
  function muffin() {
    const defs = [];
    let s = wrapper(defs, { wrap: "#f6dcae" }) + `<ellipse cx="50" cy="62" rx="30" ry="3.2" fill="#7a4a20" opacity=".18"/>`;
    s += part("M17.5 61.5 C13.5 55 18 46 28 42 C34 35.5 44 32.5 50 32.5 C58 32.5 68 35.5 74 42 C82 46 86.5 55 82.5 61.5 C76 65 24 65 17.5 61.5 Z", "#d98a3e", "#8c4f1e", 1.8);
    s += `<path d="M31 46 Q37 43 41 46 M55 40 Q60 37 65 41 M60 52 Q66 49 71 53 M34 55 Q39 52 44 55" stroke="#9a5522" stroke-width="1.4" fill="none" opacity=".55" stroke-linecap="round"/>`;
    s += `<path d="M31 45 Q37 42 41 45 M55 39 Q60 36 65 40" stroke="#ffe0b0" stroke-width="1" fill="none" opacity=".8" stroke-linecap="round"/>`;
    const R = rng(7);
    for (let i = 0; i < 14; i++) { const x = 26 + R() * 48, y = 40 + R() * 18; s += `<rect x="${f1(x)}" y="${f1(y)}" width="1.7" height="1.7" fill="#fff8ea" opacity=".9" transform="rotate(${Math.floor(R() * 90)} ${f1(x)} ${f1(y)})"/>`; }
    return sticker(s, defs, 0.86);
  }
  function vanilla() {
    const defs = [], w = swirl("#fff4dc", 1);
    return sticker(wrapper(defs, { wrap: "#bfe4f7", wrap2: "#a9d6f0" }) + w.s, defs, 0.87);
  }
  function strawberrySwirl() {
    const defs = [], w = swirl("#ffbdd0", 2);
    let s = w.s;
    for (const [x, y] of [[36, 52], [62, 53], [48, 43], [57, 40], [42, 56]]) s += `<circle cx="${x}" cy="${y}" r="1.7" fill="#fff" stroke="#e48aa6" stroke-width=".5"/>`;
    return sticker(wrapper(defs, { wrap: "#ffe08a", wrap2: "#ffd060" }) + s, defs, 0.88);
  }
  function sprinkleSwirl() {
    const defs = [], w = swirl("#d9c6ff", 3);
    return sticker(wrapper(defs, { wrap: "#bfeccf", wrap2: "#a8e2bf", dots: "#fff" }) + w.s + sprinkles(rng(16), w.rings, 18, RAINBOW_SPRINKLES), defs, 0.89);
  }
  function cherryTop() {
    const defs = [], w = swirl("#fff6ea", 3);
    return sticker(wrapper(defs, { wrap: "#ffb6c9", wrap2: "#ffffff" }) + w.s + cherry(50, w.top + 6, 6), defs, 0.9);
  }
  function chocDrip() {
    const defs = [], w = swirl("#8a5537", 3);
    return sticker(wrapper(defs, { wrap: "#ffcfa8", wrap2: "#ffbe8a" }) + w.s + drizzle("#fff3e6") + strawberry(50, w.top + 4), defs, 0.9);
  }
  function mintChip() {
    const defs = [], w = swirl("#b8f0d6", 3);
    let s = w.s;
    scatterOn(rng(128), w.rings, 15, (x, y) => {
      s += `<path d="M${f1(x)} ${f1(y - 2.3)} C${f1(x + 1.9)} ${f1(y)} ${f1(x + 2.3)} ${f1(y + 1.8)} ${f1(x)} ${f1(y + 1.8)} C${f1(x - 2.3)} ${f1(y + 1.8)} ${f1(x - 1.9)} ${f1(y)} ${f1(x)} ${f1(y - 2.3)} Z" fill="#5a3522"/>`;
    });
    s += drizzle("#5a3522", "#a8745a");
    const t = w.top + 6;
    s += `<g transform="rotate(18 56 ${f1(t)})"><rect x="53.5" y="${f1(t - 16)}" width="5" height="18" rx="2.2" fill="#e9bd84" stroke="#9a6430" stroke-width="1.1"/><path d="M53.6 ${f1(t - 12)} l4.8 -2 M53.6 ${f1(t - 7)} l4.8 -2 M53.6 ${f1(t - 2)} l4.8 -2" stroke="#9a6430" stroke-width=".9" opacity=".7"/></g>`;
    s += part(`M48 ${f1(t + 1)} C42 ${f1(t - 4)} 37 ${f1(t - 2)} 35.5 ${f1(t + 2)} C40 ${f1(t + 5)} 45 ${f1(t + 4)} 48 ${f1(t + 1)} Z`, "#5cc27a", "#2f7a46", 1.2);
    s += part(`M48 ${f1(t + 1)} C46 ${f1(t - 6)} 49 ${f1(t - 10)} 53 ${f1(t - 11)} C54 ${f1(t - 6)} 52 ${f1(t - 1)} 48 ${f1(t + 1)} Z`, "#66c985", "#2f7a46", 1.2);
    return sticker(wrapper(defs, { wrap: "#8fd8c6", wrap2: "#d8f6ee" }) + s, defs, 0.91);
  }
  function lemonStar() {
    const defs = [], w = swirl("#fff0a6", 3);
    return sticker(wrapper(defs, { wrap: "#b6dcff", wrap2: "#a3cff8", dots: "#fff" }) + w.s + sprinkles(rng(256), w.rings, 12, ["#ffffff", "#ffb02e", "#ff8fb4"]) + star5(50, w.top + 1, 8.5, "#ffd34d", "#c98a10"), defs, 0.92);
  }
  function blueberry() {
    const defs = [], w = swirl("#d8ccff", 3);
    let s = w.s;
    const berry = (x, y, r = 3.6) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#4a5fd1" stroke="#2c3a96" stroke-width="1.1"/><path d="M${f1(x - 1)} ${f1(y - 1.8)} l1 1 l1 -1" stroke="#9fb0ff" stroke-width=".9" fill="none"/><circle cx="${f1(x - 1.3)}" cy="${f1(y + 0.8)}" r=".8" fill="#9fb0ff" opacity=".7"/>`;
    for (const [x, y] of [[30, 57.5], [42, 58.5], [58, 58.5], [70, 57.5], [37, 47.5], [63, 47.5]]) s += berry(x, y, 3.2);
    s += berry(45.5, w.top + 9, 4) + berry(54.5, w.top + 9, 4) + berry(50, w.top + 3, 4.3);
    return sticker(wrapper(defs, { wrap: "#ffe6f2", wrap2: "#e6dcff" }) + s, defs, 0.92);
  }
  function rainbowSwirl() {
    const defs = [], w = swirl(["#ffb3c8", "#ffe28a", "#b8e7ff", "#cdb8ff"], 3);
    const y = w.top + 1;
    const heart = part(`M50 ${y + 8} C40 ${y + 1} 42 ${y - 8} 50 ${y - 3} C58 ${y - 8} 60 ${y + 1} 50 ${y + 8} Z`, "#ff5f8f", "#c62f63", 1.6);
    return sticker(wrapper(defs, { wrap: "#fff3b0", wrap2: "#ffc6dc" }) + w.s + sprinkles(rng(1024), w.rings, 14, RAINBOW_SPRINKLES) + heart, defs, 0.93);
  }
  function birthday() {
    const defs = [], w = swirl("#ffa9c9", 3);
    let s = w.s + sprinkles(rng(2048), w.rings, 20, ["#ffffff", "#5fc9ff", "#ffd23f", "#b48bff", "#7be08a"]) + cherry(39.5, w.top + 15, 4.6);
    const by = w.top + 14, ch = 16, ty = by - ch, cp = clip(defs, `M47 ${ty} h6 v${ch} h-6 Z`);
    let stripes = "";
    for (let k = -3; k < 6; k++) stripes += `<path d="M44 ${f1(ty + k * 5)} l12 -4 v2.4 l-12 4 Z" fill="#ff6fa8"/>`;
    s += `<rect x="47" y="${f1(ty)}" width="6" height="${ch}" rx="1.4" fill="#e3f3ff"/><g clip-path="${cp}">${stripes}</g><rect x="47" y="${f1(ty)}" width="6" height="${ch}" rx="1.4" fill="none" stroke="#5a8fc7" stroke-width="1.1"/>`;
    s += `<path d="M50 ${f1(ty)} v-2.5" stroke="#4a3a3a" stroke-width="1"/>`;
    s += part(`M50 ${f1(ty - 14)} C54.5 ${f1(ty - 8)} 54 ${f1(ty - 3.5)} 50 ${f1(ty - 2.5)} C46 ${f1(ty - 3.5)} 45.5 ${f1(ty - 8)} 50 ${f1(ty - 14)} Z`, "#ffb02e", "#ef6a12", 0.9);
    s += `<path d="M50 ${f1(ty - 8.5)} C51.8 ${f1(ty - 6.5)} 51.6 ${f1(ty - 4.3)} 50 ${f1(ty - 3.6)} C48.4 ${f1(ty - 4.3)} 48.2 ${f1(ty - 6.5)} 50 ${f1(ty - 8.5)} Z" fill="#fff8d2"/>`;
    return sticker(wrapper(defs, { wrap: "#ffd34d", wrap2: "#f6b92e", foil: true }) + s, defs, 0.94, sparkles());
  }
  function royal() {
    const defs = [], w = swirl(["#fff4fb", "#ffe3f1", "#ffd1e8", "#ffd1e8"], 3);
    let s = w.s;
    scatterOn(rng(4096), w.rings, 12, (x, y) => { s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="1.6" fill="#fff" stroke="#e7b8d2" stroke-width=".6"/>`; });
    s += crown(50, w.top + 6, 20);
    return sticker(wrapper(defs, { wrap: "#c9a7ff", wrap2: "#b993ff", dots: "#ffd34d" }) + s, defs, 0.95, sparkles());
  }
  function galaxy() {
    const defs = [], w = swirl(["#4b3a9c", "#5f48b8", "#7a5fd4", "#8f6fe0"], 3);
    let s = w.s;
    scatterOn(rng(8192), w.rings, 12, (x, y, i) => { s += i % 3 ? `<circle cx="${f1(x)}" cy="${f1(y)}" r=".9" fill="#fff"/>` : sparkle(x, y, 2.4, "#fff6c4"); });
    const y = w.top;
    s += `<path d="M53 ${y - 9} A9 9 0 1 0 59 ${y + 5} A7 7 0 1 1 53 ${y - 9} Z" fill="#ffe27a" stroke="#c99a1a" stroke-width="1.5"/>`;
    return sticker(wrapper(defs, { wrap: "#2f2a5c", wrap2: "#3d3675", dots: "#ffe27a", face: "#fff6e8" }) + s, defs, 0.95, sparkles());
  }
  function unicorn() {
    const defs = [], w = swirl(["#ffc9e3", "#d9ccff", "#c4ecff", "#ffe3f1"], 3);
    let s = w.s + sprinkles(rng(16384), w.rings, 10, ["#ffd34d", "#ffffff", "#ff8fb4"]);
    const y = w.top + 8;
    s += part(`M39 ${y + 1} q-3 -7 1 -10 q3 4 4 9 Z`, "#fff", "#e4a9c8", 1.3) + part(`M61 ${y + 1} q3 -7 -1 -10 q-3 4 -4 9 Z`, "#fff", "#e4a9c8", 1.3);
    s += part(`M45 ${y} L50 ${y - 22} L55 ${y} Z`, "#ffe27a", "#c99a1a", 1.5);
    s += `<path d="M46.4 ${y - 5} l7.6 -2.4 M47.6 ${y - 10} l5.6 -1.8 M48.8 ${y - 15} l3.4 -1.1" stroke="#c99a1a" stroke-width="1.3" stroke-linecap="round"/>`;
    return sticker(wrapper(defs, { wrap: "#ffffff", wrap2: "#ffd9ec" }) + s, defs, 0.95, sparkles());
  }

  window.FF_STICKERS = {
    fish: [fry, guppy, tetra, goldfish, clownfish, tang, puffer, angelfish,
      () => koi({ body: "#ffffff", fin: "#ffe3d8", line: "#c47a5a", patch: "#f05a28", ink: "#2b2b2b" }),
      () => betta({ body: "#b44bd6", tail: "#e862c8", fin: "#d94fc0", line: "#6a2085", finLine: "#9a2a85", scale: "#d98bf0" }),
      rainbow,
      () => koi({ body: "#ffd34d", fin: "#ffe08a", line: "#b8801a", patch: "#ff9a1f", ink: "#fff6d0", shine: "#fff0a8", sparkles: true }),
      () => betta({ body: "#ff8fc8", tail: "#ffd34d", fin: "#ffc24d", line: "#c2477f", finLine: "#c98a10", scale: "#ffc2e2", crown: true, sparkles: true }),
      () => betta({ body: "#34479e", tail: "#9ec2ff", fin: "#86b0ff", line: "#1c275e", finLine: "#4a6ac4", stars: true, crown: true, sparkles: true }),
    ],
    cupcake: [muffin, vanilla, strawberrySwirl, sprinkleSwirl, cherryTop, chocDrip, mintChip, lemonStar, blueberry, rainbowSwirl, birthday, royal, galaxy, unicorn],
  };
})();
