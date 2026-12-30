/* Letters from friends: the drawings (Jaime, 2026-12-30). Each friend's own stationery, their envelope with its wax
 * seal or sticker, and the mailbox that stands beside the town notice board. All flat SVG in the house look: one
 * #7a4e32 outline, flat fills, no gradients, never pure white. Original designs, not copies of any game's art.
 * The stationery round Jaime approved ("no complaints", round 2) is the reference for Baba, Rosie, Mabel, Hazel,
 * Leelee and Capy; the other six follow the same recipe (a themed ground, a scatter, a writing panel, corner stamps).
 * The letter's words are HTML laid over the paper (js/letters.js), so they stay crisp and wrap on any phone; the
 * paper is drawn at the size the words need, in a fixed 380-unit width (PW) scaled to the page.
 * window.LETTERS_ART = { FRIENDS, paper(id, wPx, hPx), envelope(id), seal(id, size), mailbox(flagUp), inset(id) } */
(function () {
  "use strict";
  const O = "#7a4e32", SW = 1.6;
  let uid = 0;   // every clipPath gets its own id (the style guide's rule)
  const nid = (p) => `lt${p}${++uid}`;
  const at = (x, y, svg, rot = 0) => `<g transform="translate(${(+x).toFixed(1)},${(+y).toFixed(1)}) rotate(${rot})">${svg}</g>`;
  function rnd(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
  // a scatter over the ground, kept off the writing panel by avoid(x, y)
  function scatter(W, H, n, seed, fn, avoid) {
    const r = rnd(seed); let out = "", tries = 0;
    while (n > 0 && tries < 4000) { tries++; const x = r() * W, y = r() * H; if (avoid && avoid(x, y)) continue; out += at(x, y, fn(r), (r() * 60 - 30).toFixed(0)); n--; }
    return out;
  }
  const outside = (W, H, m) => (x, y) => x > m && x < W - m && y > m && y < H - m;
  function scallopRect(x, y, w, h, r) {
    const nx = Math.max(2, Math.round(w / (2 * r))), ny = Math.max(2, Math.round(h / (2 * r))), dx = w / nx, dy = h / ny;
    let p = `M${x} ${y}`;
    for (let i = 0; i < nx; i++) p += ` a${dx / 2} ${dx / 2} 0 0 1 ${dx} 0`;
    for (let i = 0; i < ny; i++) p += ` a${dy / 2} ${dy / 2} 0 0 1 0 ${dy}`;
    for (let i = 0; i < nx; i++) p += ` a${dx / 2} ${dx / 2} 0 0 1 ${-dx} 0`;
    for (let i = 0; i < ny; i++) p += ` a${dy / 2} ${dy / 2} 0 0 1 0 ${-dy}`;
    return p + "Z";
  }
  function scallopTop(x, y, w, h, r, rad = 10) {
    const n = Math.max(2, Math.round(w / (2 * r))), d = w / n; let p = `M${x} ${y}`;
    for (let i = 0; i < n; i++) p += ` a${d / 2} ${d / 2} 0 0 1 ${d} 0`;
    return p + ` L${x + w} ${y + h - rad} Q${x + w} ${y + h} ${x + w - rad} ${y + h} L${x + rad} ${y + h} Q${x} ${y + h} ${x} ${y + h - rad} Z`;
  }
  const sc = (s, body) => `<g transform="scale(${s})">${body}</g>`;

  // ---------- the motifs ----------
  const M = {
    star: (r = 5, f = "#f6d77a") => { let p = ""; for (let i = 0; i < 10; i++) { const a = Math.PI / 5 * i - Math.PI / 2, rr = i % 2 ? r * 0.48 : r; p += (i ? "L" : "M") + (Math.cos(a) * rr).toFixed(2) + " " + (Math.sin(a) * rr).toFixed(2); } return `<path d="${p}Z" fill="${f}" stroke="${O}" stroke-width="1.2" stroke-linejoin="round"/>`; },
    twinkle: (r = 4, f = "#fbecc0") => `<path d="M0 ${-r} Q0 0 ${r} 0 Q0 0 0 ${r} Q0 0 ${-r} 0 Q0 0 0 ${-r}Z" fill="${f}"/>`,
    dot: (r = 2, f) => `<circle r="${r}" fill="${f}"/>`,
    moon: (r = 16) => `<path d="M${r * 0.2} ${-r} A${r} ${r} 0 1 0 ${r * 0.95} ${r * 0.45} A${r * 0.8} ${r * 0.8} 0 1 1 ${r * 0.2} ${-r}Z" fill="#f6d77a" stroke="${O}" stroke-width="${SW}" stroke-linejoin="round"/>`,
    cloud: (s = 1, f = "#f7ecd6") => sc(s, `<path d="M-22 6 A9 9 0 0 1 -14 -6 A11 11 0 0 1 6 -10 A9 9 0 0 1 20 -2 A8 8 0 0 1 22 8 Z" fill="${f}" stroke="${O}" stroke-width="${SW / s}" stroke-linejoin="round"/>`),
    strawberry: (s = 1) => sc(s, `<path d="M0 9 C-9 4 -9 -5 -5 -6 C-3 -7 3 -7 5 -6 C9 -5 9 4 0 9Z" fill="#e2574c" stroke="${O}" stroke-width="${SW / s}" stroke-linejoin="round"/><path d="M-5 -6 L-2 -9 L0 -6 L2 -9 L5 -6 L0 -4Z" fill="#7cb46b" stroke="${O}" stroke-width="${1.2 / s}" stroke-linejoin="round"/><circle cx="-2.5" cy="-1" r=".8" fill="#fbe7a1"/><circle cx="2.5" cy="0" r=".8" fill="#fbe7a1"/><circle cx="0" cy="3.5" r=".8" fill="#fbe7a1"/>`),
    blossom: (s = 1, f = "#fbd9d6") => { let g = ""; for (let i = 0; i < 5; i++) { const a = i * 72 * Math.PI / 180; g += `<circle cx="${(Math.sin(a) * 4).toFixed(2)}" cy="${(-Math.cos(a) * 4).toFixed(2)}" r="3.4" fill="${f}" stroke="${O}" stroke-width="${1.1 / s}"/>`; } return sc(s, `${g}<circle r="2" fill="#f6d77a" stroke="${O}" stroke-width="${1 / s}"/>`); },
    petal: (s = 1, f = "#fde4e1") => sc(s, `<path d="M0 -5 C4 -3 4 3 0 5 C-4 3 -4 -3 0 -5Z" fill="${f}" stroke="${O}" stroke-width="${1 / s}"/>`),
    oak: (s = 1, f = "#d9893f") => sc(s, `<path d="M0 14 L0 9 C-4 9 -7 7 -6 4 C-10 4 -10 0 -7 -1 C-10 -3 -9 -7 -5 -6 C-6 -10 -3 -13 0 -14 C3 -13 6 -10 5 -6 C9 -7 10 -3 7 -1 C10 0 10 4 6 4 C7 7 4 9 0 9" fill="${f}" stroke="${O}" stroke-width="${SW / s}" stroke-linejoin="round"/><path d="M0 9 L0 -9" stroke="${O}" stroke-width="${1 / s}" fill="none"/>`),
    acorn: (s = 1) => sc(s, `<path d="M-6 -1 C-6 7 -2 11 0 12 C2 11 6 7 6 -1Z" fill="#d9a05b" stroke="${O}" stroke-width="${SW / s}" stroke-linejoin="round"/><path d="M-8 -1 C-8 -7 8 -7 8 -1 C8 1 -8 1 -8 -1Z" fill="#9a6a3f" stroke="${O}" stroke-width="${SW / s}"/><path d="M0 -6 L1 -9" stroke="${O}" stroke-width="${1.6 / s}" stroke-linecap="round"/>`),
    leaf: (s = 1, f = "#8fbf72") => sc(s, `<path d="M0 8 C-7 2 -6 -6 0 -9 C6 -6 7 2 0 8Z" fill="${f}" stroke="${O}" stroke-width="${1.3 / s}" stroke-linejoin="round"/><path d="M0 7 L0 -6" stroke="${O}" stroke-width="${0.9 / s}"/>`),
    bambooLeaf: (s = 1, f = "#7fb36a") => sc(s, `<path d="M0 0 C6 -3 16 -3 22 0 C16 3 6 3 0 0Z" fill="${f}" stroke="${O}" stroke-width="${1.2 / s}" stroke-linejoin="round"/>`),
    lilypad: (r = 14, f = "#8cc47a") => `<path d="M0 0 L${(r * 0.9).toFixed(1)} ${(-r * 0.42).toFixed(1)} A${r} ${r} 0 1 0 ${(r * 0.95).toFixed(1)} ${(r * 0.28).toFixed(1)} Z" fill="${f}" stroke="${O}" stroke-width="${SW}" stroke-linejoin="round"/><path d="M0 0 L${-r * 0.6} ${r * 0.3} M0 0 L${-r * 0.2} ${-r * 0.6}" stroke="#6ea95f" stroke-width="1.2"/>`,
    lotus: (s = 1) => sc(s, `<path d="M0 4 C-10 4 -12 -2 -12 -4 C-8 -4 -5 -2 -4 0 C-5 -6 -3 -10 0 -12 C3 -10 5 -6 4 0 C5 -2 8 -4 12 -4 C12 -2 10 4 0 4Z" fill="#f6b8c4" stroke="${O}" stroke-width="${SW / s}" stroke-linejoin="round"/>`),
    ripple: (w = 14) => `<path d="M${-w} 0 Q0 -5 ${w} 0" stroke="#e3f4f0" stroke-width="2" fill="none" stroke-linecap="round"/>`,
    bubble: (r = 3) => `<circle r="${r}" fill="none" stroke="#e3f4f0" stroke-width="1.4"/>`,
    yuzu: (s = 1) => sc(s, `<circle r="9" fill="#f6c94c" stroke="${O}" stroke-width="${SW / s}"/><path d="M0 -9 C2 -13 7 -13 9 -12 C6 -9 3 -9 0 -9Z" fill="#7cb46b" stroke="${O}" stroke-width="${1.2 / s}" stroke-linejoin="round"/><circle cx="-3" cy="-3" r="1.6" fill="#fbe39a"/>`),
    beetle: (s = 1, f = "#5f8f5a", sp) => sc(s, `<path d="M-3 -9 L-6 -13 M3 -9 L6 -13 M-7 -2 L-11 -4 M7 -2 L11 -4 M-7 3 L-11 4 M7 3 L11 4 M-6 7 L-9 10 M6 7 L9 10" stroke="${O}" stroke-width="${1.4 / s}" stroke-linecap="round"/><circle cy="-8" r="4" fill="#5a3a26" stroke="${O}" stroke-width="${1.2 / s}"/><ellipse cy="2" rx="8" ry="9.5" fill="${f}" stroke="${O}" stroke-width="${SW / s}"/><path d="M0 -7 L0 11" stroke="${O}" stroke-width="${1.1 / s}"/>${sp ? `<circle cx="-3.5" cy="0" r="1.6" fill="${sp}"/><circle cx="3.5" cy="4" r="1.6" fill="${sp}"/><circle cx="-3" cy="6" r="1.3" fill="${sp}"/><circle cx="3.5" cy="-2" r="1.2" fill="${sp}"/>` : '<ellipse cx="-3" cy="-2" rx="1.6" ry="2.6" fill="#8bbd84"/>'}`),
    stag: (s = 1) => sc(s, `<path d="M-3 -10 C-6 -14 -6 -18 -3 -20 M-5 -16 L-8 -16 M3 -10 C6 -14 6 -18 3 -20 M5 -16 L8 -16" stroke="${O}" stroke-width="${2 / s}" fill="none" stroke-linecap="round"/><path d="M-7 -2 L-11 -4 M7 -2 L11 -4 M-7 3 L-11 4 M7 3 L11 4 M-6 7 L-9 10 M6 7 L9 10" stroke="${O}" stroke-width="${1.4 / s}" stroke-linecap="round"/><circle cy="-8" r="4.2" fill="#6b3f2a" stroke="${O}" stroke-width="${1.2 / s}"/><ellipse cy="2" rx="8" ry="9.5" fill="#8a4b30" stroke="${O}" stroke-width="${SW / s}"/><path d="M0 -7 L0 11" stroke="${O}" stroke-width="${1.1 / s}"/><ellipse cx="-3" cy="-2" rx="1.6" ry="2.6" fill="#b06c48"/>`),
    snail: (s = 1) => sc(s, `<path d="M-14 6 L12 6 C15 6 16 2 14 0 L13 -6 M10 0 L9 -7" stroke="${O}" stroke-width="${1.4 / s}" fill="#e9cfa3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="-2" cy="-2" r="8" fill="#d7955c" stroke="${O}" stroke-width="${SW / s}"/><path d="M-2 -6 a4 4 0 1 1 -3.5 2 a2 2 0 1 1 2 2" stroke="${O}" stroke-width="${1.1 / s}" fill="none"/>`),
    clover: (s = 1, f = "#f4f0e0") => sc(s, `<circle cx="0" cy="-3" r="3" fill="${f}" stroke="${O}" stroke-width="${1 / s}"/><circle cx="-3" cy="1" r="3" fill="${f}" stroke="${O}" stroke-width="${1 / s}"/><circle cx="3" cy="1" r="3" fill="${f}" stroke="${O}" stroke-width="${1 / s}"/><circle r="1.4" fill="#f6d77a"/>`),
    tuft: (s = 1, f = "#79a964") => sc(s, `<path d="M-6 4 C-6 -2 -4 -5 -3 -6 C-3 -2 -2 1 0 4 C0 -3 1 -7 2 -8 C3 -3 3 1 4 4 C5 0 7 -3 8 -4 C8 0 7 3 6 4Z" fill="${f}" stroke="${O}" stroke-width="${1.1 / s}" stroke-linejoin="round"/>`),
    dumpling: (s = 1) => sc(s, `<path d="M-12 5 C-12 -6 12 -6 12 5 C6 8 -6 8 -12 5Z" fill="#fbf3e2" stroke="${O}" stroke-width="${SW / s}" stroke-linejoin="round"/><path d="M-4 -3 L-2 1 M0 -4 L0 0 M4 -3 L2 1" stroke="${O}" stroke-width="${1.1 / s}" stroke-linecap="round"/><circle cx="-5" cy="3" r="1.4" fill="#f3b7a6"/><circle cx="5" cy="3" r="1.4" fill="#f3b7a6"/>`),
    book: (w = 46, h = 10, f = "#c8553d") => `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="2" fill="${f}" stroke="${O}" stroke-width="${SW}"/><rect x="${w / 2 - 6}" y="${-h / 2 + 2}" width="4" height="${h - 4}" rx="1" fill="#f7ecd6"/>`,
    cup: (s = 1, f = "#f1b7a8") => sc(s, `<path d="M-10 -6 L10 -6 L8 8 C7 10 -7 10 -8 8 Z" fill="${f}" stroke="${O}" stroke-width="${SW / s}" stroke-linejoin="round"/><path d="M10 -3 C16 -3 16 5 9 5" fill="none" stroke="${O}" stroke-width="${SW / s}"/><ellipse cy="11" rx="14" ry="3" fill="#f7ecd6" stroke="${O}" stroke-width="${1.3 / s}"/><path d="M-3 -10 C-5 -13 -1 -15 -3 -18 M3 -10 C1 -13 5 -15 3 -18" stroke="#b8b2cf" stroke-width="${1.6 / s}" fill="none" stroke-linecap="round"/>`),
    // ---- the six new papers' motifs ----
    confetti: (r, f) => `<circle r="${r}" fill="${f}" stroke="${O}" stroke-width=".9"/>`,
    ball: (s = 1, f = "#f0745c", b = "#fbe7a1") => sc(s, `<circle r="7" fill="${f}" stroke="${O}" stroke-width="${SW / s}"/><path d="M-6.4 -2.8 C-2 -0.6 2 -0.6 6.4 -2.8" fill="none" stroke="${b}" stroke-width="${2.2 / s}" stroke-linecap="round"/>`),
    bell: (s = 1, f = "#f6d06a") => sc(s, `<circle r="7" fill="${f}" stroke="${O}" stroke-width="${SW / s}"/><path d="M-5 1.5 H5" stroke="${O}" stroke-width="${1.2 / s}" stroke-linecap="round"/><circle cy="4" r="1.5" fill="${O}"/><circle cx="-2.6" cy="-2.8" r="1.4" fill="#fbecc0"/>`),
    tent: (s = 1) => {   // a little big top: purposeful red-and-cream canvas panels, a pennant on top
      const pan = [-18, -9, 0, 9].map((x, i) => `<path d="M0 -14 L${x} 10 L${x + 9} 10 Z" fill="${i % 2 ? "#fbf1dc" : "#e8705e"}"/>`).join("");
      return sc(s, `<path d="M0 -14 V-24" stroke="${O}" stroke-width="${1.4 / s}"/><path d="M0 -24 L8 -21 L0 -18Z" fill="#7ec8c0" stroke="${O}" stroke-width="${1.1 / s}" stroke-linejoin="round"/>${pan}<path d="M0 -14 L-18 10 H18 Z" fill="none" stroke="${O}" stroke-width="${SW / s}" stroke-linejoin="round"/><path d="M-4 10 C-4 3 4 3 4 10" fill="#5a3a26" stroke="${O}" stroke-width="${1.2 / s}"/><path d="M-21 10 H21" stroke="${O}" stroke-width="${SW / s}" stroke-linecap="round"/>`);
    },
    sock: (s = 1, f = "#ee8079", t = "#fbf1dc", deco) => sc(s, `<path d="M-5 -12 H5 V3 C5 6 7 7 10 7 C13 7 14 9 14 11 C14 14 12 15 9 15 H-1 C-5 15 -5 12 -5 9 Z" fill="${f}" stroke="${O}" stroke-width="${SW / s}" stroke-linejoin="round"/><path d="M-5 -12 H5 V-8 H-5Z" fill="${t}" stroke="${O}" stroke-width="${1.2 / s}" stroke-linejoin="round"/><path d="M9.5 7.2 C12.5 7.5 14 9 14 11 C14 13.6 12.4 15 9.6 15 C10.6 12.6 10.6 9.6 9.5 7.2Z" fill="${t}"/>${deco === "dots" ? `<circle cx="-1" cy="-3" r="1.3" fill="${t}"/><circle cx="2" cy="2" r="1.3" fill="${t}"/><circle cx="-1.5" cy="7" r="1.3" fill="${t}"/>` : deco === "heart" ? `<path d="M0 2 C-4 -1 -3 -4 0 -2 C3 -4 4 -1 0 2Z" fill="${t}"/>` : ""}`),
    button: (s = 1, f = "#f6c94c") => sc(s, `<circle r="6" fill="${f}" stroke="${O}" stroke-width="${SW / s}"/><circle cx="-1.8" cy="-1.8" r="1" fill="${O}"/><circle cx="1.8" cy="-1.8" r="1" fill="${O}"/><circle cx="-1.8" cy="1.8" r="1" fill="${O}"/><circle cx="1.8" cy="1.8" r="1" fill="${O}"/>`),
    spool: (s = 1, f = "#8fc7e8") => sc(s, `<rect x="-9" y="-11" width="18" height="4" rx="1.5" fill="#d9a46c" stroke="${O}" stroke-width="${1.3 / s}"/><rect x="-9" y="7" width="18" height="4" rx="1.5" fill="#d9a46c" stroke="${O}" stroke-width="${1.3 / s}"/><rect x="-7" y="-7" width="14" height="14" fill="${f}" stroke="${O}" stroke-width="${1.3 / s}"/><path d="M-7 -3 L7 -5 M-7 2 L7 0" stroke="#6fa9cc" stroke-width="${1 / s}"/><path d="M7 3 C14 4 16 10 22 9" fill="none" stroke="${f}" stroke-width="${1.6 / s}" stroke-linecap="round"/>`),
    puff: (s = 1, f = "#fbf6ea") => sc(s, `<path d="M-16 5 A7 7 0 0 1 -10 -4 A9 9 0 0 1 5 -7 A7 7 0 0 1 15 0 A5 5 0 0 1 16 5 Z" fill="${f}" stroke="${O}" stroke-width="${1.3 / s}" stroke-linejoin="round"/>`),
    blimp: (s = 1) => sc(s, `<path d="M20 -2 L30 -11 L31 -1 L30 9 Z" fill="#f6c94c" stroke="${O}" stroke-width="${SW / s}" stroke-linejoin="round"/><ellipse cx="0" cy="-1" rx="27" ry="12" fill="#f08a6a" stroke="${O}" stroke-width="${SW / s}"/><path d="M-20 -6 C-8 -10 8 -10 18 -6" fill="none" stroke="#f7b89a" stroke-width="${2.4 / s}" stroke-linecap="round"/><path d="M-8 11 H8 L6 17 H-6Z" fill="#fbf1dc" stroke="${O}" stroke-width="${1.3 / s}" stroke-linejoin="round"/><circle cx="-2" cy="14" r="1.3" fill="${O}"/><circle cx="3" cy="14" r="1.3" fill="${O}"/>`),
    pool: (s = 1, f = "#f6c94c", n) => sc(s, `<circle r="8" fill="${f}" stroke="${O}" stroke-width="${SW / s}"/><circle cx="${n ? 0 : 0}" cy="0" r="${n ? 3.8 : 0}" fill="#fbf6ea"/>${n ? `<text x="0" y="2.4" text-anchor="middle" font-size="6.2" font-weight="800" fill="${O}" font-family="system-ui,sans-serif">${n}</text>` : ""}<circle cx="-3.6" cy="-4" r="1.5" fill="#fbf6ea" opacity=".8"/>`),
    chalk: (s = 1) => sc(s, `<path d="M-6 -3 L0 -6 L6 -3 L6 4 L0 7 L-6 4 Z" fill="#7fb8e0" stroke="${O}" stroke-width="${1.3 / s}" stroke-linejoin="round"/><path d="M-6 -3 L0 0 L6 -3 M0 0 V7" fill="none" stroke="${O}" stroke-width="${1 / s}"/>`),
    seed: (s = 1) => sc(s, `<path d="M0 -7 C4 -4 4 4 0 7 C-4 4 -4 -4 0 -7Z" fill="#5f5148" stroke="${O}" stroke-width="${1.2 / s}"/><path d="M-1.4 -4.6 C0 -2 0 2 -1.4 4.6 M1.4 -4.6 C2.8 -2 2.8 2 1.4 4.6" fill="none" stroke="#e9dcc2" stroke-width="${1 / s}" stroke-linecap="round"/>`),
    gear: (s = 1, f = "#e0b04a", teeth = 8) => { let p = ""; for (let i = 0; i < teeth * 2; i++) { const a = i / (teeth * 2) * Math.PI * 2, r = i % 2 ? 7 : 9.5; const a2 = a + Math.PI / teeth; p += (i ? "L" : "M") + (Math.cos(a) * r).toFixed(2) + " " + (Math.sin(a) * r).toFixed(2) + " L" + (Math.cos(a2) * r).toFixed(2) + " " + (Math.sin(a2) * r).toFixed(2); } return sc(s, `<path d="${p}Z" fill="${f}" stroke="${O}" stroke-width="${1.3 / s}" stroke-linejoin="round"/><circle r="2.8" fill="#fbf6ea" stroke="${O}" stroke-width="${1.2 / s}"/>`); },
    sunflower: (s = 1) => { let g = ""; for (let i = 0; i < 10; i++) { const a = i * 36; g += `<g transform="rotate(${a})"><path d="M0 -6 C3 -10 3 -14 0 -17 C-3 -14 -3 -10 0 -6Z" fill="#f6c94c" stroke="${O}" stroke-width="${1.1 / s}" stroke-linejoin="round"/></g>`; } return sc(s, `${g}<circle r="7" fill="#9a6a3f" stroke="${O}" stroke-width="${1.3 / s}"/><circle cx="-2" cy="-2" r="1" fill="#6b4a2a"/><circle cx="2" cy="1" r="1" fill="#6b4a2a"/><circle cx="-1" cy="3" r="1" fill="#6b4a2a"/>`); },
    crown: (s = 1) => sc(s, `<path d="M-14 6 L-16 -8 L-8 -1 L0 -12 L8 -1 L16 -8 L14 6 Z" fill="#f2c94c" stroke="${O}" stroke-width="${SW / s}" stroke-linejoin="round"/><rect x="-14" y="5" width="28" height="5" rx="1.5" fill="#e0b04a" stroke="${O}" stroke-width="${1.3 / s}"/><circle cy="1" r="2.6" fill="#ef7f8f" stroke="${O}" stroke-width="${1 / s}"/><circle cx="-16" cy="-8" r="1.8" fill="#fbecc0" stroke="${O}" stroke-width="${1 / s}"/><circle cx="16" cy="-8" r="1.8" fill="#fbecc0" stroke="${O}" stroke-width="${1 / s}"/><circle cy="-12" r="1.8" fill="#fbecc0" stroke="${O}" stroke-width="${1 / s}"/>`),
    pawn: (s = 1, f = "#f2c94c") => sc(s, `<circle cy="-7" r="4" fill="${f}" stroke="${O}" stroke-width="${1.3 / s}"/><path d="M-3 -3 L3 -3 L4.5 5 L-4.5 5 Z" fill="${f}" stroke="${O}" stroke-width="${1.3 / s}" stroke-linejoin="round"/><rect x="-7" y="5" width="14" height="4" rx="1.5" fill="${f}" stroke="${O}" stroke-width="${1.3 / s}"/>`),
    knight: (s = 1, f = "#f2c94c") => sc(s, `<path d="M-6 8 L-5 1 C-8 -2 -6 -8 -2 -11 L0 -15 L2 -11 C7 -10 9 -5 8 0 L4 -1 L3 2 L5 8 Z" fill="${f}" stroke="${O}" stroke-width="${1.4 / s}" stroke-linejoin="round"/><circle cx="1" cy="-7" r="1.1" fill="${O}"/><rect x="-9" y="8" width="17" height="4" rx="1.5" fill="${f}" stroke="${O}" stroke-width="${1.3 / s}"/>`),
    note: (s = 1, f = "#fbecc0") => sc(s, `<path d="M2 -10 V5" stroke="${f}" stroke-width="${2 / s}" stroke-linecap="round"/><path d="M2 -10 C6 -8 8 -6 8 -2" fill="none" stroke="${f}" stroke-width="${2 / s}" stroke-linecap="round"/><ellipse cx="-1.5" cy="5.5" rx="4" ry="3" fill="${f}" transform="rotate(-20 -1.5 5.5)"/>`),
    pizza: (s = 1) => sc(s, `<path d="M0 14 L-11 -8 C-4 -12 4 -12 11 -8 Z" fill="#f6d77a" stroke="${O}" stroke-width="${SW / s}" stroke-linejoin="round"/><path d="M-11 -8 C-4 -12 4 -12 11 -8 L12 -11 C4 -15 -4 -15 -12 -11 Z" fill="#d9a05b" stroke="${O}" stroke-width="${1.3 / s}" stroke-linejoin="round"/><circle cx="-3" cy="-4" r="2.4" fill="#e2574c"/><circle cx="3" cy="1" r="2.4" fill="#e2574c"/><circle cx="-1" cy="6" r="1.8" fill="#e2574c"/><circle cx="4" cy="-6" r="1.2" fill="#7cb46b"/>`),
    horseshoe: (s = 1, f = "#b9c3cf") => sc(s, `<path d="M-9 9 L-10 -1 C-10 -9 -5 -12 0 -12 C5 -12 10 -9 10 -1 L9 9 L4 9 L5 -1 C5 -5 3 -7 0 -7 C-3 -7 -5 -5 -5 -1 L-4 9 Z" fill="${f}" stroke="${O}" stroke-width="${SW / s}" stroke-linejoin="round"/><circle cx="-7.3" cy="2" r="1" fill="${O}"/><circle cx="7.3" cy="2" r="1" fill="${O}"/><circle cx="-6" cy="-6" r="1" fill="${O}"/><circle cx="6" cy="-6" r="1" fill="${O}"/>`),
    cactus: (s = 1) => sc(s, `<path d="M-3 12 V-10 C-3 -14 3 -14 3 -10 V12 Z M-3 2 H-7 C-9 2 -10 1 -10 -1 V-5 C-10 -8 -6 -8 -6 -5 V-2 H-3 M3 -1 H7 V-6 C7 -9 11 -9 11 -6 V0 C11 2 10 3 8 3 H3" fill="#8fbf72" stroke="${O}" stroke-width="${1.4 / s}" stroke-linejoin="round"/>`),
    sprig: (s = 1) => sc(s, `<path d="M0 8 V-6" stroke="${O}" stroke-width="${1.1 / s}"/><circle cy="-8" r="2.4" fill="#f6d77a" stroke="${O}" stroke-width="${1 / s}"/><path d="M0 2 C-4 1 -6 -2 -6 -4 C-3 -4 -1 -2 0 2Z M0 4 C4 3 6 0 6 -2 C3 -2 1 0 0 4Z" fill="#a8c98a" stroke="${O}" stroke-width="${1 / s}" stroke-linejoin="round"/>`),
    boot: (s = 1, f = "#c4794a", t = "#e8b04a") => sc(s, `<path d="M-6 -16 H6 L6 4 C10 4 16 5 17 9 L17 12 H-7 L-7 8 Z" fill="${f}" stroke="${O}" stroke-width="${SW / s}" stroke-linejoin="round"/><path d="M-7 12 H17" stroke="${O}" stroke-width="${SW / s}"/><rect x="-7" y="10" width="7" height="4" fill="#7a4e32"/><path d="M-6 -16 H6 V-12 H-6Z" fill="${t}" stroke="${O}" stroke-width="${1.2 / s}" stroke-linejoin="round"/><path d="M-3 -6 C0 -3 3 -6 0 -1 M-3 -6 C0 -9 3 -6 0 -1" fill="none" stroke="${t}" stroke-width="${1.3 / s}" stroke-linecap="round"/>`),
    bass: (s = 1) => sc(s, `<path d="M0 56 V64" stroke="${O}" stroke-width="${2 / s}" stroke-linecap="round"/><path d="M0 -14 C-8 -14 -14 -10 -14 -2 C-14 6 -10 9 -10 14 C-10 18 -20 24 -20 36 C-20 50 -10 56 0 56 C10 56 20 50 20 36 C20 24 10 18 10 14 C10 9 14 6 14 -2 C14 -10 8 -14 0 -14Z" fill="#c98a4e" stroke="${O}" stroke-width="${1.6 / s}" stroke-linejoin="round"/><path d="M-8 18 C-11 21 -5 25 -8 30 M8 18 C11 21 5 25 8 30" fill="none" stroke="#5a3a26" stroke-width="${1.5 / s}" stroke-linecap="round"/><path d="M-4 42 L4 42 L2.5 52 L-2.5 52 Z" fill="#5a3a26" stroke="${O}" stroke-width="${1 / s}" stroke-linejoin="round"/><rect x="-6" y="33" width="12" height="3" rx="1" fill="#e8c48a" stroke="${O}" stroke-width="${1 / s}"/><rect x="-2.6" y="-50" width="5.2" height="78" rx="2" fill="#a56a38" stroke="${O}" stroke-width="${1.1 / s}"/><path d="M-1 -48 V44 M1 -48 V44" stroke="#f2dfb0" stroke-width="${0.6 / s}"/><path d="M-2.6 -50 C-3 -55 -5 -58 -1 -61 C3 -63 5 -58 2 -57 C0 -56 1 -54 2.6 -50 Z" fill="#a56a38" stroke="${O}" stroke-width="${1.2 / s}" stroke-linejoin="round"/><path d="M-2.6 -46 H-5.5 M-2.6 -42 H-5.5 M2.6 -46 H5.5 M2.6 -42 H5.5" stroke="${O}" stroke-width="${1.4 / s}" stroke-linecap="round"/>`),
    bush: (s = 1) => sc(s, `<path d="M-9 4 A5 5 0 0 1 -6 -3 A6 6 0 0 1 5 -4 A5 5 0 0 1 9 4 Z" fill="#9fb08a" stroke="${O}" stroke-width="${1.2 / s}" stroke-linejoin="round"/>`),
    seedLie: (s = 1) => sc(s, `<path d="M-8 0 C-6 -4 4 -4 8 0 C4 4 -6 4 -8 0Z" fill="#f1e6cf" stroke="${O}" stroke-width="${1.2 / s}"/><path d="M-5 -1.6 C-1 -2.4 3 -2.4 6 -0.8 M-5 1.6 C-1 2.4 3 2.4 6 0.8" fill="none" stroke="#6b625a" stroke-width="${1.1 / s}" stroke-linecap="round"/>`),
    path: (d, w = 8) => `<path d="${d}" fill="none" stroke="${O}" stroke-width="${w + 3}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#f3d4a4" stroke-width="${w}" stroke-linecap="round"/>`,
    hoof: (s = 1) => sc(s, `<ellipse cx="-2" cy="0" rx="1.6" ry="2.2" fill="#c98a5e"/><ellipse cx="2" cy="0" rx="1.6" ry="2.2" fill="#c98a5e"/>`),
    bandana: (s = 1) => sc(s, `<path d="M-18 -12 L18 -12 L0 14 Z" fill="#e2574c" stroke="${O}" stroke-width="${SW / s}" stroke-linejoin="round"/><circle cx="-8" cy="-7" r="1.4" fill="#fbe4c8"/><circle cx="4" cy="-7" r="1.4" fill="#fbe4c8"/><circle cx="-2" cy="0" r="1.4" fill="#fbe4c8"/><circle cx="10" cy="-6" r="1.2" fill="#fbe4c8"/><circle cx="0" cy="7" r="1.2" fill="#fbe4c8"/>`),
    post: (s = 1) => sc(s, `<rect x="-2" y="-16" width="4" height="22" fill="#b07a4a" stroke="${O}" stroke-width="${1.3 / s}"/><path d="M-1 -16 H14 L17 -12 L14 -8 H-1Z" fill="#e8c48a" stroke="${O}" stroke-width="${1.3 / s}" stroke-linejoin="round"/>`),
  };

  // ---------- the twelve papers ----------
  // Each paper is drawn in PW units across. ins: the writing panel's edges from the paper's edge (units);
  // pad: the words' room inside the panel (units). line: the dotted lines' colour. min: the least height/width.
  const PW = 380;
  const box = (W, H, ins) => ({ x: ins[3], y: ins[0], w: W - ins[1] - ins[3], h: H - ins[0] - ins[2] });
  const frame = (W, H, fill) => `<rect width="${W}" height="${H}" rx="18" fill="${fill}"/>`;
  const F = {};

  F.baba = { name: "Baba", line: "#b8b2cf", ins: [58, 26, 26, 26], pad: [32, 22, 54, 22], min: 1.18,
    env: { body: "#4a5a86", flap: "#3d4a72", liner: (r) => r() < 0.5 ? M.star(2.6 + r() * 1.4, "#f6d77a") : M.dot(1.4, "#c9d2ec"), seal: "wax", col: "#c8553d", motif: () => M.star(7, "#f2a08f") },
    bg: (W, H) => frame(W, H, "#3d4a72") + scatter(W, H, Math.round(W * H / 3600), 7, (r) => r() < 0.35 ? M.star(3 + r() * 2.5) : (r() < 0.5 ? M.twinkle(3 + r() * 2) : M.dot(1.4, "#c9d2ec")), (x, y) => x > 22 && x < W - 22 && y > 50 && y < H - 20) +
      at(W - 40, 30, M.moon(16)) + at(64, 28, M.cloud(0.85, "#e9e2f2")) + at(W * 0.56, 24, M.cloud(0.58, "#e9e2f2")),
    panel: (W, H, b) => `<path d="${scallopTop(b.x, b.y, b.w, b.h, 14, 14)}" fill="#f7eedb" stroke="${O}" stroke-width="2"/>`,
    over: (W, H, b) => at(b.x + 44, b.y + b.h - 20, `${at(0, 8, M.book(58, 12, "#c8553d"))}${at(4, -4, M.book(50, 11, "#6f8fbf"))}${at(-3, -15, M.book(54, 11, "#e9b44c"))}`) + at(b.x + b.w - 32, b.y + b.h - 26, M.cup(1.15, "#f1b7a8")) };

  F.rosie = { name: "Rosie", line: "#e8a7a1", ins: [30, 30, 30, 30], pad: [36, 26, 48, 26], min: 1.18,
    env: { body: "#f4c6c1", flap: "#eeb3ad", liner: (r) => r() < 0.5 ? M.strawberry(0.6) : M.petal(0.8), seal: "sticker", col: "#fdf3e6", motif: () => M.strawberry(1.15) },
    bg: (W, H) => frame(W, H, "#f6cbc6") + scatter(W, H, Math.round(W * H / 3300), 11, (r) => r() < 0.45 ? M.strawberry(0.75 + r() * 0.35) : (r() < 0.5 ? M.petal(0.9 + r() * 0.4) : M.blossom(0.6, "#fde7e4")), outside(W, H, 26)),
    panel: (W, H, b) => {
      let d = ""; const n = Math.round((b.w - 24) / 11), m = Math.round((b.h - 24) / 11);
      for (let i = 0; i <= n; i++) { const x = b.x + 12 + i * (b.w - 24) / n; d += `<circle cx="${x.toFixed(1)}" cy="${b.y + 12}" r="1.6" fill="#f0a9a3"/><circle cx="${x.toFixed(1)}" cy="${b.y + b.h - 12}" r="1.6" fill="#f0a9a3"/>`; }
      for (let i = 1; i < m; i++) { const y = b.y + 12 + i * (b.h - 24) / m; d += `<circle cx="${b.x + 12}" cy="${y.toFixed(1)}" r="1.6" fill="#f0a9a3"/><circle cx="${b.x + b.w - 12}" cy="${y.toFixed(1)}" r="1.6" fill="#f0a9a3"/>`; }
      return `<path d="${scallopRect(b.x, b.y, b.w, b.h, 8)}" fill="#fdf3e6" stroke="${O}" stroke-width="2"/>` + d;
    },
    over: (W, H, b) => at(b.x + b.w - 26, b.y + b.h - 22, `${at(-14, 4, M.strawberry(1.3), -15)}${at(10, -2, M.strawberry(1.5), 10)}${at(-2, -18, M.leaf(1, "#7cb46b"), 20)}`) + at(b.x + 4, b.y + 6, M.blossom(1.2, "#fde7e4")) };

  F.mabel = { name: "Mabel", line: "#a8c693", ins: [28, 28, 28, 28], pad: [44, 26, 50, 26], min: 1.18,
    env: { body: "#b5d39f", flap: "#a3c68b", liner: (r) => r() < 0.5 ? M.clover(0.7) : M.leaf(0.6, "#7fae68"), seal: "wax", col: "#5f8f5a", motif: () => M.beetle(0.6, "#8bbd84") },
    bg: (W, H) => frame(W, H, "#a9cc94") + scatter(W, H, Math.round(W * H / 2700), 23, (r) => r() < 0.4 ? M.tuft(0.9 + r() * 0.3) : (r() < 0.55 ? M.clover(0.8 + r() * 0.3, r() < 0.5 ? "#f4f0e0" : "#f6c9d0") : M.leaf(0.8, "#8fbf72")), outside(W, H, 26)),
    panel: (W, H, b) => `<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="20" fill="#f4f3e2" stroke="${O}" stroke-width="2"/><rect x="${b.x + 8}" y="${b.y + 8}" width="${b.w - 16}" height="${b.h - 16}" rx="14" fill="none" stroke="#b9d3a4" stroke-width="1.6" stroke-dasharray="5 5"/>`,
    over: (W, H, b) => at(b.x + 8, b.y + 12, M.stag(1.4), -30) + at(b.x + b.w - 6, b.y + 8, M.beetle(1.25, "#e2574c", "#5a3a26"), 25) + at(b.x + b.w - 70, b.y + b.h + 2, M.snail(1.2)) + at(b.x + 26, b.y + b.h - 4, M.clover(1.4)) + at(b.x + 46, b.y + b.h, M.tuft(1.4)) };

  F.hazel = { name: "Hazel", line: "#dcb873", ins: [30, 30, 30, 30], pad: [40, 26, 46, 26], min: 1.18,
    env: { body: "#ecc27a", flap: "#e2b066", liner: (r) => r() < 0.5 ? M.acorn(0.55) : M.oak(0.5, ["#d9893f", "#c8553d", "#e9b44c"][Math.floor(r() * 3)]), seal: "sticker", col: "#fbf1d4", motif: () => M.acorn(1) },
    bg: (W, H) => { const cols = ["#d9893f", "#c8553d", "#e9b44c", "#b5793e"]; return frame(W, H, "#efb866") + scatter(W, H, Math.round(W * H / 3500), 5, (r) => r() < 0.65 ? M.oak(0.75 + r() * 0.35, cols[Math.floor(r() * 4)]) : M.acorn(0.8), outside(W, H, 28)); },
    panel: (W, H, b) => `<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="16" fill="#fbf1d4" stroke="${O}" stroke-width="2"/>`,
    over: (W, H, b) => at(b.x + 6, b.y + 6, `${at(0, 0, M.oak(1.7, "#c8553d"), -40)}${at(26, -6, M.oak(1.4, "#e9b44c"), 20)}${at(12, 19, M.acorn(1.2), -10)}`) + at(b.x + b.w - 8, b.y + b.h - 6, `${at(0, 0, M.oak(1.7, "#d9893f"), 140)}${at(-28, 8, M.oak(1.3, "#c8553d"), 200)}${at(-10, -21, M.acorn(1.2), 15)}`) };

  F.leelee = { name: "Leelee", line: "#9cc7ab", ins: [22, 46, 22, 46], pad: [30, 16, 64, 16], min: 1.25,
    env: { body: "#c7e3cd", flap: "#b4d7bc", liner: (r) => r() < 0.6 ? M.bambooLeaf(0.6) : M.dot(2, "#9cc7ab"), seal: "sticker", col: "#fbf3e2", motif: () => `${at(0, 4, M.dumpling(0.82))}<path d="M-4 -5 C-6 -8 -2 -9 -4 -12 M3 -5 C1 -8 5 -9 3 -12" fill="none" stroke="#b9a58e" stroke-width="1.3" stroke-linecap="round"/>` },
    bg: (W, H) => {
      let b = "";
      [[16, 0], [34, 40], [W - 16, 10], [W - 34, 50]].forEach(([x, o], k) => { const w = 10; b += `<rect x="${x - w / 2}" y="-4" width="${w}" height="${H + 8}" fill="${k % 2 ? "#9fcd8c" : "#86bd74"}" stroke="${O}" stroke-width="1.6"/>`; for (let y = o; y < H; y += 70) b += `<rect x="${x - w / 2 - 1.5}" y="${y}" width="${w + 3}" height="4" rx="2" fill="#6ea95f" stroke="${O}" stroke-width="1.2"/>`; });
      const leaves = [[40, 60, -30], [30, H * 0.45, 200], [W - 30, H * 0.3, -150], [W - 40, H * 0.75, 20], [44, H - 50, -25]].map(([x, y, a]) => at(x, y, M.bambooLeaf(1.05), a)).join("");
      return frame(W, H, "#cfe7d4") + scatter(W, H, Math.round(W * H / 6000), 3, (r) => M.bambooLeaf(0.8 + r() * 0.3, r() < 0.5 ? "#7fb36a" : "#a5cf8f"), (x, y) => x > 44 && x < W - 44 && y > 18 && y < H - 18) + b + leaves;
    },
    panel: (W, H, b) => `<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="18" fill="#f8f4e8" stroke="${O}" stroke-width="2"/>`,
    over: (W, H, b) => at(b.x + b.w - 66, b.y + b.h - 22, `<ellipse cx="0" cy="12" rx="32" ry="7.5" fill="#c99a62" stroke="${O}" stroke-width="${SW}"/><rect x="-32" y="-4" width="64" height="16" fill="#d8ab72" stroke="${O}" stroke-width="${SW}"/><path d="M-32 4 L32 4" stroke="${O}" stroke-width="1"/>${at(-13, -6, M.dumpling(0.95))}${at(12, -7, M.dumpling(0.95))}<g transform="translate(38,-19) rotate(28)"><ellipse rx="28" ry="6.5" fill="#e2bb82" stroke="${O}" stroke-width="${SW}"/><circle cy="-6.5" r="3.8" fill="#c99a62" stroke="${O}" stroke-width="1.3"/></g>`) };

  F.capy = { name: "Capy", line: "#86c4bf", ins: [34, 34, 34, 34], pad: [38, 24, 46, 24], min: 1.18,
    env: { body: "#9fd4d0", flap: "#8cc8c4", liner: (r) => r() < 0.5 ? M.lilypad(5) : M.bubble(2.5), seal: "sticker", col: "#fdf6e2", motif: () => M.yuzu(1) },
    bg: (W, H) => frame(W, H, "#8fcfcb") + scatter(W, H, Math.round(W * H / 3600), 17, (r) => r() < 0.5 ? M.ripple(10 + r() * 8) : M.bubble(2 + r() * 2.5), outside(W, H, 30)),
    panel: (W, H, b) => `<path d="${scallopRect(b.x, b.y, b.w, b.h, 10)}" fill="#eff8f1" stroke="${O}" stroke-width="2"/>`,
    over: (W, H, b) => at(30, 30, M.lilypad(19), 20) + at(62, 20, M.lotus(1.05)) + at(20, H * 0.62, M.lilypad(13), 160) + at(W - 28, 60, M.lilypad(15), -60) + at(W - 28, H - 30, M.lilypad(21), 110) + at(W - 44, H - 42, M.lotus(1.25)) + at(W * 0.62, H - 16, M.lilypad(11), 40) + at(40, H - 28, M.yuzu(1.45)) };

  F.jingles = { name: "Jingles", line: "#e9a08f", ins: [40, 28, 30, 28], pad: [40, 24, 58, 24], min: 1.18,
    env: { body: "#f6dd94", flap: "#efcf7a", liner: (r) => M.confetti(1.6 + r() * 1.4, ["#f0745c", "#7ec8c0", "#8fb8e8", "#fbf1dc"][Math.floor(r() * 4)]), seal: "wax", col: "#e8705e", motif: () => M.bell(1.05, "#f6d06a") },
    bg: (W, H) => {
      const cols = ["#f0745c", "#7ec8c0", "#8fb8e8", "#fbf1dc", "#f6b8c4"];
      let flags = ""; const n = Math.round((W - 30) / 26), dx = (W - 30) / n;
      let rope = `M15 12`; for (let i = 0; i < n; i++) rope += ` Q${15 + dx * (i + 0.5)} 20 ${15 + dx * (i + 1)} 12`;
      for (let i = 0; i < n; i++) { const x = 15 + dx * (i + 0.5); flags += `<path d="M${x - 8} 15 L${x + 8} 15 L${x} 30 Z" fill="${cols[i % cols.length]}" stroke="${O}" stroke-width="1.3" stroke-linejoin="round"/>`; }
      return frame(W, H, "#f8e3a6") + scatter(W, H, Math.round(W * H / 4400), 29, (r) => r() < 0.75 ? M.confetti(1.8 + r() * 1.8, cols[Math.floor(r() * 5)]) : M.star(3 + r() * 1.5, "#fbf1dc"), (x, y) => (x > 22 && x < W - 22 && y > 34 && y < H - 22) || y < 34) +
        `<path d="${rope}" fill="none" stroke="${O}" stroke-width="1.6"/>` + flags;
    },
    panel: (W, H, b) => `<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="18" fill="#fdf4e2" stroke="${O}" stroke-width="2"/><rect x="${b.x + 7}" y="${b.y + 7}" width="${b.w - 14}" height="${b.h - 14}" rx="13" fill="none" stroke="#f3c5b8" stroke-width="1.6"/>`,
    over: (W, H, b) => at(b.x + b.w - 34, b.y + b.h - 22, M.tent(1.55)) + at(b.x + 22, b.y + b.h - 16, M.ball(1.25, "#7ec8c0")) + at(b.x + 42, b.y + b.h - 34, M.ball(1.15, "#f0745c")) + at(b.x + 60, b.y + b.h - 14, M.ball(1.2, "#8fb8e8")) };

  F.tumble = { name: "Tumble", line: "#bba7d6", ins: [32, 30, 30, 30], pad: [40, 24, 54, 24], min: 1.18,
    env: { body: "#cdbde3", flap: "#bfadda", liner: (r) => r() < 0.55 ? M.sock(0.42, ["#ee8079", "#8fd3bd", "#ebb54a", "#6f9fd8"][Math.floor(r() * 4)]) : M.button(0.5, "#fbf1dc"), seal: "sticker", col: "#fbf3e2", motif: () => at(-2, -1, M.sock(0.95, "#6f9fd8", "#fbf1dc", "heart"), 12) },
    bg: (W, H) => {
      const cols = ["#ee8079", "#8fd3bd", "#ebb54a", "#6f9fd8", "#f6b8c4"], decos = ["dots", "heart", "", "dots"];
      return frame(W, H, "#c9b8de") + scatter(W, H, Math.round(W * H / 4200), 13, (r) => r() < 0.7 ? M.sock(0.75 + r() * 0.2, cols[Math.floor(r() * 5)], "#fbf1dc", decos[Math.floor(r() * 4)]) : M.button(0.9, ["#f6c94c", "#fbf1dc", "#8fd3bd"][Math.floor(r() * 3)]), outside(W, H, 26));
    },
    panel: (W, H, b) => `<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="14" fill="#fbf4e6" stroke="${O}" stroke-width="2"/><rect x="${b.x + 7}" y="${b.y + 7}" width="${b.w - 14}" height="${b.h - 14}" rx="9" fill="none" stroke="#c9b8de" stroke-width="1.6" stroke-dasharray="6 4"/>`,
    over: (W, H, b) => at(b.x + 14, b.y + 6, M.sock(1.5, "#ee8079", "#fbf1dc", "dots"), -28) + at(b.x + 40, b.y + 2, M.sock(1.3, "#8fd3bd", "#f6c94c", "heart"), 18) + at(b.x + b.w - 30, b.y + b.h - 22, M.spool(1.25, "#8fc7e8")) + at(b.x + b.w - 64, b.y + b.h - 10, M.button(1.25, "#f6c94c")) + at(b.x + b.w - 8, b.y + 10, M.button(1.1, "#8fd3bd")) };

  F.pepper = { name: "Pepper", line: "#9cc3e3", ins: [50, 28, 58, 28], pad: [34, 24, 30, 24], min: 1.18,
    env: { body: "#a9d1ee", flap: "#97c4e6", liner: (r) => r() < 0.6 ? M.puff(0.4) : M.dot(1.6, "#fbf6ea"), seal: "sticker", col: "#fbf6ea", motif: () => M.pool(1.5, "#4f5a86", 8) },
    bg: (W, H) => {
      // the sky with her blimp, and along the bottom the parlour table: a wooden rail, green felt and its pockets
      const t = H - 48;
      return frame(W, H, "#a5cff0") + scatter(W, H, Math.round(W * H / 10400), 31, (r) => r() < 0.7 ? M.puff(0.7 + r() * 0.4) : M.dot(1.8, "#fbf6ea"), (x, y) => (x > 24 && x < W - 24 && y > 24) || y > t - 14) +
        at(W - 112, 22, `<path d="M0 0 L-16 -5 L-16 5 Z" fill="#f6c94c" stroke="${O}" stroke-width="1.3" stroke-linejoin="round"/>`) + at(W - 72, 26, M.blimp(1.05), -6) + at(46, 26, M.puff(1.1)) +
        `<rect x="-2" y="${t}" width="${W + 4}" height="10" fill="#b07a4a" stroke="${O}" stroke-width="1.8"/><rect x="-2" y="${t + 10}" width="${W + 4}" height="${H - t}" fill="#7fb38a" stroke="${O}" stroke-width="1.8"/>` +
        [[18, t + 10], [W / 2, t + 10], [W - 18, t + 10]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="#5a3a26" stroke="${O}" stroke-width="1.6"/>`).join("") +
        (() => { const x0 = W * 0.08, y0 = H - 4, x1 = W * 0.46, y1 = t + 20, L = (u) => [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u];
          const [bx, by] = L(0.3), [fx, fy] = L(0.94);
          return `<path d="M${x0} ${y0} L${x1} ${y1}" stroke="${O}" stroke-width="5.5" stroke-linecap="round"/><path d="M${x0} ${y0} L${x1} ${y1}" stroke="#e0bd82" stroke-width="3" stroke-linecap="round"/><path d="M${x0} ${y0} L${bx} ${by}" stroke="#9a6a3f" stroke-width="3" stroke-linecap="round"/><path d="M${fx} ${fy} L${x1} ${y1}" stroke="#fbf1dc" stroke-width="3"/><circle cx="${x1}" cy="${y1}" r="2.2" fill="#7fb8e0" stroke="${O}" stroke-width="1.1"/>`; })() + at(W * 0.53, t + 17, M.pool(1.1, "#fbf6ea")) +
        at(W * 0.62, t + 26, M.pool(1.1, "#f6c94c", 1)) + at(W * 0.7, t + 33, M.pool(1.1, "#e2574c", 3)) + at(W * 0.78, t + 25, M.pool(1.1, "#4f5a86", 8));
    },
    panel: (W, H, b) => `<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="16" fill="#fbf6ea" stroke="${O}" stroke-width="2"/><rect x="${b.x + 6}" y="${b.y + 6}" width="${b.w - 12}" height="${b.h - 12}" rx="11" fill="none" stroke="#bcd9ef" stroke-width="1.6"/>`,
    over: (W, H, b) => at(b.x + b.w - 22, b.y + b.h - 18, M.chalk(1.5)) + at(b.x + 4, b.y + 6, M.puff(0.9)) };

  F.hazel.env.motif = F.hazel.env.motif;   // (kept: the acorn sticker)

  F.cheese = { name: "Cheese", line: "#9cc7d6", ins: [36, 36, 36, 36], pad: [36, 22, 52, 22], min: 1.18,
    env: { body: "#bfe0e6", flap: "#acd5dd", liner: (r) => r() < 0.6 ? M.seed(0.5) : M.gear(0.42, "#e0b04a"), seal: "wax", col: "#e0b04a", motif: () => M.sunflower(0.6) },
    bg: (W, H) => {
      // a play tube runs all the way round the writing panel, with its joints
      const t = 16, x = 14, y = 14, w = W - 28, h = H - 28;
      let joints = ""; const nx = Math.max(2, Math.round(w / 90)), ny = Math.max(2, Math.round(h / 90));
      for (let i = 1; i < nx; i++) { const jx = x + i * w / nx; joints += `<rect x="${jx - 3}" y="${y - t / 2 - 2}" width="6" height="${t + 4}" rx="2" fill="#f6d77a" stroke="${O}" stroke-width="1.3"/><rect x="${jx - 3}" y="${y + h - t / 2 - 2}" width="6" height="${t + 4}" rx="2" fill="#f6d77a" stroke="${O}" stroke-width="1.3"/>`; }
      for (let i = 1; i < ny; i++) { const jy = y + i * h / ny; joints += `<rect x="${x - t / 2 - 2}" y="${jy - 3}" width="${t + 4}" height="6" rx="2" fill="#f6d77a" stroke="${O}" stroke-width="1.3"/><rect x="${x + w - t / 2 - 2}" y="${jy - 3}" width="${t + 4}" height="6" rx="2" fill="#f6d77a" stroke="${O}" stroke-width="1.3"/>`; }
      const elbows = [[x, y, 45], [x + w, y, 135], [x + w, y + h, 225], [x, y + h, 315]].map(([cx, cy, a]) => { const ix = cx + (cx === x ? 6.4 : -6.4), iy = cy + (cy === y ? 6.4 : -6.4); return `<rect x="${ix - 3}" y="${iy - t / 2 - 2}" width="6" height="${t + 4}" rx="2" fill="#f6d77a" stroke="${O}" stroke-width="1.3" transform="rotate(${a} ${ix} ${iy})"/>`; }).join("");
      joints += elbows;
      return frame(W, H, "#cfe7ec") + at(30, H - 32, M.gear(2.6, "#e0b04a", 10)) + scatter(W, H, Math.round(W * H / 3600), 41, (r) => r() < 0.6 ? M.seed(0.7 + r() * 0.3) : M.gear(0.6 + r() * 0.3, r() < 0.5 ? "#e0b04a" : "#cfd6dc"), outside(W, H, 24)) +
        `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="22" fill="none" stroke="${O}" stroke-width="${t + 3}"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="22" fill="none" stroke="#a9d6e8" stroke-width="${t - 1}"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="22" fill="none" stroke="#d3ecf5" stroke-width="3" transform="translate(-3 -3)" opacity=".9"/>` + joints;
    },
    panel: (W, H, b) => `<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="14" fill="#fbf6e6" stroke="${O}" stroke-width="2"/>`,
    over: (W, H, b) => at(b.x + 4, b.y + 4, M.sunflower(1.15)) + at(b.x + b.w - 26, b.y + b.h - 20, M.gear(1.6, "#e0b04a", 9)) + at(b.x + b.w - 50, b.y + b.h - 8, M.gear(1.05, "#cfd6dc", 7)) + [[0, 0, -10], [17, 2, 14], [8, -7, -4], [26, -5, 30]].map(([dx, dy, a]) => at(b.x + 26 + dx, b.y + b.h - 12 + dy, M.seedLie(1.1), a)).join("") };

  F.lion = { name: "Lion", line: "#d9bf7a", ins: [44, 28, 30, 28], pad: [38, 24, 58, 24], min: 1.18,
    env: { body: "#8f7bb8", flap: "#7f6aa8", liner: (r) => r() < 0.5 ? M.pawn(0.55, "#f2c94c") : M.note(0.6, "#fbecc0"), seal: "wax", col: "#e0b04a", motif: () => at(0, 1, M.crown(0.52)) },
    bg: (W, H) => frame(W, H, "#7f6aa8") + scatter(W, H, Math.round(W * H / 5200), 19, (r) => { const k = r(); return k < 0.28 ? M.pawn(0.75, "#e9c46a") : k < 0.36 ? M.knight(0.7, "#e9c46a") : k < 0.75 ? M.note(0.85 + r() * 0.3, "#d9cdf0") : M.dot(1.5, "#b7a8dc"); }, (x, y) => x > 22 && x < W - 22 && y > 38 && y < H - 22) +
      at(W / 2, 22, M.crown(1.05)),
    panel: (W, H, b) => `<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="14" fill="#fbf3e2" stroke="${O}" stroke-width="2"/><rect x="${b.x + 6}" y="${b.y + 6}" width="${b.w - 12}" height="${b.h - 12}" rx="10" fill="none" stroke="#e0b04a" stroke-width="2"/><rect x="${b.x + 11}" y="${b.y + 11}" width="${b.w - 22}" height="${b.h - 22}" rx="7" fill="none" stroke="#efd99a" stroke-width="1.2"/>`,
    over: (W, H, b) => at(b.x + b.w + 2, b.y + b.h * 0.5, M.bass(1.25), 6) + at(b.x + b.w - 30, b.y + b.h - 22, M.knight(1.5, "#e9c46a")) + at(b.x + b.w - 54, b.y + b.h - 16, M.pawn(1.2, "#e9c46a")) + at(b.x + 28, b.y + b.h - 22, M.pizza(1.25), -20) };

  F.blueberry = { name: "Blueberry", line: "#e3a98a", ins: [28, 28, 74, 28], pad: [38, 24, 30, 24], min: 1.18,
    env: { body: "#f4c29a", flap: "#eeb184", liner: (r) => r() < 0.5 ? M.horseshoe(0.45) : M.dot(1.6, "#fbe4c8"), seal: "sticker", col: "#fbf1e0", motif: () => M.horseshoe(0.95) },
    bg: (W, H) => {
      // a western evening: a low sun, flat mesas along the bottom, a cactus or two (no gradients: flat bands)
      const g = H - 56;
      const pts = [[10, H - 4], [W * 0.18, H - 9], [W * 0.34, H - 17], [W * 0.5, H - 20], [W * 0.64, H - 23], [W * 0.78, H - 31], [W - 44, H - 38]];
      let trail = `M${pts[0][0]} ${pts[0][1]}`; for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; trail += ` Q${x0 + (x1 - x0) * 0.5} ${y0 + 3} ${x1} ${y1}`; }
      let hooves = ""; for (let i = 1; i < pts.length - 1; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1]; hooves += at(x0 + (x1 - x0) * 0.25, y0 + (y1 - y0) * 0.25 + 1, M.hoof(1.1), -10) + at(x0 + (x1 - x0) * 0.7, y0 + (y1 - y0) * 0.7 + 1, M.hoof(1.1), -10); }
      return frame(W, H, "#f6c79c") + `<path d="M${W * 0.12} ${g - 6} L${W * 0.2} ${g - 40} L${W * 0.34} ${g - 40} L${W * 0.42} ${g - 6} Z" fill="#eeb489" stroke="${O}" stroke-width="1.4" stroke-linejoin="round"/>` +
        scatter(W, H, Math.round(W * H / 9000), 37, (r) => M.bush(0.8 + r() * 0.3), (x, y) => (x > 22 && x < W - 22) || y > g - 40) +
        `<circle cx="${W * 0.5}" cy="${g + 2}" r="46" fill="#f8dc8c" stroke="${O}" stroke-width="1.6"/>` +
        `<path d="M0 ${g + 4} L0 ${g - 18} L30 ${g - 18} L44 ${g - 4} L${W * 0.36} ${g - 4} L${W * 0.36 + 10} ${g - 26} L${W * 0.36 + 60} ${g - 26} L${W * 0.36 + 72} ${g - 4} L${W - 70} ${g - 4} L${W - 58} ${g - 30} L${W} ${g - 30} L${W} ${H} L0 ${H} Z" fill="#df9168" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>` +
        `<path d="M0 ${g + 14} C${W * 0.25} ${g + 6} ${W * 0.6} ${g + 20} ${W} ${g + 10} L${W} ${H} L0 ${H} Z" fill="#c97a55" stroke="${O}" stroke-width="1.6"/>` +
        M.path(trail, 7) + hooves + at(W - 40, H - 44, M.post(1.3)) + at(W - 40, H - 56, M.bandana(0.5), 10) +
        at(28, H - 30, M.cactus(1.2)) + at(W - 18, H - 16, M.cactus(0.95)) + at(W * 0.46, H - 6, M.tuft(1.1, "#a8c98a"));
    },
    panel: (W, H, b) => `<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="16" fill="#fdf3e4" stroke="${O}" stroke-width="2"/><rect x="${b.x + 7}" y="${b.y + 7}" width="${b.w - 14}" height="${b.h - 14}" rx="11" fill="none" stroke="#d9a47c" stroke-width="2" stroke-dasharray="7 3.5" stroke-linecap="round"/>`,
    over: (W, H, b) => at(b.x + 10, b.y + 8, M.horseshoe(1.3), -18) + at(b.x + b.w - 30, b.y + b.h - 14, `${at(-12, 0, M.boot(1.05, "#c4794a", "#e8b04a"))}${at(10, 3, M.boot(1.05, "#b56a3f", "#e8b04a"), 6)}`) };

  const ORDER = ["baba", "capy", "jingles", "leelee", "rosie", "tumble", "pepper", "hazel", "cheese", "mabel", "lion", "blueberry"];

  // the paper itself, drawn to fit wPx by hPx of page: returns an <svg> sized to fill its box
  function paper(id, wPx, hPx) {
    const f = F[id]; if (!f) return "";
    const W = PW, H = Math.round(PW * hPx / wPx), b = box(W, H, f.ins), cid = nid("p");
    return `<svg class="lt-svg" viewBox="-2 -2 ${W + 4} ${H + 4}" preserveAspectRatio="none" aria-hidden="true"><defs><clipPath id="${cid}"><rect width="${W}" height="${H}" rx="18"/></clipPath></defs>` +
      `<g clip-path="url(#${cid})">${f.bg(W, H)}</g><rect width="${W}" height="${H}" rx="18" fill="none" stroke="${O}" stroke-width="2.5"/>${f.panel(W, H, b)}${f.over(W, H, b)}</svg>`;
  }
  // where the words go, as fractions of the paper's width (so letters.js can turn them into CSS padding)
  function inset(id) { const f = F[id]; return f.ins.map((v, i) => (v + f.pad[i]) / PW); }

  // ---------- the seal (wax) or sticker ----------
  function seal(id, size = 40) {
    const e = F[id].env;
    const inner = e.seal === "wax"
      ? `<path d="${(() => { let p = ""; for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, rr = i % 2 ? 17 : 20; p += (i ? "L" : "M") + (Math.cos(a) * rr).toFixed(1) + " " + (Math.sin(a) * rr).toFixed(1); } return p + "Z"; })()}" fill="${e.col}" stroke="${O}" stroke-width="${SW}" stroke-linejoin="round"/><circle r="12.5" fill="none" stroke="${O}" stroke-width="1" opacity=".5"/>${e.motif()}`
      : `<circle r="19" fill="${e.col}" stroke="${O}" stroke-width="${SW}"/><circle r="15.5" fill="none" stroke="${O}" stroke-width=".9" stroke-dasharray="2 3" opacity=".5"/>${e.motif()}`;
    return { svg: `<svg viewBox="-22 -22 44 44" width="${size}" height="${size}" aria-hidden="true">${inner}</svg>`, g: inner };
  }

  // ---------- the envelope (its back: the flap, the liner and the seal); parts for the opening ----------
  const EW = 200, EH = 132;
  function envParts(id) {
    const e = F[id].env, r = rnd(ORDER.indexOf(id) * 31 + 5), cid = nid("e");
    let liner = ""; for (let i = 0; i < 24; i++) liner += at(10 + r() * 180, 4 + r() * 64, e.liner(r), (r() * 60 - 30).toFixed(0));
    const flapD = `M2 2 L${EW / 2} ${EH * 0.58} L${EW - 2} 2Z`;
    return {
      body: `<rect x="0" y="0" width="${EW}" height="${EH}" rx="10" fill="${e.body}" stroke="${O}" stroke-width="2.2"/>`,
      fold: `<path d="M1 ${EH - 1} L${EW / 2} ${EH * 0.5} L${EW - 1} ${EH - 1}" fill="none" stroke="${O}" stroke-width="1.4" opacity=".5"/>`,
      // the pocket in front of the letter as it slides out: the two sides and the bottom of the envelope
      pocket: `<path d="M0 ${EH * 0.34} L${EW / 2} ${EH * 0.72} L${EW} ${EH * 0.34} L${EW} ${EH - 10} Q${EW} ${EH} ${EW - 10} ${EH} L10 ${EH} Q0 ${EH} 0 ${EH - 10} Z" fill="${e.body}" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/><path d="M1 ${EH - 1} L${EW / 2} ${EH * 0.72}  L${EW - 1} ${EH - 1}" fill="none" stroke="${O}" stroke-width="1.4" opacity=".5"/>`,
      flap: `<defs><clipPath id="${cid}"><path d="${flapD}"/></clipPath></defs><path d="${flapD}" fill="${e.flap}"/><g clip-path="url(#${cid})">${liner}</g><path d="M1 3 L${EW / 2} ${EH * 0.58} L${EW - 1} 3" fill="none" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>`,
      // the flap folded open, pointing up behind the letter
      flapOpen: `<path d="M2 2 L${EW / 2} ${-EH * 0.5} L${EW - 2} 2Z" fill="${e.flap}" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>`,
      seal: at(EW / 2, EH * 0.58, seal(id).g),
    };
  }
  function envelope(id, from) {
    const p = envParts(id);
    const tw = from ? 16 + from.length * 7.4 : 0;
    const name = from ? `<rect x="${(EW - tw) / 2}" y="${EH - 31}" width="${tw}" height="22" rx="5" fill="#fdf6e8" stroke="${O}" stroke-width="1.6" transform="rotate(-2 ${EW / 2} ${EH - 20})"/><text x="${EW / 2}" y="${EH - 15}" transform="rotate(-2 ${EW / 2} ${EH - 20})" text-anchor="middle" font-size="14" font-weight="800" fill="${O}" font-family="ui-rounded, 'SF Pro Rounded', Nunito, 'Segoe UI', system-ui, sans-serif">${from}</text>` : "";
    const shade = from ? `<rect x="3" y="5" width="${EW}" height="${EH}" rx="10" fill="#b98552" opacity=".55"/>` : "";
    return `<svg class="lt-env" viewBox="-4 -4 ${EW + 10} ${EH + 12}" aria-hidden="true">${shade}${p.body}${p.fold}${p.flap}${p.seal}${name}</svg>`;
  }

  // ---------- the mailbox ----------
  // A rural mailbox on a wooden post, door at the front (left), a coral flag on the near side. flagUp: a letter waits.
  // The flag is its own group (.mb-flag) turning on its pivot, so letters.js can raise and lower it.
  function mailbox() {
    const b = "#8ec9dc", bd = "#76b7cd", lid = "#b4dde9", cid = nid("m");
    const rivets = [56, 64, 72, 80].map((y) => `<circle cx="49" cy="${y}" r="1.3" fill="${bd}"/>`).join("");
    return `<svg class="mb-svg" viewBox="0 0 132 176" aria-hidden="true">
      <defs><clipPath id="${cid}"><path d="M30 34 H106 A16 16 0 0 1 122 50 V86 H30 Z"/></clipPath></defs>
      <ellipse cx="66" cy="166" rx="42" ry="7.5" fill="#9ccf86" stroke="${O}" stroke-width="2"/>
      <ellipse cx="88" cy="166" rx="6" ry="3.2" fill="#d6cdbd" stroke="${O}" stroke-width="1.4"/><ellipse cx="97" cy="167.5" rx="4" ry="2.4" fill="#e6dccb" stroke="${O}" stroke-width="1.3"/>
      ${at(34, 161, M.tuft(1.5, "#86bd74"))}${at(104, 162, M.tuft(1.3, "#86bd74"))}${at(44, 163, M.sprig(0.9))}
      <rect x="57" y="84" width="18" height="80" rx="3" fill="#c99a62" stroke="${O}" stroke-width="2.4"/>
      <path d="M62 98 V112 M69 124 V142 M62 150 V157" stroke="#a97c48" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M58 100 C49 107 51 118 59 122 C51 128 51 139 59 145 C53 150 54 156 58 160" fill="none" stroke="#6ea95f" stroke-width="2" stroke-linecap="round"/>
      ${at(52, 108, M.leaf(0.85, "#8fbf72"), -55)}${at(53, 131, M.leaf(0.8, "#a5cf8f"), -65)}${at(54, 153, M.leaf(0.7, "#8fbf72"), -60)}${at(59, 120, M.blossom(0.62, "#f6b8c4"))}${at(58, 143, M.blossom(0.55, "#fbe7a1"))}
      ${at(73, 132, M.snail(0.62), -90)}
      <rect x="38" y="82" width="64" height="9" rx="3" fill="#b8874f" stroke="${O}" stroke-width="2.2"/>
      <path d="M30 34 H106 A16 16 0 0 1 122 50 V86 H30 Z" fill="${b}"/>
      <g clip-path="url(#${cid})"><path d="M30 34 H106 A16 16 0 0 1 122 50 V44 H30Z" fill="${lid}"/><path d="M110 34 C117 38 122 44 122 50 V86 H113 C117 70 117 50 110 34Z" fill="#7fbdd3"/><path d="M30 79 H122 V86 H30Z" fill="#6fa9c4"/></g><path d="M30 79 H122" stroke="${O}" stroke-width="1.2" opacity=".55"/>
      <path d="M64 39.5 H92" stroke="#e3f3f8" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M30 34 H106 A16 16 0 0 1 122 50 V86 H30 Z" fill="none" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/>
      <g class="mb-peek"><g transform="rotate(-7 30 36)"><rect x="19" y="24" width="24" height="22" rx="2" fill="#fdf4e2" stroke="${O}" stroke-width="1.8"/><path d="M20 25 L31 33 L42 25" fill="none" stroke="${O}" stroke-width="1.3" stroke-linejoin="round"/><circle cx="31" cy="33" r="2.4" fill="#e8705e" stroke="${O}" stroke-width="1"/></g></g>
      <path d="M8 86 V50 A22 16 0 0 1 52 50 V86 Z" fill="#a9d3e4" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M14 86 V52 A16 11 0 0 1 46 52 V86" fill="none" stroke="${bd}" stroke-width="2"/>${rivets}
      <rect x="26" y="40" width="4" height="8" rx="2" fill="#f2c94c" stroke="${O}" stroke-width="1.4"/>
      <circle cx="30" cy="68" r="3.2" fill="#f2c94c" stroke="${O}" stroke-width="1.6"/><rect x="26" y="83" width="8" height="5" rx="1.5" fill="#f2c94c" stroke="${O}" stroke-width="1.4"/>
      <g transform="translate(90 55)"><rect x="-13" y="-7.5" width="26" height="15" rx="4" fill="#e8b44a" stroke="${O}" stroke-width="1.8"/><circle cx="-9" cy="-3.5" r=".9" fill="#b8862c"/><circle cx="9" cy="-3.5" r=".9" fill="#b8862c"/><circle cx="-9" cy="3.5" r=".9" fill="#b8862c"/><circle cx="9" cy="3.5" r=".9" fill="#b8862c"/><path d="M0 4.6 C-6 0.6 -4.4 -4.4 0 -1.4 C4.4 -4.4 6 0.6 0 4.6Z" fill="#c9922f"/></g>
      <g class="mb-flag"><rect x="105.5" y="16" width="5" height="57" rx="2.5" fill="#e8705e" stroke="${O}" stroke-width="1.8"/><path d="M108 16 H122 Q124 16 124 18 V30 Q124 32 122 32 H108 Z" fill="#f0745c" stroke="${O}" stroke-width="2" stroke-linejoin="round"/><path d="M112 21 H120" stroke="#f6a08a" stroke-width="2" stroke-linecap="round"/><circle cx="108" cy="70" r="3.6" fill="#f2c94c" stroke="${O}" stroke-width="1.6"/></g>
    </svg>`;
  }

  window.LETTERS_ART = { F, ORDER, PW, paper, inset, seal: (id, size) => seal(id, size).svg, envelope, envParts, EW, EH, mailbox };
})();
