// Stuffy Sort: THE BEDROOM behind the cute bedtime bookcase (G3 glow-up, 2026-12-31).
// The embroidered navy wallpaper (Jaime's pick, 2026-12-22) stays as the wall; this whole-page layer adds the room under
// and around it: a cream skirting board and honey floorboards from the bookcase's feet down, and an embroidered rag rug
// in front of the toy bin. On a sideways iPad the empty sides get the rest of the bedroom: a bed under a patchwork quilt
// with a nightstand and its lamp on the left, a curtained window onto the night sky with a fern and books on the right.
// House rules: flat fills, the one outline #7a4e32, no gradients or glows, nothing floats (every piece stands on the floor).
(function () {
  "use strict";
  const O = "#7a4e32";
  const r1 = (n) => Math.round(n * 10) / 10;
  const P = (name, o) => (window.HOUSE_PROPS ? HOUSE_PROPS.svg(name, o) : "");
  const C = {
    floor: "#d6ad78", floorL: "#e0bb88", seam: "#bd935e", skirt: "#efe3cc", skirtL: "#fbf3e2",
    rose: "#e8a7b3", roseD: "#d98f9d", cream: "#f7ecd8", gold: "#f5d98a", navy: "#3d4772", navyL: "#5a669a",
    wood: "#c48e58", woodD: "#a8743f", woodL: "#d8a874", mint: "#bfe0b0", sky: "#a9c8e6", plum: "#b49ac8",
  };
  // stitched line: the embroidered look of the wallpaper (cream or gold running stitch, no outline)
  const stitch = (d, c, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w || 1.6}" stroke-dasharray="3.2 2.6" stroke-linecap="round" stroke-linejoin="round"/>`;
  const at = (x, y, k, art) => `<g transform="translate(${r1(x)} ${r1(y)}) scale(${Math.round(k * 1000) / 1000})" stroke-linejoin="round" stroke-linecap="round">${art}</g>`;
  const star5 = (cx, cy, R, r) => { let d = ""; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r : R; d += (i ? "L" : "M") + r1(cx + q * Math.cos(a)) + "," + r1(cy + q * Math.sin(a)); } return d + "Z"; };

  // ---------- the floor (every size) ----------
  function floor(w, h, y) {
    let s = `<rect x="0" y="${y}" width="${w}" height="${h - y}" fill="${C.floor}"/>`;
    for (let yy = y + 26, i = 0; yy < h; yy += 26, i++) {   // board seams, with staggered butt joints
      s += `<path d="M0,${yy} H${w}" stroke="${C.seam}" stroke-width="2"/>`;
      for (let x = (i % 2 ? 70 : 150); x < w; x += 230) s += `<path d="M${x},${yy - 26} V${yy}" stroke="${C.seam}" stroke-width="2"/>`;
      s += `<path d="M0,${yy - 22} H${w}" stroke="${C.floorL}" stroke-width="2" stroke-dasharray="40 90" stroke-dashoffset="${i * 37}"/>`;
    }
    // the skirting board along the wall
    s += `<rect x="-4" y="${y - 12}" width="${w + 8}" height="14" fill="${C.skirt}" stroke="${O}" stroke-width="2"/><path d="M0,${y - 8} H${w}" stroke="${C.skirtL}" stroke-width="2.4"/>`;
    return s;
  }

  // ---------- the embroidered rag rug in front of the toy bin (phones and upright iPads) ----------
  // r: { x, w: the board's left and width; y0: the bin's bottom; y1: the buttons' top; k: the board's scale }
  function rug(r) {
    const { x, w, y0, y1, k } = r, gap = y1 - y0;
    if (gap < 10 * k) return "";
    const rx0 = x + 2 * k, rx1 = x + w - 2 * k, rt = y0 - 10 * k, rb = Math.max(y0 + 12 * k, (r.y2 || y1) + 6 * k), rh = rb - rt;
    const cx = (rx0 + rx1) / 2, cy = rt + rh / 2, ax = (rx1 - rx0) / 2, ay = rh / 2;
    let s = `<g class="rug">`;
    // tassels peeking out at both ends
    for (const sx of [-1, 1]) for (let i = -2; i <= 2; i++) {
      const yy = cy + i * ay * 0.22, xx = cx + sx * ax * Math.sqrt(Math.max(0, 1 - Math.pow(i * 0.22, 2)));
      s += `<path d="M${r1(xx)},${r1(yy)} h${r1(sx * 9 * k)}" stroke="${O}" stroke-width="${r1(4 * k)}" stroke-linecap="round"/><path d="M${r1(xx)},${r1(yy)} h${r1(sx * 9 * k)}" stroke="${C.cream}" stroke-width="${r1(2 * k)}" stroke-linecap="round"/>`;
    }
    s += `<ellipse cx="${r1(cx)}" cy="${r1(cy)}" rx="${r1(ax)}" ry="${r1(ay)}" fill="${C.cream}" stroke="${O}" stroke-width="2.4"/>`;
    s += `<ellipse cx="${r1(cx)}" cy="${r1(cy)}" rx="${r1(ax - 9 * k)}" ry="${r1(ay - 8 * k)}" fill="${C.rose}"/>`;
    s += `<ellipse cx="${r1(cx)}" cy="${r1(cy)}" rx="${r1(ax - 16 * k)}" ry="${r1(Math.max(4, ay - 15 * k))}" fill="none" stroke="${C.cream}" stroke-width="${r1(1.8 * k)}" stroke-dasharray="${r1(4 * k)} ${r1(3 * k)}" stroke-linecap="round"/>`;
    if (ay - 24 * k > 6) s += `<ellipse cx="${r1(cx)}" cy="${r1(cy)}" rx="${r1(ax - 30 * k)}" ry="${r1(ay - 24 * k)}" fill="${C.roseD}"/>`;
    // embroidered moons and stars round the middle, as on the wallpaper (only where the rug shows under the buttons)
    const sr = Math.min(9 * k, ay * 0.32);
    if (sr > 4) for (const f of [-0.62, -0.31, 0.31, 0.62]) {
      const px = cx + f * ax, py = cy + ay * 0.38 * (Math.abs(f) > 0.5 ? 0.2 : 0.55);
      s += Math.abs(f) > 0.5 ? `<path d="${star5(px, py, sr, sr * 0.45)}" fill="${C.gold}" stroke="${O}" stroke-width="1.6"/>`
        : `<path d="M${r1(px + sr * 0.3)},${r1(py - sr)} A${r1(sr)},${r1(sr)} 0 1 0 ${r1(px + sr * 0.3)},${r1(py + sr)} A${r1(sr * 0.8)},${r1(sr * 0.8)} 0 0 1 ${r1(px + sr * 0.3)},${r1(py - sr)}Z" fill="${C.cream}" stroke="${O}" stroke-width="1.6"/>`;
    }
    return s + `</g>`;
  }

  // ---------- the sideways-iPad sides ----------
  // each piece is drawn in its own frame: floor at y 0, rising to negative y, x from 0
  // a nightstand (66 wide, 60 tall) with a drawer, and a table lamp and a book on top
  function nightstand() {
    let s = `<ellipse cx="33" cy="0" rx="34" ry="3" fill="#a8743f" opacity=".35"/>`;
    s += `<path d="M8,0 V-10 M58,0 V-10" stroke="${O}" stroke-width="6"/><path d="M8,0 V-10 M58,0 V-10" stroke="${C.woodD}" stroke-width="3.4"/>`;
    s += `<rect x="4" y="-56" width="58" height="47" rx="3" fill="${C.wood}" stroke="${O}" stroke-width="2.2"/>`;
    s += `<rect x="10" y="-46" width="46" height="16" rx="2" fill="${C.woodL}" stroke="${O}" stroke-width="1.8"/><circle cx="33" cy="-38" r="2.6" fill="${C.gold}" stroke="${O}" stroke-width="1.4"/>`;
    s += `<path d="M10,-24 H56" stroke="${C.woodD}" stroke-width="1.6"/>`;
    s += `<rect x="0" y="-62" width="66" height="8" rx="3" fill="${C.woodL}" stroke="${O}" stroke-width="2.2"/><path d="M4,-60 H40" stroke="#ecc79a" stroke-width="1.6"/>`;
    // the lamp: a round cream base, a brass stem and a scalloped gold shade with a stitched hem
    s += `<path d="M22,-62 C14,-62 14,-74 22,-76 H30 C38,-74 38,-62 30,-62 Z" fill="${C.cream}" stroke="${O}" stroke-width="2"/><path d="M19,-70 C20,-73 22,-74 24,-74" fill="none" stroke="#fffaf0" stroke-width="1.6"/>`;
    s += `<path d="M26,-76 V-90" stroke="${O}" stroke-width="4.4"/><path d="M26,-76 V-90" stroke="#c9a050" stroke-width="2.2"/>`;
    s += `<path d="M14,-88 L19,-110 H33 L38,-88 Q35,-85 32,-88 Q29,-85 26,-88 Q23,-85 20,-88 Q17,-85 14,-88 Z" fill="${C.gold}" stroke="${O}" stroke-width="2.2"/>`;
    s += stitch("M17,-93 H35", "#fffaf0", 1.4) + `<path d="M21,-106 L18.5,-95" stroke="#fbe9b4" stroke-width="2" stroke-linecap="round"/>`;
    s += `<g transform="translate(51 -62)">${P("book", { x: 0, y: 0, size: 22, variant: 1 })}</g>`;
    return s;
  }
  // a wooden bed seen from the side (210 wide): headboard on the left, a patchwork quilt hanging over the side with a
  // scalloped, stitched hem, a pillow, the footboard on the right
  function bed() {
    let s = `<ellipse cx="105" cy="0" rx="104" ry="3.4" fill="#a8743f" opacity=".35"/>`;
    // headboard and footboard posts and panels
    s += `<rect x="0" y="-132" width="16" height="132" rx="4" fill="${C.wood}" stroke="${O}" stroke-width="2.2"/><circle cx="8" cy="-136" r="8" fill="${C.woodL}" stroke="${O}" stroke-width="2.2"/>`;
    s += `<path d="M16,-118 Q44,-132 72,-118 V-70 H16 Z" fill="${C.woodL}" stroke="${O}" stroke-width="2.2"/><path d="M24,-114 Q44,-124 64,-114" fill="none" stroke="#ecc79a" stroke-width="2"/>`;
    s += `<rect x="190" y="-92" width="16" height="92" rx="4" fill="${C.wood}" stroke="${O}" stroke-width="2.2"/><circle cx="198" cy="-96" r="7" fill="${C.woodL}" stroke="${O}" stroke-width="2.2"/>`;
    // the bed frame rail and the mattress
    s += `<rect x="14" y="-36" width="178" height="12" rx="2" fill="${C.woodD}" stroke="${O}" stroke-width="2"/>`;
    s += `<rect x="16" y="-62" width="174" height="27" rx="7" fill="${C.cream}" stroke="${O}" stroke-width="2.2"/>`;
    // the pillow, at the headboard
    s += `<path d="M20,-62 C18,-80 26,-84 44,-82 C62,-80 70,-78 68,-66 C66,-60 56,-61 44,-61 C30,-61 22,-58 20,-62 Z" fill="#fbf3e2" stroke="${O}" stroke-width="2.2"/>` + stitch("M28,-74 C38,-77 52,-76 60,-71", "#e8a7b3", 1.6);
    // the quilt: over the top from the pillow to the foot, hanging down past the mattress in a scalloped hem
    let hem = "", x = 190, y = -18;
    for (; x > 56; x -= 16) hem += ` Q${x - 8},${y + 8} ${x - 16},${y}`;
    s += `<path d="M56,-66 C70,-72 120,-70 190,-66 V-18${hem} V-60 Z" fill="${C.navyL}" stroke="${O}" stroke-width="2.2"/>`;
    // patchwork squares (two rows across the side), each with a stitched edge
    const cols = [C.rose, C.mint, C.gold, C.sky, C.plum, C.cream];
    for (let i = 0; i < 8; i++) for (let j = 0; j < 2; j++) {
      const px = 62 + i * 16, py = -58 + j * 18, c = cols[(i * 2 + j * 3) % cols.length];
      s += `<rect x="${px}" y="${py}" width="14" height="16" rx="1.5" fill="${c}"/>`;
    }
    s += stitch("M58,-41 H188 M58,-23 H188", C.cream, 1.4);
    s += `<path d="M56,-66 C70,-72 120,-70 190,-66" fill="none" stroke="${O}" stroke-width="2.2"/>`;
    // the folded-back top of the quilt
    s += `<path d="M56,-66 C60,-70 64,-71 70,-70 L68,-60 C64,-60 60,-61 56,-60 Z" fill="${C.rose}" stroke="${O}" stroke-width="2"/>`;
    // legs
    s += `<rect x="18" y="-24" width="9" height="24" rx="2" fill="${C.woodD}" stroke="${O}" stroke-width="2"/><rect x="178" y="-24" width="9" height="24" rx="2" fill="${C.woodD}" stroke="${O}" stroke-width="2"/>`;
    return s;
  }
  // a curtained window onto the night (100 wide, 140 tall; its sill at y 0)
  function windowArt() {
    let s = `<rect x="10" y="-138" width="80" height="130" rx="6" fill="${C.skirt}" stroke="${O}" stroke-width="2.4"/>`;
    s += `<rect x="18" y="-130" width="64" height="114" rx="3" fill="${C.navy}" stroke="${O}" stroke-width="2"/>`;
    s += `<path d="M64,-116 A12,12 0 1 0 64,-92 A10,10 0 0 1 64,-116 Z" fill="${C.cream}" stroke="${O}" stroke-width="1.8"/>`;
    s += `<path d="${star5(34, -104, 5, 2.2)}" fill="${C.gold}"/><path d="${star5(46, -60, 4, 1.8)}" fill="${C.gold}"/><path d="${star5(70, -44, 3.4, 1.5)}" fill="${C.gold}"/>`;
    s += `<circle cx="30" cy="-78" r="1.6" fill="#c6cdea"/><circle cx="58" cy="-80" r="1.4" fill="#c6cdea"/><circle cx="26" cy="-36" r="1.4" fill="#c6cdea"/>`;
    // a hill line far away, and the window bars
    s += `<path d="M18,-28 Q40,-40 60,-30 T82,-34 V-16 H18 Z" fill="#33405f"/>`;
    s += `<path d="M50,-130 V-16 M18,-73 H82" stroke="${C.skirt}" stroke-width="5"/>`;
    // the sill
    s += `<rect x="4" y="-10" width="92" height="10" rx="3" fill="${C.skirtL}" stroke="${O}" stroke-width="2.2"/>`;
    // the rod and two rose curtains, gathered with gold tiebacks
    s += `<path d="M-2,-144 H102" stroke="${O}" stroke-width="5.4" stroke-linecap="round"/><path d="M-2,-144 H102" stroke="#c9a050" stroke-width="3" stroke-linecap="round"/><circle cx="-3" cy="-144" r="4" fill="#c9a050" stroke="${O}" stroke-width="1.6"/><circle cx="103" cy="-144" r="4" fill="#c9a050" stroke="${O}" stroke-width="1.6"/>`;
    for (const sx of [1, -1]) {
      const X = (v) => r1(sx > 0 ? v : 100 - v);
      s += `<path d="M${X(2)},-142 H${X(30)} C${X(28)},-110 ${X(16)},-90 ${X(20)},-74 C${X(22)},-50 ${X(12)},-30 ${X(10)},-14 H${X(2)} Z" fill="${C.rose}" stroke="${O}" stroke-width="2.2"/>`;
      s += `<path d="M${X(10)},-138 C${X(10)},-112 ${X(8)},-96 ${X(11)},-80" fill="none" stroke="${C.roseD}" stroke-width="2"/>`;
      s += stitch(`M${X(5)},-20 H${X(11)}`, C.cream, 1.4);
      s += `<rect x="${sx > 0 ? 9 : 78}" y="-80" width="13" height="7" rx="3" fill="${C.gold}" stroke="${O}" stroke-width="1.6"/>`;
    }
    return s;
  }
  // a little framed embroidery hoop on the wall: a gold star stitched on cream
  function hoop() {
    return `<path d="M0,-58 V-50" stroke="${O}" stroke-width="1.6"/><circle cx="0" cy="-32" r="20" fill="${C.woodL}" stroke="${O}" stroke-width="2.2"/><circle cx="0" cy="-32" r="15" fill="${C.cream}" stroke="${O}" stroke-width="1.6"/>` +
      `<rect x="-4" y="-56" width="8" height="6" rx="1.6" fill="#c9a050" stroke="${O}" stroke-width="1.4"/><path d="${star5(0, -32, 9, 4)}" fill="${C.gold}" stroke="${O}" stroke-width="1.4"/>` + stitch(`M-11,-24 Q0,-18 11,-24`, C.rose, 1.4);
  }

  // g: { w, h: page size; cx, top, floor; k: board scale; x0, x1: the bookcase + bin's left and right on the page; side: bin beside; rug }
  function room(g) {
    const { w, h, floor: fy, k } = g;
    let s = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true">`;
    s += floor(w, h, fy);
    if (g.rug) s += rug(g.rug);
    const left = g.x0, right = w - g.x1;
    if (g.side && left > 140 && right > 140) {
      // left: the nightstand with its lamp, the embroidery hoop above it, a stack of books on the floor beside it
      const ns = Math.min(k * 1.6, (left - 40) / 100, (fy - g.top) / 150);
      const nx = (left - 66 * ns) / 2 - 14 * ns;
      s += at(nx, fy + 2, ns, nightstand());
      s += at(nx + 33 * ns, fy - 128 * ns, ns, hoop());
      s += P("book", { x: r1(nx + 66 * ns + 22 * ns), y: fy + 2, size: r1(30 * ns), variant: 3 });
      // right: the curtained window, its sill a little above the floor; a fern on the floor under it
      const qw = Math.min(k * 1.6, (right - 34) / 106, (fy - g.top) / 190), wx = g.x1 + (right - 100 * qw) / 2;
      s += at(wx, fy - 36 * qw, qw, windowArt());
      s += P("fern-pot", { x: r1(wx + 50 * qw), y: fy + 2, size: r1(58 * qw) });
    }
    return s + `</svg>`;
  }

  window.BEDROOM = { room, C };
})();
