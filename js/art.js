// Word Nook (working name; Comfy Clues is the other choice): all the art in one place.
// The look is a bookshop nook: teal and mustard, paper-cream squares, a real-looking shelf of books.
// house style: flat fills, one outline colour #7a4e32, dot eyes, flat pink cheeks, no gradients.
// ART.host(pose): Luigi, the tuxedo kitten from Yarn Paws (pose: idle, think, tada)
// ART.tile(letter, size): a small letter tile, used in the win burst
// ART.ornament(): the title plate's one small ornament, an open book
// ART.shelf(width): the bookshelf along the bottom of the page, drawn to fit the width
(function () {
  "use strict";
  const OL = "#7a4e32";
  const NAME = "Word Nook";                 // the display name lives here: one constant
  const TAG = "cosy everyday crosswords";

  // ---------- Luigi: Yarn Paws' tuxedo kitten head (40 box), on a little seated body ----------
  const FUR = "#8a8592", WHITE = "#fffaf2", BLUSH = "#ffb0c0", NOSE = "#ff8fa8", INNER = "#ffc2d0", BOW = "#6aa8f5";
  const HEAD = "M20 36 C10 36 4.5 31 4.5 24 C4.5 19 6 15.5 8 13.5 L8.5 5.8 Q8.8 4.1 10.4 4.9 L16 9.7 Q20 8.7 24 9.7 L29.6 4.9 Q31.2 4.1 31.5 5.8 L32 13.5 C34 15.5 35.5 19 35.5 24 C35.5 31 30 36 20 36 Z";
  const BLAZE = "M20 11.6 Q18.9 16.4 18.4 20.4 C15.4 20.8 12.6 23.2 12.8 26.6 C12.9 30 10.6 33 8 38 L32 38 C29.4 33 27.1 30 27.2 26.6 C27.4 23.2 24.6 20.8 21.6 20.4 Q21.1 16.4 20 11.6 Z";
  let uid = 0;

  function head(pose) {
    const id = "lh" + (++uid);
    let eyes;
    if (pose === "tada") eyes = `<path d="M12.1 22.4 a1.9 1.9 0 0 1 3.8 0 M24.1 22.4 a1.9 1.9 0 0 1 3.8 0" fill="none" stroke="${OL}" stroke-width="1.4" stroke-linecap="round"/>`;
    else if (pose === "think") eyes = `<g class="host-eyes"><ellipse cx="15" cy="20.4" rx="1.5" ry="2.9" fill="${OL}"/><ellipse cx="27" cy="20.4" rx="1.5" ry="2.9" fill="${OL}"/></g>`;
    else eyes = `<g class="host-eyes"><ellipse cx="14" cy="21.3" rx="1.5" ry="2.9" fill="${OL}"/><ellipse cx="26" cy="21.3" rx="1.5" ry="2.9" fill="${OL}"/></g>`;
    const mouth = pose === "tada"
      ? `<path d="M18.2 25.4 Q20 28.6 21.8 25.4 Z" fill="#e0715c" stroke="${OL}" stroke-width="1" stroke-linejoin="round"/>`
      : `<path d="M17.8 25.5 a1.1 1.1 0 0 0 2.2 0 a1.1 1.1 0 0 0 2.2 0" fill="none" stroke="${OL}" stroke-width="1.1" stroke-linecap="round"/>`;
    return `<g transform="translate(12 6) scale(2.4)">
      <clipPath id="${id}"><path d="${HEAD}"/></clipPath>
      <path d="${HEAD}" fill="${FUR}" stroke="${OL}" stroke-width="2.3" paint-order="stroke" stroke-linejoin="round"/>
      <path d="M10 8.2 L10.6 13.2 L14.6 10.6 Z M30 8.2 L29.4 13.2 L25.4 10.6 Z" fill="${INNER}"/>
      <path d="${BLAZE}" fill="${WHITE}" clip-path="url(#${id})"/>
      <ellipse cx="10.4" cy="25.6" rx="2.6" ry="1.6" fill="${BLUSH}"/><ellipse cx="29.6" cy="25.6" rx="2.6" ry="1.6" fill="${BLUSH}"/>
      <path d="M12.2 24.4 L7.4 23.4 M12.2 26.4 L7.4 27.2 M27.8 24.4 L32.6 23.4 M27.8 26.4 L32.6 27.2" stroke="${WHITE}" stroke-width="0.95" stroke-linecap="round"/>
      ${eyes}
      <path d="M18.7 23.5 L21.3 23.5 L20 25 Z" fill="${NOSE}"/>
      ${mouth}
    </g>`;
  }

  // a little limb: a fur-coloured stroke with the house outline, ending in a white mitten
  const arm = (d, px, py) => `<path d="${d}" fill="none" stroke="${OL}" stroke-width="15" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${FUR}" stroke-width="9" stroke-linecap="round"/>
    <circle cx="${px}" cy="${py}" r="7.5" fill="${WHITE}" stroke="${OL}" stroke-width="4"/>`;
  const paw = (cx) => `<ellipse cx="${cx}" cy="114" rx="9" ry="5.5" fill="${WHITE}" stroke="${OL}" stroke-width="4"/>`;

  function host(pose) {
    pose = pose || "idle";
    const tail = `<path d="M82 112 C100 114 108 100 101 88" fill="none" stroke="${OL}" stroke-width="13" stroke-linecap="round"/><path d="M82 112 C100 114 108 100 101 88" fill="none" stroke="${FUR}" stroke-width="7.5" stroke-linecap="round"/>`;
    const body = `<path d="M36 116 C33 98 42 86 60 86 C78 86 87 98 84 116 Z" fill="${FUR}" stroke="${OL}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M49 116 C48 103 53 94 60 94 C67 94 72 103 71 116 Z" fill="${WHITE}"/>`;
    const paws = pose === "tada" ? paw(70) + arm("M40 102 Q22 96 13 70", 12, 66)
      : pose === "think" ? paw(50) + arm("M76 108 Q84 100 80 92", 79, 89)
        : paw(50) + paw(70);
    const bow = `<g stroke="${OL}" stroke-width="3" stroke-linejoin="round"><path d="M60 92 L49 86 L49 98 Z M60 92 L71 86 L71 98 Z" fill="${BOW}"/><circle cx="60" cy="92" r="3.6" fill="${BOW}"/></g>`;
    const extra = pose === "think"
      ? `<circle cx="104" cy="22" r="4" fill="#fffaf3" stroke="${OL}" stroke-width="2.5"/><circle cx="113" cy="9" r="6" fill="#fffaf3" stroke="${OL}" stroke-width="2.5"/>`
      : pose === "tada"
        ? `<path d="M10 36 l5 5 M2 50 h7 M108 30 l-6 5 M112 46 h-8" stroke="${OL}" stroke-width="3" stroke-linecap="round"/>`
        : "";
    return `<svg class="host host-${pose}" viewBox="0 0 120 124" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="62" cy="119" rx="38" ry="4.5" fill="rgba(0,0,0,0.08)"/>
      ${tail}${body}${pose === "think" ? "" : paws}${head(pose)}${bow}${pose === "think" ? paws : ""}${extra}
    </svg>`;
  }

  const tile = (ch, size) => `<svg viewBox="0 0 40 40" width="${size || 30}" height="${size || 30}" xmlns="http://www.w3.org/2000/svg">
    <rect x="3" y="3" width="34" height="34" rx="7" fill="#fffaf0" stroke="${OL}" stroke-width="2.5"/>
    <text x="20" y="28" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="600" font-size="21" fill="${OL}">${ch}</text></svg>`;

  // the title plate's ornament: a small open book with a coral ribbon
  const ornament = () => `<svg viewBox="0 0 40 40" aria-hidden="true"><g transform="rotate(-12 20 20)">
    <path d="M6 12 Q13 9 20 13 Q27 9 34 12 V30 Q27 27 20 31 Q13 27 6 30 Z" fill="#fffaf0" stroke="${OL}" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M20 13 V31" stroke="${OL}" stroke-width="2.2"/>
    <path d="M9 17 Q13 15.5 17 17 M9 21 Q13 19.5 17 21 M23 17 Q27 15.5 31 17 M23 21 Q27 19.5 31 21" stroke="#c9a98a" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    <path d="M28 9 V18 L30.5 16 L33 18 V10" fill="#e0715c" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/></g></svg>`;

  // ---------- the bookshelf ----------
  // A real shelf, not a fence: books of mixed heights and widths, colours picked at random (never one of
  // the last three again), the odd book leaning, small flat stacks, gaps, bookends and one little plant.
  const BOOKS = ["#3f7f7b", "#f2c66d", "#e0715c", "#8fb9a8", "#c9a98a", "#fbf3e2", "#4f6d8f", "#c9774f",
    "#b8dccf", "#a7b06a", "#f6dc8e", "#2f5f5c", "#d9b48c", "#e9a46a"];
  const LIGHT = ["#fbf3e2", "#f6dc8e", "#f2c66d", "#b8dccf", "#d9b48c", "#c9a98a", "#8fb9a8"];
  const SHELF_H = 86, BASE = 72;      // the plank's top edge sits at y = 72
  function rng(seed) {
    return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function shelf(width) {
    const R = rng(20261221), pick = (a) => a[Math.floor(R() * a.length)], rand = (a, b) => a + R() * (b - a);
    const recent = [];
    const colour = () => { let c; do c = pick(BOOKS); while (recent.includes(c)); recent.push(c); if (recent.length > 3) recent.shift(); return c; };
    const out = [];
    const deco = (x, y, w, h, c) => {           // spine details: bands, or a little label, or nothing
      const m = LIGHT.includes(c) ? "#a8643f" : "#fbf3e2", r = R();
      if (r < 0.3) return `<rect x="${x}" y="${y + 5}" width="${w}" height="3" fill="${m}"/><rect x="${x}" y="${y + h - 9}" width="${w}" height="3" fill="${m}"/>`;
      if (r < 0.52 && w > 13) return `<rect x="${x + 3}" y="${(y + h * 0.28).toFixed(1)}" width="${w - 6}" height="${Math.min(12, h * 0.22).toFixed(1)}" rx="1.5" fill="${m}"/>`;
      if (r < 0.68) return `<rect x="${x}" y="${y + 7}" width="${w}" height="5" fill="${m}"/>`;
      return "";
    };
    const book = (x, w, h, c) => `<rect x="${x.toFixed(1)}" y="${BASE - h}" width="${w}" height="${h}" rx="2" fill="${c}" stroke="${OL}" stroke-width="2"/>` + deco(+x.toFixed(1), BASE - h, w, h, c);
    let x = rand(-6, 6), last = "start", planted = false;
    while (x < width + 10) {
      // a run of upright books
      const n = 3 + Math.floor(R() * 7);
      for (let i = 0; i < n && x < width + 10; i++) {
        const tall = R() < 0.22, w = Math.round(tall ? rand(14, 22) : rand(8, 19)), h = Math.round(tall ? rand(54, 64) : rand(32, 54));
        out.push(book(x, w, h, colour()));
        x += w;
      }
      // then something that breaks the rhythm (never the same thing twice running; one plant at most)
      let k; do k = pick(["lean", "lean", "stack", "stack", "gap", "bookend", "plant"]); while (k === last || (k === "plant" && planted));
      last = k;
      if (k === "lean") {
        // leaning left against the last book: it rests on its bottom-left corner
        const w = Math.round(rand(10, 16)), h = Math.round(rand(40, 54)), a = rand(10, 18), rad = a * Math.PI / 180;
        const px = x + h * Math.sin(rad);
        out.push(`<g transform="rotate(${(-a).toFixed(1)} ${px.toFixed(1)} ${BASE})">${book(px, w, h, colour())}</g>`);
        x = px + w * Math.cos(rad) + rand(10, 26);
      } else if (k === "stack") {
        x += rand(4, 10);
        let y = BASE; const cnt = 2 + Math.floor(R() * 3), base = Math.round(rand(34, 46));
        for (let j = 0; j < cnt; j++) {
          const bw = base - Math.round(rand(0, 8)), th = Math.round(rand(6, 10)), off = Math.round(rand(-3, 3));
          out.push(`<rect x="${(x + off + (base - bw) / 2).toFixed(1)}" y="${y - th}" width="${bw}" height="${th}" rx="2" fill="${colour()}" stroke="${OL}" stroke-width="2"/>`);
          y -= th;
        }
        x += base + rand(4, 10);
      } else if (k === "gap") {
        x += rand(14, 30);
      } else if (k === "bookend") {
        const c = pick(["#3f7f7b", "#f2c66d", "#c9774f"]);
        out.push(`<path d="M${(x + 1).toFixed(1)} ${BASE} V${BASE - 30} a7 7 0 0 1 14 0 V${BASE} Z" fill="${c}" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>`);
        x += 16;
      } else {
        planted = true; x = Math.round(x + rand(8, 14));
        const p = (dx) => x + dx, b = (dy) => BASE - dy;
        out.push(`<path d="M${p(14)} ${b(18)} Q${p(4)} ${b(26)} ${p(2)} ${b(36)} Q${p(12)} ${b(32)} ${p(14)} ${b(18)} Z M${p(14)} ${b(18)} Q${p(22)} ${b(30)} ${p(28)} ${b(38)} Q${p(30)} ${b(26)} ${p(14)} ${b(18)} Z M${p(14)} ${b(18)} Q${p(13)} ${b(32)} ${p(16)} ${b(44)} Q${p(21)} ${b(32)} ${p(14)} ${b(18)} Z" fill="#8fcf6e" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/>
          <path d="M${p(4)} ${b(18)} H${p(24)} L${p(21)} ${BASE} H${p(7)} Z" fill="#e39a6a" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>`);
        x += 30;
      }
    }
    const plank = `<rect x="-4" y="${BASE}" width="${width + 8}" height="11" fill="#c99560" stroke="${OL}" stroke-width="2.5"/><rect x="-4" y="${BASE + 12}" width="${width + 8}" height="${SHELF_H - BASE - 12}" fill="#a97a4c"/>`;
    return `<svg class="shelf" viewBox="0 0 ${width} ${SHELF_H}" width="${width}" height="${SHELF_H}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${out.join("")}${plank}</svg>`;
  }

  window.ART = { NAME, TAG, host, tile, ornament, shelf };
})();
