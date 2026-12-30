/* Garden Strands drawings (SVG strings). Flat fills, one outline #7a4e32, no gradients, never pure white.
 * The plot is a raised oak bed of dark soil; each letter sits on a cream seed disc. Found theme words grow into leafy
 * green vines, the spanning word into a golden one. The page is a moss-green botanical wallpaper with ivy hanging from
 * the top and a flower border along the bottom (house props: tulips, sunflowers, wildflowers). */
window.GS_ART = (function () {
  "use strict";
  const O = "#7a4e32";
  const f = (n) => Math.round(n * 10) / 10;
  const C = {
    wall: "#5f7f3e", wallLeaf: "#6f9048", wallLeaf2: "#54723a", wallVein: "#4b6633",
    blossom: ["#f2b9a2", "#f6d78a", "#e9a3a8", "#f3e2c0"],
    oak: "#c48e58", oakDark: "#a8743f", oakLight: "#d8a874", post: "#9e6c48",
    soil: "#6b4a30", soilDark: "#5a3d27", soilLight: "#7d5a3c",
    disc: "#f8ecd2", discRim: "#e9d6b0", ink: "#4a3020",
    pick: "#c4e0f2", trace: "#5f97c2",
    leaf: "#6e9a52", leafLight: "#97b872", leafDeep: "#4f7a45", vineDisc: "#cfe5a6", vineInk: "#2f4a22",
    gold: "#e0a83a", goldLight: "#f1c95e", goldDisc: "#f6d47a", goldInk: "#664214",
    hint: "#fff1b8",
  };
  // the flower colours the vines bloom in (the spanning word blooms as sunflowers)
  const BLOOMS = [["#e88f86", "#f6d78a"], ["#f0b24a", "#8a5a3a"], ["#b79ad6", "#f6d78a"], ["#8fb8d8", "#f6e3a2"], ["#f3a77a", "#fff1c8"], ["#e46f6a", "#f6d78a"], ["#f2c0cf", "#e8a33a"]];

  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  // ---------- small parts
  // a leaf: base at (0,0) pointing up, length L, width W
  function leafPath(L, W) {
    return `M0 0C${f(-W)} ${f(-L * 0.3)} ${f(-W * 0.8)} ${f(-L * 0.8)} 0 ${f(-L)}C${f(W * 0.8)} ${f(-L * 0.8)} ${f(W)} ${f(-L * 0.3)} 0 0Z`;
  }
  function leaf(x, y, ang, L, W, fill, light, ow = 1.6, vein = true) {
    return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(ang)})"><path d="${leafPath(L, W)}" fill="${fill}" stroke="${O}" stroke-width="${ow}" stroke-linejoin="round"/>` +
      (light ? `<path d="M0 ${f(-L * 0.12)}C${f(W * 0.55)} ${f(-L * 0.35)} ${f(W * 0.5)} ${f(-L * 0.7)} 0 ${f(-L * 0.9)}Z" fill="${light}"/>` : "") +
      (vein ? `<path d="M0 ${f(-L * 0.1)}L0 ${f(-L * 0.78)}" stroke="${C.leafDeep}" stroke-width="${f(ow * 0.7)}" stroke-linecap="round"/>` : "") + `</g>`;
  }
  // a five-petal flower centred at 0,0, radius r
  function flower(r, petal, centre, rot = 0, ow = 1.4) {
    let s = `<g transform="rotate(${f(rot)})">`;
    for (let k = 0; k < 5; k++) s += `<ellipse cx="0" cy="${f(-r * 0.55)}" rx="${f(r * 0.38)}" ry="${f(r * 0.5)}" transform="rotate(${k * 72})" fill="${petal}" stroke="${O}" stroke-width="${ow}"/>`;
    return s + `<circle r="${f(r * 0.3)}" fill="${centre}" stroke="${O}" stroke-width="${ow}"/></g>`;
  }
  // a sunflower: twelve golden petals round a brown seed head
  function sunflower(r, ow = 1.4) {
    let s = "";
    for (let k = 0; k < 12; k++) s += `<ellipse cx="0" cy="${f(-r * 0.62)}" rx="${f(r * 0.2)}" ry="${f(r * 0.4)}" transform="rotate(${k * 30})" fill="${k % 2 ? C.goldLight : "#e8b33a"}" stroke="${O}" stroke-width="${ow}"/>`;
    s += `<circle r="${f(r * 0.38)}" fill="#8a5a3a" stroke="${O}" stroke-width="${ow}"/>`;
    s += `<path d="M${f(-r * 0.12)} ${f(-r * 0.1)}h.1M${f(r * 0.12)} ${f(r * 0.08)}h.1M${f(r * 0.05)} ${f(-r * 0.2)}h.1M${f(-r * 0.15)} ${f(r * 0.15)}h.1" stroke="#5e3b26" stroke-width="${f(r * 0.1)}" stroke-linecap="round"/>`;
    return s;
  }
  // a ring of petals that sits behind a letter disc, so the disc becomes the flower's middle (the win show)
  function petalRing(R, col, n = 8, rot = 0, light) {
    let s = `<g transform="rotate(${f(rot)})">`;
    for (let k = 0; k < n; k++) {
      const a = (360 / n) * k;
      s += `<g transform="rotate(${f(a)})"><path d="M0 ${f(-R * 0.55)}C${f(-R * 0.62)} ${f(-R * 0.9)} ${f(-R * 0.42)} ${f(-R * 1.62)} 0 ${f(-R * 1.72)}C${f(R * 0.42)} ${f(-R * 1.62)} ${f(R * 0.62)} ${f(-R * 0.9)} 0 ${f(-R * 0.55)}Z" fill="${col}" stroke="${O}" stroke-width="2"/>` +
        (light ? `<path d="M0 ${f(-R * 1.1)}L0 ${f(-R * 1.5)}" stroke="${light}" stroke-width="2.2" stroke-linecap="round"/>` : "") + `</g>`;
    }
    return s + `</g>`;
  }
  // a little bud (closed flower) for the vines while they grow
  function bud(r, col) {
    return `<path d="M0 ${f(r * 0.6)}C${f(-r * 0.7)} 0 ${f(-r * 0.5)} ${f(-r * 0.8)} 0 ${f(-r)}C${f(r * 0.5)} ${f(-r * 0.8)} ${f(r * 0.7)} 0 0 ${f(r * 0.6)}Z" fill="${col}" stroke="${O}" stroke-width="1.3"/>`;
  }

  // ---------- the page wall: moss-green botanical print, ivy from the top, a flower border at the bottom
  function sprig(x, y, ang, s, r) {
    const a = C.wallLeaf, b = C.wallLeaf2;
    let g = `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(ang)}) scale(${f(s)})">`;
    g += `<path d="M0 0C2 -10 1 -22 -2 -32" fill="none" stroke="${C.wallVein}" stroke-width="2" stroke-linecap="round"/>`;
    [[-1, -9, -50], [1, -16, 46], [-1, -23, -40], [0, -31, 8]].forEach(([lx, ly, la], k) => {
      g += `<g transform="translate(${lx} ${ly}) rotate(${la})"><path d="${leafPath(k === 3 ? 10 : 12, 4.2)}" fill="${k % 2 ? a : b}"/><path d="M0 -1L0 -9" stroke="${C.wallVein}" stroke-width="1" stroke-linecap="round"/></g>`;
    });
    return g + `</g>`;
  }
  function wallBlossom(x, y, s, col, rot) {
    let g = `<g transform="translate(${f(x)} ${f(y)}) scale(${f(s)}) rotate(${f(rot)})">`;
    for (let k = 0; k < 5; k++) g += `<ellipse cx="0" cy="-4" rx="3" ry="3.8" transform="rotate(${k * 72})" fill="${col}"/>`;
    return g + `<circle r="2.1" fill="#c98a4a"/></g>`;
  }
  // ivy: a stem hanging from the top edge with heart-ish leaves on alternate sides
  function ivy(x, len, sway, r, scale = 1) {
    let pts = [], px = x, py = -6;
    const n = Math.max(4, Math.round(len / 26));
    for (let i = 0; i <= n; i++) { pts.push([px, py]); py += len / n; px += Math.sin(i * 1.3 + sway) * 9 * scale; }
    let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
    for (let i = 1; i < pts.length; i++) { const [ax, ay] = pts[i - 1], [bx, by] = pts[i]; d += `Q${f(ax + (bx - ax) * 0.2 + 5)} ${f((ay + by) / 2)} ${f(bx)} ${f(by)}`; }
    let s = `<path d="${d}" fill="none" stroke="${O}" stroke-width="${f(4.6 * scale)}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#7f9a4a" stroke-width="${f(2.4 * scale)}" stroke-linecap="round"/>`;
    for (let i = 1; i < pts.length; i++) {
      const [bx, by] = pts[i], side = i % 2 ? 1 : -1, L = (15 + r() * 6) * scale;
      s += leaf(bx + side * 2, by, 90 * side + 40 * side + (r() - 0.5) * 20, L, L * 0.5, i % 3 ? C.leaf : "#7fa85a", C.leafLight, 1.6 * Math.min(1, scale + 0.15), true);
    }
    const [ex, ey] = pts[pts.length - 1];
    s += leaf(ex, ey - 2, 180 + (r() - 0.5) * 30, 14 * scale, 7 * scale, C.leaf, C.leafLight, 1.5, true);
    return s;
  }
  function wall(w, h) {
    const r = rng(4242);
    let s = `<rect width="${w}" height="${h}" fill="${C.wall}"/>`;
    // the print: sprigs and blossoms on a jittered lattice (a printed wallpaper, never a grid of stripes)
    const step = 74;
    for (let gy = -1, row = 0; gy * step < h + step; gy++, row++) {
      for (let gx = -1; gx * step < w + step; gx++) {
        const x = gx * step + (row % 2 ? step / 2 : 0) + (r() - 0.5) * 16, y = gy * step + (r() - 0.5) * 14;
        if ((gx + gy) % 2 === 0) s += sprig(x, y + 18, (r() - 0.5) * 70 + (gx % 2 ? 25 : -25), 0.85 + r() * 0.3, r);
        else s += wallBlossom(x, y, 0.9 + r() * 0.35, C.blossom[(gx * 7 + gy * 3 + 99) % C.blossom.length], r() * 72);
        if (r() < 0.6) s += `<circle cx="${f(x + 30 + r() * 10)}" cy="${f(y + 26 + r() * 10)}" r="${f(1.6 + r())}" fill="#86a25a"/>`;
      }
    }
    // ivy hanging from the top corners (more of it on a wide screen)
    const sc = Math.min(1.35, Math.max(0.8, w / 520));
    const strands = w < 600 ? [[10, 120], [34, 72], [w - 14, 110], [w - 40, 64]] : [[16, 230], [52, 150], [90, 96], [w - 20, 210], [w - 60, 140], [w - 100, 90]];
    strands.forEach(([x, L], k) => { s += ivy(x, L * sc, k * 1.7, r, sc); });
    // the flower border along the bottom: a strip of soil and a row of house props
    const P = window.HOUSE_PROPS, bh = Math.round(Math.min(64, Math.max(40, w / 14)));
    s += `<path d="M-4 ${h - bh * 0.34}C${f(w * 0.25)} ${h - bh * 0.42} ${f(w * 0.75)} ${h - bh * 0.3} ${w + 4} ${h - bh * 0.38}V${h + 4}H-4Z" fill="${C.soil}" stroke="${O}" stroke-width="3"/>`;
    for (let i = 0; i < Math.ceil(w / 40); i++) s += `<ellipse cx="${f(r() * w)}" cy="${f(h - bh * 0.18 + (r() - 0.5) * bh * 0.2)}" rx="${f(2 + r() * 3)}" ry="${f(1.2 + r() * 1.5)}" fill="${r() < 0.5 ? C.soilDark : C.soilLight}"/>`;
    if (P) {
      const names = [["tulips", 0], ["wildflowers", 1], ["sunflower", 0], ["tulips", 2], ["fern-pot", 0], ["wildflowers", 0], ["tulips", 1], ["sunflower", 0], ["wildflowers", 2]];
      const size = bh * 1.25, gap = size * 0.9;
      for (let i = 0, x = size * 0.35; x < w + size; i++, x += gap * (0.85 + r() * 0.3)) {
        const [nm, v] = names[i % names.length];
        if (nm === "fern-pot") continue;
        s += P.svg(nm, { x, y: h - bh * 0.22 + (r() - 0.5) * 4, size: nm === "sunflower" ? size * 1.15 : size, variant: v });
      }
    }
    return s;
  }

  // ---------- the bed (board frame) and the soil
  function bed(W, H, pad, seed, flat) {
    const r = rng(seed || 7);
    let s = "";
    const x0 = -pad, y0 = -pad, w = W + pad * 2, h = H + pad * 2, t = pad * 0.78;
    if (!flat) s += `<rect x="${f(x0 + 4)}" y="${f(y0 + 7)}" width="${f(w)}" height="${f(h)}" rx="10" fill="#3f5a2a" opacity="0.5"/>`;   // a flat shadow on the wall
    s += `<rect x="${f(x0)}" y="${f(y0)}" width="${f(w)}" height="${f(h)}" rx="10" fill="${C.oak}" stroke="${O}" stroke-width="3.5"/>`;
    // plank seams and grain on the four sides
    const seam = (x1, y1, x2, y2) => `<path d="M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}" stroke="${C.oakDark}" stroke-width="2" stroke-linecap="round"/>`;
    s += seam(x0 + 10, y0 + t * 0.5, x0 + w - 10, y0 + t * 0.5) + seam(x0 + 10, y0 + h - t * 0.5, x0 + w - 10, y0 + h - t * 0.5);
    s += seam(x0 + t * 0.5, y0 + 14, x0 + t * 0.5, y0 + h - 14) + seam(x0 + w - t * 0.5, y0 + 14, x0 + w - t * 0.5, y0 + h - 14);
    for (let k = 0; k < 6; k++) {
      const gx = x0 + 30 + r() * (w - 60);
      s += `<path d="M${f(gx)} ${f(y0 + t * 0.2)}q8 ${f(t * 0.12)} 18 0" fill="none" stroke="${C.oakLight}" stroke-width="1.6" stroke-linecap="round"/>`;
      const gy = y0 + 30 + r() * (h - 60);
      s += `<path d="M${f(x0 + t * 0.22)} ${f(gy)}q${f(t * 0.12)} 8 0 18" fill="none" stroke="${C.oakLight}" stroke-width="1.6" stroke-linecap="round"/>`;
    }
    // the soil
    s += `<rect x="${f(-pad + t)}" y="${f(-pad + t)}" width="${f(w - 2 * t)}" height="${f(h - 2 * t)}" rx="6" fill="${C.soil}" stroke="${O}" stroke-width="3"/>`;
    for (let k = 0; k < Math.round((W * H) / 700); k++) {
      const x = -pad + t + 6 + r() * (w - 2 * t - 12), y = -pad + t + 6 + r() * (h - 2 * t - 12);
      s += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(2 + r() * 3.5)}" ry="${f(1.3 + r() * 2)}" transform="rotate(${f(r() * 180)} ${f(x)} ${f(y)})" fill="${r() < 0.55 ? C.soilDark : C.soilLight}"/>`;
    }
    // corner posts with round caps
    [[x0, y0], [x0 + w, y0], [x0, y0 + h], [x0 + w, y0 + h]].forEach(([cx, cy]) => {
      s += `<rect x="${f(cx - t * 0.62)}" y="${f(cy - t * 0.62)}" width="${f(t * 1.24)}" height="${f(t * 1.24)}" rx="5" fill="${C.post}" stroke="${O}" stroke-width="3"/>` +
        `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(t * 0.3)}" fill="${C.oakDark}" stroke="${O}" stroke-width="2"/>`;
    });
    return s;
  }

  // ---------- a vine through the centres of a word's discs (drawn under the discs)
  function smooth(pts) {
    if (pts.length < 2) return "";
    let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1], [bx, by] = pts[i];
      const mx = (ax + bx) / 2, my = (ay + by) / 2, nx = -(by - ay), ny = bx - ax, len = Math.hypot(nx, ny) || 1, bend = (i % 2 ? 1 : -1) * 4;
      d += `Q${f(mx + (nx / len) * bend)} ${f(my + (ny / len) * bend)} ${f(bx)} ${f(by)}`;
    }
    return d;
  }
  function vine(pts, cell, gold, withLeaves = true) {
    const d = smooth(pts), w = cell * 0.2;
    let s = `<path d="${d}" fill="none" stroke="${O}" stroke-width="${f(w + 5)}" stroke-linecap="round" stroke-linejoin="round"/>`;
    s += `<path d="${d}" fill="none" stroke="${gold ? C.gold : C.leaf}" stroke-width="${f(w)}" stroke-linecap="round" stroke-linejoin="round"/>`;
    s += `<path d="${d}" fill="none" stroke="${gold ? C.goldLight : C.leafLight}" stroke-width="${f(w * 0.28)}" stroke-linecap="round" stroke-dasharray="${f(cell * 0.18)} ${f(cell * 0.3)}" transform="translate(-1.2 -1.2)"/>`;
    if (withLeaves) s += vineLeaves(pts, cell, gold);
    return s;
  }
  function vineLeaves(pts, cell, gold) {
    let s = "";
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1], [bx, by] = pts[i], mx = (ax + bx) / 2, my = (ay + by) / 2;
      const ang = Math.atan2(by - ay, bx - ax) * 180 / Math.PI, side = i % 2 ? 1 : -1, L = cell * 0.3;
      s += leaf(mx, my, ang + 90 + side * 52 + (side < 0 ? 180 : 0), L, L * 0.46, gold ? "#8fae4a" : C.leaf, gold ? "#b5c868" : C.leafLight, 1.5, true);
    }
    return s;
  }
  // the trace line while dragging
  function traceLine(pts, cell) {
    if (pts.length < 2) return "";
    const d = `M${pts.map((p) => f(p[0]) + " " + f(p[1])).join("L")}`, w = cell * 0.2;
    return `<path d="${d}" fill="none" stroke="${O}" stroke-width="${f(w + 5)}" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="${d}" fill="none" stroke="${C.trace}" stroke-width="${f(w)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  // a letter disc: state "", "pick", "vine", "gold"
  function disc(x, y, R, ch, state, hint) {
    const fill = state === "pick" ? C.pick : state === "vine" ? C.vineDisc : state === "gold" ? C.goldDisc : C.disc;
    const ink = state === "vine" ? C.vineInk : state === "gold" ? C.goldInk : C.ink;
    let s = "";
    if (hint) s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(R + 6)}" fill="none" stroke="${O}" stroke-width="6"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(R + 6)}" fill="none" stroke="${C.hint}" stroke-width="3" stroke-dasharray="7 5"/>`;
    s += `<circle cx="${f(x)}" cy="${f(y + 2.5)}" r="${f(R)}" fill="${C.soilDark}"/>`;
    s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(R)}" fill="${fill}" stroke="${O}" stroke-width="2.6"/>`;
    if (!state) s += `<path d="M${f(x - R * 0.62)} ${f(y - R * 0.38)}A${f(R * 0.78)} ${f(R * 0.78)} 0 0 1 ${f(x - R * 0.1)} ${f(y - R * 0.76)}" fill="none" stroke="#fdf6e6" stroke-width="2.4" stroke-linecap="round"/>`;
    s += `<text x="${f(x)}" y="${f(y + R * 0.36)}" text-anchor="middle" font-family="Fredoka, 'Trebuchet MS', sans-serif" font-weight="600" font-size="${f(R * 1.08)}" fill="${ink}">${ch}</text>`;
    return s;
  }

  // ---------- header bits
  function ornament() {
    return `<svg viewBox="-22 -46 44 50" overflow="visible"><g class="orn-sway">` +
      `<path d="M0 2C-1 -10 2 -22 8 -32" fill="none" stroke="${O}" stroke-width="5.2" stroke-linecap="round"/><path d="M0 2C-1 -10 2 -22 8 -32" fill="none" stroke="${C.leaf}" stroke-width="2.8" stroke-linecap="round"/>` +
      leaf(1, -12, -62, 18, 8, C.leaf, C.leafLight, 1.8) + leaf(3, -22, 58, 16, 7, "#7fa85a", C.leafLight, 1.8) +
      `<g transform="translate(8 -34)">${flower(10, "#e88f86", "#f6d78a", 10, 1.6)}</g></g></svg>`;
  }
  // the little picture on the seed packet: a sprouting seedling in a terracotta pot
  function packetPic() {
    return `<svg viewBox="0 0 60 60"><rect x="2" y="2" width="56" height="56" rx="10" fill="#f6dfb2" stroke="${O}" stroke-width="2.4"/>` +
      `<path d="M30 40C30 30 29 24 30 16" fill="none" stroke="${O}" stroke-width="4.4" stroke-linecap="round"/><path d="M30 40C30 30 29 24 30 16" fill="none" stroke="${C.leaf}" stroke-width="2.2" stroke-linecap="round"/>` +
      leaf(30, 30, -58, 16, 7, C.leaf, C.leafLight, 1.6) + leaf(30, 24, 60, 14, 6, "#7fa85a", C.leafLight, 1.6) +
      `<g transform="translate(30 14)">${flower(8.5, "#e88f86", "#f6d78a", 0, 1.4)}</g>` +
      `<path d="M16 40H44L41 54H19Z" fill="#c9774f" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/><rect x="14" y="37" width="32" height="6" rx="2" fill="#dd9670" stroke="${O}" stroke-width="2.4"/></svg>`;
  }
  // the win card picture: a seed packet with a sunflower on it, a vine around it
  function winThumb(name) {
    const nm = (name || "").toUpperCase();
    const fs = nm.length > 10 ? 11 : nm.length > 8 ? 12.5 : 14;
    return `<svg viewBox="0 0 170 150" aria-hidden="true">` +
      `<path d="M38 22H132L128 140H42Z" fill="#f3dcae" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>` +
      `<path d="M38 22L50 12H120L132 22Z" fill="#e7c48c" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>` +
      `<rect x="50" y="32" width="70" height="66" rx="8" fill="#9cc2d8" stroke="${O}" stroke-width="2.6"/>` +
      `<path d="M85 98C85 84 84 76 85 64" fill="none" stroke="${O}" stroke-width="5" stroke-linecap="round"/><path d="M85 98C85 84 84 76 85 64" fill="none" stroke="${C.leaf}" stroke-width="2.8" stroke-linecap="round"/>` +
      leaf(85, 88, -60, 18, 8, C.leaf, C.leafLight, 1.8) + leaf(85, 80, 62, 16, 7, "#7fa85a", C.leafLight, 1.8) +
      `<g transform="translate(85 58)">${sunflower(17, 1.6)}</g>` +
      `<rect x="48" y="106" width="74" height="22" rx="5" fill="#fffaf3" stroke="${O}" stroke-width="2.4"/>` +
      `<text x="85" y="${f(121.5 - (14 - fs) * 0.3)}" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="600" font-size="${fs}" fill="${C.goldInk}">${nm}</text>` +
      leaf(36, 120, -30, 22, 9, C.leaf, C.leafLight, 1.8) + leaf(134, 118, 34, 22, 9, "#7fa85a", C.leafLight, 1.8) +
      `<g transform="translate(30 104)">${flower(9, "#b79ad6", "#f6d78a", 15, 1.5)}</g><g transform="translate(140 100)">${flower(9, "#e88f86", "#f6d78a", 5, 1.5)}</g>` +
      `</svg>`;
  }
  // a leaf for the hint meter (filled or empty)
  function meterLeaf(on) {
    return `<svg viewBox="-8 -18 16 20"><path d="${leafPath(16, 6.4)}" fill="${on ? C.leaf : "#efe2c8"}" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/>${on ? `<path d="M0 -2L0 -12" stroke="${C.leafDeep}" stroke-width="1.3" stroke-linecap="round"/>` : ""}</svg>`;
  }
  // the how-to-play picture: a 4 x 3 corner of plot with one vine and a trace in progress
  function howPic() {
    const cell = 52, R = 19, L = ["F", "R", "O", "G", "L", "I", "L", "Y", "W", "A", "V", "E"], at = (i) => [26 + (i % 4) * cell, 26 + Math.floor(i / 4) * cell];
    let s = `<svg viewBox="-16 -16 240 188">${bed(208, 156, 14, 3)}`;
    s += vine([0, 1, 2, 3].map(at), cell, false);
    s += traceLine([4, 5, 6, 7].slice(0, 3).map(at), cell);
    L.forEach((ch, i) => { const [x, y] = at(i); s += disc(x, y, R, ch, i < 4 ? "vine" : i >= 4 && i < 7 ? "pick" : "", false); });
    return s + `</svg>`;
  }

  return { O, C, BLOOMS, rng, leaf, flower, petalRing, sunflower, bud, wall, bed, vine, vineLeaves, traceLine, disc, smooth, ornament, packetPic, winThumb, meterLeaf, howPic };
})();
