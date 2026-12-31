/* Seasonal card fronts, set A: spring-daisy, spring-mabel, summer-capy, summer-cheese, autumn-hazel.
 * Each svg() returns the INNER markup of a 680 x 480 scene. A friend is laid over the centre front live
 * (x 230-450, y 186-460, feet at y 456) and a greeting ribbon over the top centre (x 170-510, y 14-84), so those
 * areas hold only background and calm sky. Flat fills, one outline colour #7a4e32, no gradients, no cast animals.
 * Foliage is drawn as leaf-tipped masses with leaf strokes, never round blobs.
 */
(function () {
  "use strict";
  const S = window.CARD_SCENES = window.CARD_SCENES || {};
  const O = "#7a4e32";
  const n1 = (v) => Math.round(v * 10) / 10;
  const st = (w) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const P = (d, f, w = 2.5) => `<path d="${d}" fill="${f}" ${st(w)}/>`;
  const F = (d, f, op) => `<path d="${d}" fill="${f}"${op ? ` opacity="${op}"` : ""}/>`;
  const L = (d, c = O, w = 2.5, op) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${op ? ` opacity="${op}"` : ""}/>`;
  const G = (x, y, inner, r = 0, s = 1) => `<g transform="translate(${n1(x)} ${n1(y)})${r ? ` rotate(${n1(r)})` : ""}${s !== 1 ? ` scale(${s})` : ""}">${inner}</g>`;
  const Ci = (x, y, r, f, w = 2.5) => `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(r)}" fill="${f}"${w ? " " + st(w) : ""}/>`;
  const El = (x, y, rx, ry, f, w = 2.5, rot = 0) => `<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="${n1(rx)}" ry="${n1(ry)}" fill="${f}"${w ? " " + st(w) : ""}${rot ? ` transform="rotate(${rot} ${n1(x)} ${n1(y)})"` : ""}/>`;
  let K = 1;
  const seed = (n) => { K = n * 7919 + 17; };
  const R = () => (K = (K * 9301 + 49297) % 233280) / 233280;
  const rr = (a, b) => a + R() * (b - a);
  const leafP = (l, w) => `M0,0 C${n1(w)},${n1(-l * .3)} ${n1(w)},${n1(-l * .75)} 0,${n1(-l)} C${n1(-w)},${n1(-l * .75)} ${n1(-w)},${n1(-l * .3)} 0,0Z`;
  // is (x, y) in a reserved zone? (banner, or the friend)
  const inBanner = (x, y) => x > 160 && x < 520 && y < 96;
  const inFriend = (x, y) => x > 222 && x < 458 && y > 176;

  // ---------- shared pieces ----------
  // a union of circles/rects with ONE outline: an outline pass (thick brown), then the fill pass
  function puff(parts, fill, w = 2.5) {
    const sh = (p, extra, grow) => p[0] === "r" ? `<rect x="${n1(p[1] - grow)}" y="${n1(p[2] - grow)}" width="${n1(p[3] + grow * 2)}" height="${n1(p[4] + grow * 2)}" rx="${n1(p[5] + grow)}" ${extra}/>`
      : `<circle cx="${n1(p[0])}" cy="${n1(p[1])}" r="${n1(p[2] + grow)}" ${extra}/>`;
    return parts.map((p) => sh(p, `fill="${O}"`, w / 2)).join("") + parts.map((p) => sh(p, `fill="${fill}"`, -w / 2 + .01 * 0)).join("");
  }
  // a cloud: bumpy top, flat-ish bottom, a lit top and a soft shaded belly (flat bands)
  function cloud(x, y, s, fill = "#fdf6ea", shade = "#ecdfd2", lit = "#fffaf2") {
    const b = [[-44, -2, 18], [-20, -16, 24], [10, -22, 28], [38, -10, 20], [56, 0, 13]];
    const parts = b.map(([a, c, r]) => [x + a * s, y + c * s, r * s]).concat([["r", x - 58 * s, y - 6 * s, 126 * s, 18 * s, 9 * s]]);
    let o = puff(parts, fill);
    o += F(`M${n1(x - 54 * s)},${n1(y + 6 * s)} Q${n1(x)},${n1(y + 1 * s)} ${n1(x + 64 * s)},${n1(y + 6 * s)} L${n1(x + 62 * s)},${n1(y + 10 * s)} H${n1(x - 52 * s)}Z`, shade);
    o += F(`M${n1(x - 2 * s)},${n1(y - 40 * s)} a${n1(16 * s)},${n1(16 * s)} 0 0 0 -${n1(20 * s)},${n1(10 * s)} a${n1(20 * s)},${n1(14 * s)} 0 0 1 ${n1(20 * s)},-${n1(5 * s)}Z`, lit);
    return o;
  }
  // a leaf-tipped silhouette path (never a round blob)
  function leafyD(cx, cy, rx, ry, sd = 1) {
    const n = Math.max(12, Math.round((rx + ry) / 2.6)), pts = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 - Math.PI / 2, wob = 1 + .05 * Math.sin(i * 2.7 + sd * 1.9) + .04 * Math.cos(i * 1.3 + sd);
      pts.push([cx + Math.cos(a) * rx * wob, cy + Math.sin(a) * ry * wob * (Math.sin(a) > .55 ? .88 : 1)]);
    }
    let d = `M${n1(pts[0][0])},${n1(pts[0][1])}`;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
      d += ` Q${n1(mx + (cx - mx) * .11)},${n1(my + (cy - my) * .11)} ${n1(q[0])},${n1(q[1])}`;
    }
    return d + "Z";
  }
  // a tree crown: outlined leafy mass, then leaves all over pointing outward, lit upper left, shaded lower right
  function crown(cx, cy, rx, ry, t, sd = 1, dens = 1.1) {
    let o = P(leafyD(cx, cy, rx, ry, sd), t[1], 2.5);
    seed(sd);
    const n = Math.round((rx + ry) * .5 * dens);
    for (let i = 0; i < n; i++) {
      const a = R() * Math.PI * 2, d = Math.sqrt(R()) * .78, lx = cx + Math.cos(a) * rx * d, ly = cy + Math.sin(a) * ry * d;
      const light = -(Math.cos(a) * .7 + Math.sin(a) * .7) * d + (R() - .5) * .5;
      const c = light > .3 ? t[3] : light > -.1 ? t[2] : light > -.4 ? t[1] : t[0];
      const l = Math.max(5, Math.min(rx, ry) * (.18 + R() * .08));
      o += G(lx, ly, `<path d="${leafP(l, l * .32)}" fill="${c}"/>`, a * 57.3 + 90 + (R() - .5) * 50);
    }
    return o;
  }
  // a tree: trunk with two limbs, then a crown (or several)
  function tree(x, y, h, crowns, t, bark = "#9a6a48", sd = 1) {
    let o = P(`M${x - 7},${y} C${x - 5},${y - h * .4} ${x - 6},${y - h * .7} ${x - 3},${y - h} L${x + 3},${y - h} C${x + 5},${y - h * .7} ${x + 5},${y - h * .4} ${x + 8},${y}Z`, bark, 2.5);
    o += L(`M${x},${y - h * .55} Q${x - 14},${y - h * .7} ${x - 22},${y - h * .9}`, O, 5.5) + L(`M${x},${y - h * .55} Q${x - 14},${y - h * .7} ${x - 22},${y - h * .9}`, bark, 2.5);
    o += L(`M${x + 1},${y - h * .65} Q${x + 12},${y - h * .8} ${x + 20},${y - h * .95}`, O, 5.5) + L(`M${x + 1},${y - h * .65} Q${x + 12},${y - h * .8} ${x + 20},${y - h * .95}`, bark, 2.5);
    o += L(`M${x - 2},${y - 6} V${y - h * .4}`, "#b88a64", 1.6);
    crowns.forEach((c, i) => { o += crown(x + c[0], y - h + c[1], c[2], c[3], t, sd + i * 3); });
    return o;
  }
  // a far tree as a simple leafy silhouette with a few leaf marks
  function farTree(x, y, r, f, dk, sd) {
    let o = P(`M${x - 2},${y} V${y - r * .9} M${x + 2},${y} V${y - r * .9}`, "none", 0) + L(`M${x},${y} V${y - r}`, O, 4) + L(`M${x},${y} V${y - r}`, "#a88060", 1.6);
    o += P(leafyD(x, y - r * 1.5, r * .8, r, sd), f, 2);
    seed(sd);
    for (let i = 0; i < 4; i++) o += L(`M${n1(x + rr(-r * .45, r * .3))},${n1(y - r * 1.5 + rr(-r * .4, r * .5))} q${n1(r * .15)},-${n1(r * .14)} ${n1(r * .3)},-${n1(r * .04)}`, dk, 1.4);
    return o;
  }
  // a pine: three leafy-tipped tiers
  function pine(x, y, h, c = ["#4f7a5a", "#6a946c", "#8fb487"]) {
    let o = P(`M${x - 4},${y} V${y - h * .25} H${x + 4} V${y}Z`, "#8a5e40", 2.2);
    for (let i = 0; i < 3; i++) {
      const top = y - h + i * h * .24, bot = y - h * .2 - (2 - i) * h * .1, w = h * (.2 + i * .1);
      o += P(`M${x},${n1(top)} L${n1(x + w * .5)},${n1((top + bot) / 2)} L${n1(x + w * .35)},${n1((top + bot) / 2)} L${n1(x + w)},${n1(bot)} Q${x},${n1(bot + 6)} ${n1(x - w)},${n1(bot)} L${n1(x - w * .35)},${n1((top + bot) / 2)} L${n1(x - w * .5)},${n1((top + bot) / 2)}Z`, c[1], 2.4);
      o += F(`M${x},${n1(top + 4)} L${n1(x - w * .42)},${n1((top + bot) / 2)} L${n1(x - w * .2)},${n1((top + bot) / 2)} L${n1(x - w * .8)},${n1(bot - 1)} Q${n1(x - w * .4)},${n1(bot + 1)} ${n1(x - w * .1)},${n1(bot + 1)}Z`, c[2]);
    }
    return o;
  }
  // a tuft of grass, foot at x,y
  function tuft(x, y, s, f = "#7fae5e", lit = "#a6cc7c") {
    const d = `M${n1(x - 9 * s)},${y} Q${n1(x - 8 * s)},${n1(y - 10 * s)} ${n1(x - 14 * s)},${n1(y - 18 * s)} Q${n1(x - 3 * s)},${n1(y - 12 * s)} ${n1(x - 2 * s)},${n1(y - 6 * s)} Q${n1(x - 1 * s)},${n1(y - 16 * s)} ${n1(x + 2 * s)},${n1(y - 24 * s)} Q${n1(x + 5 * s)},${n1(y - 14 * s)} ${n1(x + 4 * s)},${n1(y - 6 * s)} Q${n1(x + 8 * s)},${n1(y - 14 * s)} ${n1(x + 15 * s)},${n1(y - 17 * s)} Q${n1(x + 10 * s)},${n1(y - 9 * s)} ${n1(x + 9 * s)},${y}Z`;
    return P(d, f, 1.8) + L(`M${n1(x + 1 * s)},${n1(y - 3 * s)} Q${n1(x + 1.5 * s)},${n1(y - 12 * s)} ${n1(x + 2 * s)},${n1(y - 19 * s)}`, lit, 1.4);
  }
  // a pebble / stone
  const stone = (x, y, rx, ry, f = "#d9ccb8", lit = "#ebe1cf") => P(`M${n1(x - rx)},${n1(y)} Q${n1(x - rx)},${n1(y - ry)} ${n1(x - rx * .1)},${n1(y - ry)} Q${n1(x + rx)},${n1(y - ry * .95)} ${n1(x + rx)},${n1(y - ry * .1)} Q${n1(x + rx * .9)},${n1(y + ry * .35)} ${x},${n1(y + ry * .35)} Q${n1(x - rx * .9)},${n1(y + ry * .35)} ${n1(x - rx)},${y}Z`, f, 2.2) +
    F(`M${n1(x - rx * .6)},${n1(y - ry * .45)} Q${n1(x - rx * .2)},${n1(y - ry * .85)} ${n1(x + rx * .3)},${n1(y - ry * .75)} Q${n1(x - rx * .2)},${n1(y - ry * .6)} ${n1(x - rx * .6)},${n1(y - ry * .3)}Z`, lit);
  // an outlined stem: brown pass, then the colour pass on top
  const stem = (d, c = "#6f9a52", w = 2.4) => L(d, O, w + 2.6) + L(d, c, w);
  // a leaf, foot at x,y, pointing at angle r (0 = up)
  const leaf = (x, y, r, l, w, f, vein = "#5b8a48", sw = 1.8) => G(x, y, `<path d="${leafP(l, w)}" fill="${f}" ${st(sw)}/>` + L(`M0,-2 V${n1(-l + 3)}`, vein, 1.1, .7), r);
  // a tulip on a stem, foot at x,y
  function tulip(x, y, h, c, dk, sd) {
    seed(sd); const lean = rr(-6, 6), hx = x + lean, hy = y - h;
    let o = leaf(x, y, -22 + rr(-6, 6), h * .55, 5, "#7fae5e") + leaf(x, y, 24 + rr(-6, 6), h * .48, 4.5, "#6e9e52");
    o += stem(`M${x},${y} Q${n1(x + lean * .2)},${n1(y - h * .5)} ${n1(hx)},${n1(hy)}`);
    o += P(`M${n1(hx - 8)},${n1(hy - 2)} Q${n1(hx - 9)},${n1(hy - 13)} ${n1(hx - 5)},${n1(hy - 19)} L${n1(hx - 2)},${n1(hy - 12)} L${n1(hx)},${n1(hy - 20)} L${n1(hx + 2.5)},${n1(hy - 12)} L${n1(hx + 5.5)},${n1(hy - 19)} Q${n1(hx + 9)},${n1(hy - 13)} ${n1(hx + 8)},${n1(hy - 2)} Q${n1(hx)},${n1(hy + 5)} ${n1(hx - 8)},${n1(hy - 2)}Z`, c, 2);
    o += F(`M${n1(hx + 2)},${n1(hy - 11)} L${n1(hx + 5.2)},${n1(hy - 17)} Q${n1(hx + 8)},${n1(hy - 12)} ${n1(hx + 7)},${n1(hy - 3)} Q${n1(hx + 4)},${n1(hy + 0)} ${n1(hx + 2)},${n1(hy)}Z`, dk);
    return o;
  }
  // a daisy flower head (cream petals), centre x,y
  function daisy(x, y, r, pc = "#fdf3e2", cc = "#f2c14e") {
    let o = "";
    for (let i = 0; i < 8; i++) o += El(x + Math.cos(i * .785) * r * .62, y + Math.sin(i * .785) * r * .62, r * .42, r * .2, pc, 1.3, n1(i * 45));
    return o + Ci(x, y, r * .34, cc, 1.4);
  }
  // little five-dot blossom, no outline (for blossom trees and hedges)
  const bloom = (x, y, r, c, cc) => [0, 1, 2, 3, 4].map((i) => Ci(x + Math.cos(i * 1.256 - 1.57) * r * .6, y + Math.sin(i * 1.256 - 1.57) * r * .6, r * .48, c, 0)).join("") + Ci(x, y, r * .3, cc, 0);
  // a petal or leaf drifting in the air
  const petal = (x, y, r, c, a) => G(x, y, `<path d="M0,-${r} Q${n1(r * .9)},0 0,${r} Q-${n1(r * .9)},0 0,-${r}Z" fill="${c}" ${st(1.3)}/>`, a);
  // a far bird
  const bird = (x, y, s) => L(`M${n1(x - 7 * s)},${n1(y - 2 * s)} Q${n1(x - 3 * s)},${n1(y - 5 * s)} ${x},${y} Q${n1(x + 3 * s)},${n1(y - 5 * s)} ${n1(x + 7 * s)},${n1(y - 2 * s)}`, O, 1.8);
  // scatter n things in a box, skipping the reserved zones
  function scatter(n, sd, x0, x1, y0, y1, fn, avoidFriend = true) {
    seed(sd); let o = "", tries = 0, k = 0;
    while (k < n && tries++ < n * 20) {
      const x = rr(x0, x1), y = rr(y0, y1);
      if (inBanner(x, y) || (avoidFriend && inFriend(x, y))) continue;
      o += fn(x, y, k++);
    }
    return o;
  }
  // a wooden picket fence from x0 to x1, foot on y
  function fence(x0, x1, y, h, f = "#e6cfa6", dk = "#cdb085", gap = 20) {
    let o = P(`M${x0},${y - h * .72} H${x1} V${y - h * .6} H${x0}Z`, dk, 2.2) + P(`M${x0},${y - h * .32} H${x1} V${y - h * .2} H${x0}Z`, dk, 2.2);
    for (let x = x0 + 6; x < x1; x += gap) o += P(`M${x - 5},${y} V${y - h + 5} L${x},${y - h} L${x + 5},${y - h + 5} V${y}Z`, f, 2.2) + F(`M${x + 1.5},${y - 2} V${y - h + 6} L${x + 3.6},${y - h + 7.5} V${y - 2}Z`, dk, .7);
    return o;
  }
  // a windmill, foot centre at x,y (wooden tower, four lattice sails turned by rot)
  function windmill(x, y, s, rot, c = { wall: "#e9cfa4", wallD: "#d6b588", roof: "#b9785a", roofD: "#a0664c", sail: "#f7eedd", frame: "#a8754e" }) {
    let o = "";
    const H = 150;
    o += P(`M-38,0 L-24,-${H} H24 L38,0Z`, c.wall, 2.6);
    o += F(`M14,-${H - 2} H23 L36,-2 H22Z`, c.wallD);
    for (let i = 1; i < 7; i++) { const yy = -i * 21, hw = 38 - (14 * i * 21) / H; o += L(`M${n1(-hw + 2)},${yy} H${n1(hw - 2)}`, "#c9a57a", 1.4); }
    o += P(`M-11,0 V-30 Q-11,-42 0,-42 Q11,-42 11,-30 V0Z`, "#a8754e", 2.4) + L(`M0,-41 V0`, "#8a5e40", 1.3) + Ci(6, -18, 1.6, O, 0);
    o += P(`M-9,-86 h18 v18 h-18Z`, "#a8d0dc", 2.2) + L(`M0,-86 v18 M-9,-77 h18`, O, 1.6);
    o += P(`M-10,-${H + 1} H10`, "none", 0);
    o += P(`M-31,-${H - 4} Q-30,-${H + 34} 0,-${H + 40} Q30,-${H + 34} 31,-${H - 4}Z`, c.roof, 2.6);
    o += F(`M8,-${H + 37} Q26,-${H + 30} 27,-${H - 6} H17 Q16,-${H + 22} 8,-${H + 37}Z`, c.roofD);
    o += P(`M-33,-${H - 8} H33 V-${H - 1} H-33Z`, c.wallD, 2.2);
    // sails
    let sails = "";
    for (let i = 0; i < 4; i++) {
      let sl = P(`M-3,-6 V-112 H3 V-6Z`, c.frame, 2.2);
      sl += P(`M4,-24 H26 V-110 H4Z`, c.sail, 2.2);
      for (let j = 0; j < 5; j++) sl += L(`M4,${-24 - j * 17.2} H26`, c.frame, 1.5);
      sl += L(`M15,-24 V-110`, c.frame, 1.5);
      sails += G(0, 0, sl, rot + i * 90);
    }
    o += G(0, -H - 8, sails + Ci(0, 0, 8, "#a8754e", 2.4) + Ci(0, 0, 2.5, O, 0));
    return G(x, y, o, 0, s);
  }
  // a watering can, foot centre at x,y
  function wateringCan(x, y, s, f = "#8fc0c4", dk = "#74a7ad") {
    let o = P(`M18,-16 L70,-60 L76,-53 L24,-4Z`, f, 2.4) + G(73, -57, P(`M-4,-11 Q2,-13 6,-10 V10 Q2,13 -4,11Z`, dk, 2.2) + Ci(2, -4, 1, O, 0) + Ci(2, 2, 1, O, 0) + Ci(2, 8, 1, O, 0) + Ci(2, -9, 0, O, 0), -40);
    o += P(`M-26,-58 Q0,-92 26,-58`, "none", 6) + L(`M-26,-58 Q0,-92 26,-58`, f, 3.5);
    o += P(`M-32,0 Q-38,-30 -30,-58 H30 Q38,-30 32,0Z`, f, 2.6) + F(`M18,-56 H29 Q35,-30 30,-3 H20 Q24,-30 18,-56Z`, dk);
    o += El(0, -58, 31, 6, dk, 2.2) + El(0, -58, 22, 3.4, "#5f8f96", 0) + P(`M-33,-7 H33 L32,0 H-32Z`, dk, 2.2);
    o += F(`M-24,-46 Q-25,-28 -22,-12`, "none") + L(`M-24,-46 Q-25,-28 -22,-12`, "#cfe6e4", 3);
    return G(x, y, o, 0, s);
  }
  // a garden snail, foot at x,y, facing right
  function snail(x, y, s, shell = "#e8b48a", flip = false) {
    let o = P(`M-16,0 Q-18,-6 -8,-6 H12 Q16,-6 18,-14 Q20,-18 22,-12 Q24,-2 14,0Z`, "#d9cbb0", 2);
    o += L(`M18,-14 L16,-24 M21,-13 L24,-22`, O, 1.6) + Ci(16, -24, 1.8, O, 0) + Ci(24, -22, 1.8, O, 0);
    o += Ci(0, -14, 12, shell, 2.2) + L(`M0,-14 m-1,0 a3,3 0 1 1 3,3 a6,6 0 1 1 -7,-7 a9,9 0 0 1 11,1`, "#c48e66", 1.6);
    return G(x, y, o, 0, flip ? -s : s).replace(`scale(${-s})`, `scale(${-s} ${s})`);
  }
  // a round beetle, centre x,y, angle r
  function beetle(x, y, s, r, f = "#5f8fc4", lit = "#8fb5de") {
    let o = L(`M-7,-2 L-12,-6 M-7,3 L-13,4 M-6,7 L-10,11 M7,-2 L12,-6 M7,3 L13,4 M6,7 L10,11`, O, 1.6);
    o += P(`M-5,-9 Q0,-14 5,-9 L4,-6 H-4Z`, "#4a4a5a", 1.8) + L(`M-2,-12 L-5,-17 M2,-12 L5,-17`, O, 1.4);
    o += El(0, 2, 9, 10, f, 2) + L(`M0,-7 V12`, O, 1.4) + El(-4, -1, 2, 3, lit, 0) + Ci(4, 4, 1.4, "#3d5f8a", 0) + Ci(-4, 7, 1.2, "#3d5f8a", 0);
    return G(x, y, o, r, s);
  }
  // a flowerpot, foot centre at x,y, with a plant inside drawn by plant(rimY)
  function pot(x, y, w, h, f = "#d4875e", rim = "#e09a70", dk = "#be7350") {
    const t = w / 2, b = t - w * .14;
    return P(`M${n1(x - t)},${n1(y - h)} L${n1(x - b)},${y} H${n1(x + b)} L${n1(x + t)},${n1(y - h)}Z`, f, 2.4) +
      F(`M${n1(x + t - w * .22)},${n1(y - h)} L${n1(x + b - w * .18)},${y - 1.5} H${n1(x + b - 1)} L${n1(x + t - 1)},${n1(y - h)}Z`, dk) +
      P(`M${n1(x - t - 4)},${n1(y - h - 10)} H${n1(x + t + 4)} V${n1(y - h)} H${n1(x - t - 4)}Z`, rim, 2.4) + L(`M${n1(x - t)},${n1(y - h - 7)} H${n1(x - t * .2)}`, "#f2c3a0", 1.6);
  }
  // a pumpkin, foot centre at x,y
  function pumpkin(x, y, s, f = "#f0a25c", dk = "#de8a46", lit = "#f8c184") {
    let o = P(`M0,-40 Q-6,-48 -2,-54 L4,-53 Q2,-46 6,-40Z`, "#8a9a52", 2);
    o += El(-20, -20, 18, 20, f, 2.4) + El(20, -20, 18, 20, f, 2.4) + El(0, -21, 18, 22, f, 2.4);
    o += F(`M-30,-30 Q-34,-20 -30,-10 Q-27,-22 -30,-30Z`, lit) + F(`M28,-10 Q36,-20 30,-34 Q34,-20 24,-6Z`, dk);
    o += L(`M-6,-38 Q-10,-21 -6,-4 M6,-38 Q10,-21 6,-4`, dk, 1.6);
    o += L(`M4,-44 Q14,-52 20,-46 Q22,-42 18,-40`, "#7c9a4e", 1.8);
    return G(x, y, o, 0, s);
  }
  // a sunflower: stem with leaves, a head of pointed petals round a seed disc; head at (hx,hy) radius r, tilt a
  function sunflower(x, y, hx, hy, r, a = 0, sd = 1) {
    seed(sd);
    const bend = rr(-1, 1) * Math.abs(y - hy) * .14, cx = (x + hx) / 2 + bend, cy = (y + hy) / 2, ey = hy + r * .4;
    const qp = (t) => [(1 - t) * (1 - t) * x + 2 * (1 - t) * t * cx + t * t * hx, (1 - t) * (1 - t) * y + 2 * (1 - t) * t * cy + t * t * ey];
    let o = stem(`M${x},${y} Q${n1(cx)},${n1(cy)} ${hx},${n1(ey)}`, "#6f9a52", Math.max(2.4, r * .13));
    const n = 3 + (sd % 3), side0 = sd % 2 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const t = .16 + i * (.7 / n) + rr(-.03, .03), [lx, ly] = qp(t), side = (i % 2 ? 1 : -1) * side0, l = r * rr(1, 1.35) * (1 - t * .25);
      o += G(lx, ly, `<path d="M0,0 C${n1(l * .5)},${n1(-l * .1)} ${n1(l * .5)},${n1(-l * .8)} 0,${n1(-l)} C${n1(-l * .5)},${n1(-l * .8)} ${n1(-l * .5)},${n1(-l * .1)} 0,0Z" fill="${i % 2 ? "#7fae5e" : "#6e9e52"}" ${st(1.8)}/>` +
        L(`M0,-2 Q${n1(l * .06)},${n1(-l * .5)} 0,${n1(-l + 4)}`, "#5b8a48", 1.2, .8) + L(`M0,${n1(-l * .4)} l${n1(l * .2)},-${n1(l * .14)} M0,${n1(-l * .6)} l-${n1(l * .18)},-${n1(l * .12)}`, "#5b8a48", 1, .6), side * rr(48, 78));
    }
    if (sd % 3 === 2) { const [bx, by] = qp(.55); o += stem(`M${n1(bx)},${n1(by)} q${side0 * 10},-6 ${side0 * 14},-${n1(r * .5)}`, "#6f9a52", 2) + Ci(bx + side0 * 14, by - r * .5 - 3, r * .18 + 2, "#8fb86a", 1.8) + F(`M${n1(bx + side0 * 14 - 2)},${n1(by - r * .5 - 6)} l2,-3 l2,3Z`, "#f6c64a"); }
    let hd = "";
    for (let i = 0; i < 16; i++) { const an = i * 22.5; hd += G(0, 0, `<path d="M0,${n1(-r * .5)} Q${n1(r * .2)},${n1(-r * .8)} 0,${n1(-r * 1.05)} Q${n1(-r * .2)},${n1(-r * .8)} 0,${n1(-r * .5)}Z" fill="${i % 2 ? "#f6c64a" : "#f9d468"}" ${st(1.8)}/>`, an + 11); }
    for (let i = 0; i < 16; i++) { const an = i * 22.5; hd += G(0, 0, `<path d="M0,${n1(-r * .45)} Q${n1(r * .22)},${n1(-r * .72)} 0,${n1(-r * .95)} Q${n1(-r * .22)},${n1(-r * .72)} 0,${n1(-r * .45)}Z" fill="#fbdc7c" ${st(1.8)}/>`, an); }
    hd += Ci(0, 0, r * .52, "#9a6238", 2.2) + Ci(0, 0, r * .36, "#7f4e2c", 0);
    for (let i = 0; i < 14; i++) { const an = i * 2.4, d = r * .42 * Math.sqrt((i + .5) / 14); hd += Ci(Math.cos(an) * d, Math.sin(an) * d, r * .045, "#c08a52", 0); }
    hd += F(`M${n1(-r * .34)},${n1(-r * .2)} A${n1(r * .4)},${n1(r * .4)} 0 0 1 ${n1(r * .1)},${n1(-r * .42)} A${n1(r * .32)},${n1(r * .32)} 0 0 0 ${n1(-r * .34)},${n1(-r * .2)}Z`, "#b47a48");
    return o + G(hx, hy, hd, a);
  }

  // ================================================================ 1. spring-daisy
  S["spring-daisy"] = {
    svg: () => {
      let o = "";
      // sky: fresh morning blue, a paler band toward the hills
      o += `<rect width="680" height="480" fill="#d3e7ee"/>`;
      // pale morning sun low on the left, far from the ribbon
      o += Ci(84, 132, 30, "#fbeab0", 2.4) + Ci(84, 132, 22, "#fcf0c4", 0);
      o += cloud(120, 66, .62) + cloud(612, 118, .9) + cloud(200, 150, .45) + cloud(470, 160, .5) + cloud(36, 210, .5);
      o += bird(560, 70, 1) + bird(580, 80, .8) + bird(150, 112, .7);
      // far hills with a line of distant trees
      o += P(`M-5,252 Q70,220 160,236 Q250,252 330,232 Q420,212 520,230 Q600,244 690,226 V480 H-5Z`, "#c3dcc9", 2.2);
      for (let i = 0; i < 13; i++) { const x = 20 + i * 52 + (i % 3) * 8; o += P(leafyD(x, 240 - (i % 2) * 6 - Math.sin(i) * 6, 10, 12, i), "#aacdb5", 1.8); }
      // the windmill hill on the right
      o += P(`M330,300 Q420,232 520,214 Q610,200 690,214 V480 H330Z`, "#b4d69c", 2.5);
      o += F(`M380,292 Q450,240 520,226 Q600,212 690,222 V236 Q600,226 530,240 Q460,256 400,296Z`, "#c4e0ac");
      o += windmill(566, 222, .78, 18);
      o += farTree(640, 218, 12, "#9cc99a", "#7fae7c", 4) + farTree(478, 232, 10, "#9cc99a", "#7fae7c", 6);
      // a blossom tree behind on the hill (background behind the friend is fine)
      o += tree(430, 262, 44, [[0, -6, 30, 24]], ["#e7a3b6", "#f2bcc9", "#f8d0d9", "#fde4ea"], "#9a6a48", 21);
      // meadow
      o += P(`M-5,300 Q120,270 250,286 Q360,298 460,284 Q580,268 690,284 V480 H-5Z`, "#a9d08c", 2.5);
      o += F(`M-5,312 Q120,284 250,298 Q360,309 460,296 Q580,280 690,296 V304 Q580,290 460,306 Q360,320 250,308 Q120,296 -5,322Z`, "#bcdb9f");
      // the blossom trees on the left
      o += tree(118, 296, 76, [[-6, -20, 58, 44], [-36, 8, 30, 24], [30, 6, 32, 24]], ["#e7a3b6", "#f2bcc9", "#f8d0d9", "#fde4ea"], "#9a6a48", 3);
      o += scatter(26, 40, 50, 180, 190, 290, (x, y) => (Math.hypot((x - 112) / 62, (y - 256) / 50) < .85 ? bloom(x, y, 4, "#fdf3f4", "#e98aa2") : ""), false);
      o += tree(10, 300, 58, [[4, -10, 40, 34]], ["#e7a3b6", "#f2bcc9", "#f8d0d9", "#fde4ea"], "#9a6a48", 9);
      // the fence across the meadow, broken by the garden gate path
      o += fence(-10, 248, 330, 34) + fence(436, 690, 330, 34);
      o += P(`M248,330 V286 M436,330 V286`, "none", 0) + P(`M244,330 V284 H252 V330Z`, "#cdb085", 2.2) + P(`M432,330 V284 H440 V330Z`, "#cdb085", 2.2) + Ci(248, 282, 5, "#cdb085", 2.2) + Ci(436, 282, 5, "#cdb085", 2.2);
      // the dirt path from the gate to the front (the friend stands on it)
      o += P(`M268,330 Q300,326 340,326 Q380,326 416,330 Q470,410 520,490 H160 Q210,410 268,330Z`, "#ecd9b2", 2.5);
      o += F(`M290,338 Q340,334 396,338 Q420,380 440,420 Q340,410 250,420 Q270,380 290,338Z`, "#f2e3c4");
      o += stone(222, 452, 12, 7) + stone(470, 462, 14, 8) + stone(256, 372, 7, 4) + stone(424, 364, 8, 4.5);
      // carrot beds: tilled soil with carrot tops in tidy rows
      const bed = (d, rows) => {
        let s = P(d, "#bd8b66", 2.5);
        rows.forEach(([x0, x1, y, k, sz]) => {
          s += L(`M${x0},${y + 3} H${x1}`, "#a87452", 2.2);
          for (let x = x0 + 6; x < x1 - 4; x += k) {
            s += El(x, y + 1, 4 * sz, 2.6 * sz, "#f29a58", 1.4);
            s += leaf(x, y, -24, 12 * sz, 3 * sz, "#7fb35c", "#5b8a48", 1.4) + leaf(x, y, 22, 11 * sz, 3 * sz, "#6ea650", "#5b8a48", 1.4) + leaf(x, y, 0, 14 * sz, 3.2 * sz, "#8fc06a", "#5b8a48", 1.4);
          }
        });
        return s;
      };
      o += bed(`M-10,346 L236,342 L212,378 L-10,388Z`, [[0, 222, 358, 18, .8], [0, 206, 376, 19, .9]]);
      o += bed(`M450,342 L690,346 V388 L474,378Z`, [[462, 680, 358, 18, .8], [478, 680, 376, 19, .9]]);
      o += bed(`M-10,402 L190,396 L160,438 L-10,446Z`, [[0, 176, 414, 22, 1.05], [0, 156, 434, 22, 1.1]]);
      o += bed(`M496,396 L690,402 V446 L524,438Z`, [[508, 680, 414, 22, 1.05], [528, 680, 434, 22, 1.1]]);
      // a little wheelbarrow of pulled carrots by the right bed
      o += G(604, 340, P(`M-30,-22 L28,-24 L20,0 H-22Z`, "#c9a57a", 2.4) + F(`M12,-23 L27,-23 L19,-1 H10Z`, "#b48d62") +
        El(-14, -26, 7, 4, "#f29a58", 1.5, -20) + El(0, -28, 7, 4, "#f4a868", 1.5, 10) + El(12, -26, 7, 4, "#f29a58", 1.5, -8) +
        leaf(-18, -28, -50, 12, 3, "#7fb35c", "#5b8a48", 1.3) + leaf(-2, -31, -10, 13, 3, "#8fc06a", "#5b8a48", 1.3) + leaf(14, -29, 30, 12, 3, "#7fb35c", "#5b8a48", 1.3) +
        L(`M-22,-4 L-46,-16`, O, 5.5) + L(`M-22,-4 L-46,-16`, "#a8754e", 2.6) + L(`M-10,0 L-12,12 M14,0 L16,12`, O, 2.4) + Ci(4, 8, 8, "#8a8f96", 2.4) + Ci(4, 8, 2.5, O, 0), 0, .9);
      // foreground: tulip rows and grasses on both sides
      const TC = [["#f4a7b9", "#e88ca2"], ["#f6b48e", "#ea9a72"], ["#f8d877", "#ecc15a"], ["#c9b3e6", "#b39bd6"], ["#fdf3e2", "#ecdcc4"]];
      let fg = "";
      for (let i = 0; i < 11; i++) { const x = -4 + i * 20 + (i % 2) * 6, c = TC[(i * 3) % 5]; if (x < 214) fg += tulip(x, 478 - (i % 2) * 6, 44 + (i % 3) * 8, c[0], c[1], 50 + i); }
      for (let i = 0; i < 11; i++) { const x = 478 + i * 20 + (i % 2) * 6, c = TC[(i * 2 + 1) % 5]; fg += tulip(x, 478 - (i % 2) * 6, 44 + ((i + 1) % 3) * 8, c[0], c[1], 70 + i); }
      fg += tuft(214, 474, 1) + tuft(470, 476, 1.1) + tuft(196, 470, .8) + tuft(500, 466, .8);
      // a basket of carrots on the left front corner
      fg += G(170, 428, P(`M-22,-18 Q0,-50 22,-18`, "none", 6) + L(`M-22,-18 Q0,-50 22,-18`, "#c9a57a", 3) +
        El(-10, -20, 8, 4.5, "#f29a58", 1.5, -30) + El(6, -21, 8, 4.5, "#f4a868", 1.5, 20) + leaf(-14, -22, -40, 13, 3, "#7fb35c", "#5b8a48", 1.3) + leaf(9, -23, 30, 13, 3, "#8fc06a", "#5b8a48", 1.3) +
        P(`M-26,-20 H26 L20,4 H-20Z`, "#d9b47e", 2.4) + L(`M-24,-12 H24 M-22,-4 H22`, "#bf955f", 1.6) + L(`M-14,-19 L-12,3 M0,-19 V3 M14,-19 L12,3`, "#bf955f", 1.4));
      o += fg;
      // drifting petals
      o += scatter(30, 7, 0, 680, 96, 470, (x, y, k) => petal(x, y, 4 + (k % 3), k % 2 ? "#f8d0d9" : "#fde4ea", k * 37));
      return o;
    },
  };

  // ---------- cottage-garden pieces ----------
  // a fern: fronds of paired leaflets springing from x,y
  function fern(x, y, len, angs, c = ["#5f8f56", "#7aa866", "#94bf7c"]) {
    let o = "";
    angs.forEach((a, k) => {
      const l = len * (1 - Math.abs(a) / 220);
      const at = (t) => [Math.sin(t * 1.2) * l * .25, -l * t];
      let lo = "", hi = "";
      for (let i = 1; i <= 9; i++) {
        const t = i / 10, [px, py] = at(t), ll = l * .2 * (1 - t * .7) + 2;
        lo += G(px, py, `<path d="${leafP(ll, ll * .34)}" fill="${c[0]}" ${st(1.1)}/>`, -62);
        hi += G(px, py, `<path d="${leafP(ll, ll * .34)}" fill="${i % 2 ? c[1] : c[2]}" ${st(1.1)}/>`, 62);
      }
      const d = [0, .25, .5, .75, .98].map(at).map((q) => q.map(n1).join(",")).join(" L");
      o += G(x, y, lo + L(`M${d}`, O, 3.4) + L(`M${d}`, "#6f9a52", 1.6) + hi, a);
    });
    return o;
  }
  // an allium: a tall stem with a round flower head (a ball of tiny florets)
  const allium = (x, y, h, c = "#c9b3e6", lit = "#ddd0f0", sd = 1) => {
    seed(sd); const hx = x + rr(-4, 4), hy = y - h;
    let o = stem(`M${x},${y} Q${x},${n1(y - h * .5)} ${n1(hx)},${n1(hy)}`, "#7fae5e", 2) + Ci(hx, hy, 9, c, 1.8);
    for (let i = 0; i < 7; i++) o += Ci(hx + Math.cos(i * 2.4) * 5 * Math.sqrt(i / 7), hy + Math.sin(i * 2.4) * 5 * Math.sqrt(i / 7) - 1, 1.6, lit, 0);
    return o;
  };
  // a hollyhock / foxglove spire: a stem with flowers stacked up it, smaller to the tip
  const spire = (x, y, h, c, cc, sd = 1) => {
    seed(sd);
    let o = stem(`M${x},${y} V${y - h}`, "#6f9a52", 2.4) + leaf(x, y - h * .15, -55, 18, 7, "#7fae5e") + leaf(x, y - h * .28, 55, 16, 6, "#6e9e52");
    for (let i = 0; i < 6; i++) {
      const t = .35 + i * .12, fy = y - h * t, r = 7.5 - i * .9, side = i % 2 ? 1 : -1;
      o += Ci(x + side * r * .5, fy, r, c, 1.8) + Ci(x + side * r * .5, fy, r * .32, cc, 0);
    }
    return o + El(x, y - h + 2, 3, 5, "#8fb86a", 1.6);
  };
  // a garden bench, foot centre x,y
  const bench = (x, y, s) => G(x, y,
    P(`M-48,0 V-26 M48,0 V-26`, "none", 0) + P(`M-46,-2 h7 v-56 h-7Z`, "#a8754e", 2.2) + P(`M39,-2 h7 v-56 h-7Z`, "#a8754e", 2.2) +
    P(`M-50,-58 H50 V-50 H-50Z`, "#c9935e", 2.2) + P(`M-50,-46 H50 V-39 H-50Z`, "#c9935e", 2.2) +
    P(`M-56,-26 H56 V-18 H-56Z`, "#d9a46c", 2.4) + P(`M-52,-18 h7 v18 h-7Z M45,-18 h7 v18 h-7Z`, "#a8754e", 2.2) +
    L(`M-48,-24 H40`, "#ecc08a", 1.6) + L(`M-46,-56 H30`, "#dcae78", 1.4), 0, s);
  // a wheelbarrow, foot centre x,y; load is drawn inside the tray (tray rim at y -26)
  const barrow = (x, y, s, load = "") => G(x, y, load + P(`M-34,-26 L32,-28 L22,0 H-24Z`, "#9cb7c4", 2.4) + F(`M14,-27 L31,-27 L21,-1 H12Z`, "#86a3b2") +
    L(`M-24,-4 L-52,-18`, O, 5.5) + L(`M-24,-4 L-52,-18`, "#a8754e", 2.6) + L(`M-12,0 L-14,12 M12,0 L14,12`, O, 2.4) + Ci(4, 8, 9, "#8a8f96", 2.4) + Ci(4, 8, 2.6, O, 0), 0, s);
  // ivy: small pointed heart leaves along a trailing strand
  const ivy = (pts, sd) => {
    seed(sd);
    let o = L(`M${pts.map((p) => p.join(",")).join(" L")}`, "#6a8a4a", 1.6);
    for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < 3; k++) {
      const t = k / 3, x = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t, y = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t;
      o += G(x, y, `<path d="M0,0 C4,-2 6,-6 3,-9 Q1,-8 0,-10 Q-1,-8 -3,-9 C-6,-6 -4,-2 0,0Z" fill="${(i + k) % 3 ? "#6c9c5a" : "#8fbf74"}" ${st(1.2)}/>`, rr(-70, 70) + (k % 2 ? 180 : 0));
    }
    return o;
  };

  // ================================================================ 2. spring-mabel
  S["spring-mabel"] = {
    svg: () => {
      let o = "";
      o += `<rect width="680" height="480" fill="#d6e4ea"/>`;
      // a soft little rainbow low on the left, behind the hills
      const RB = ["#f2b4ac", "#f6cfa6", "#f4e2aa", "#c4dfb4", "#b4d4e2", "#cbc0e4"];
      let rb = "";
      RB.forEach((c, i) => { const r = 146 - i * 6.5; rb += `<path d="M${n1(150 - r)},270 A${n1(r)},${n1(r)} 0 0 1 ${n1(150 + r)},270" fill="none" stroke="${c}" stroke-width="7"/>`; });
      o += rb + `<path d="M0.5,270 A149.5,149.5 0 0 1 299.5,270" fill="none" ${st(2)}/><path d="M36.25,270 A113.75,113.75 0 0 1 263.75,270" fill="none" ${st(2)}/>`;
      // the last grey rain cloud drifting off right; brighter clouds behind it
      o += cloud(470, 134, .5) + cloud(96, 70, .6) + cloud(330, 144, .42) + cloud(40, 176, .4);
      o += cloud(606, 100, 1.15, "#e3e4e8", "#d0d1d9", "#eeeff2") + cloud(540, 152, .55, "#e3e4e8", "#d0d1d9", "#eeeff2");
      const drop = (x, y, s) => G(x, y, `<path d="M0,-7 Q5,0 4,3 A4,4 0 0 1 -4,3 Q-5,0 0,-7Z" fill="#a9cde0" ${st(1.5)}/>`, 0, s);
      o += scatter(12, 3, 540, 680, 132, 220, (x, y) => drop(x, y, .85));
      o += bird(250, 118, .8) + bird(268, 110, .6);
      // far hills with far trees
      o += P(`M-5,246 Q90,224 190,236 Q300,250 400,232 Q520,214 690,236 V480 H-5Z`, "#c6dcc9", 2.2);
      o += farTree(200, 238, 10, "#a8ccb0", "#8fb898", 3) + farTree(312, 240, 11, "#a8ccb0", "#8fb898", 8) + farTree(410, 232, 9, "#a8ccb0", "#8fb898", 5);
      // a big garden tree behind the wall on the left
      o += tree(56, 270, 70, [[0, -24, 58, 46], [36, 4, 30, 24], [-34, 6, 28, 22]], ["#5f8f56", "#77a666", "#94bf7c", "#b5d698"], "#9a6a48", 61);
      // the cottage on the right
      let co = "";
      co += P(`M-72,0 V-86 H72 V0Z`, "#f3e3c6", 2.6) + F(`M46,-84 H70 V-2 H46Z`, "#e6d1ae");
      co += P(`M54,-118 V-150 H72 V-104Z`, "#c7947a", 2.4) + P(`M50,-154 H76 V-146 H50Z`, "#b47e66", 2.2);
      co += P(`M-90,-78 Q-60,-150 0,-160 Q60,-150 90,-78 Q0,-70 -90,-78Z`, "#c9876a", 2.6);
      co += F(`M20,-152 Q62,-140 84,-82 L70,-80 Q52,-132 20,-152Z`, "#b47258") + L(`M-70,-104 Q0,-112 70,-104 M-52,-130 Q0,-140 52,-130`, "#b47258", 2);
      co += P(`M-16,0 V-46 Q-16,-60 0,-60 Q16,-60 16,-46 V0Z`, "#8fb4c4", 2.4) + Ci(9, -24, 2, O, 0) + L(`M-16,-30 H16`, "#7aa0b2", 1.4);
      co += P(`M-60,-60 h30 v28 h-30Z`, "#cfe4ec", 2.4) + L(`M-45,-60 v28 M-60,-46 h30`, O, 1.6) + P(`M-64,-32 h38 v6 h-38Z`, "#c9876a", 2);
      co += P(`M30,-60 h28 v28 h-28Z`, "#cfe4ec", 2.4) + L(`M44,-60 v28 M30,-46 h28`, O, 1.6) + P(`M26,-32 h36 v6 h-36Z`, "#c9876a", 2);
      co += scatter(8, 9, -66, -26, -30, -22, (x, y) => bloom(x, y, 3.2, "#f4a7b9", "#f8d877"), false);
      co += scatter(8, 10, 28, 62, -30, -22, (x, y) => bloom(x, y, 3.2, "#c9b3e6", "#f8d877"), false);
      co += ivy([[-72, -2], [-76, -30], [-70, -56], [-74, -80]], 5) + ivy([[72, -4], [76, -26], [70, -48]], 6);
      o += G(586, 296, co);
      // hollyhocks rising behind the garden wall
      [[18, 120, "#f4a7b9", "#e07e98"], [44, 96, "#fdf3e2", "#f2c14e"], [176, 110, "#e88ca2", "#f8d877"], [206, 86, "#f6c3cf", "#e07e98"], [430, 104, "#f4a7b9", "#e07e98"], [462, 84, "#fdf3e2", "#f2c14e"]]
        .forEach(([x, h, c, cc], i) => { o += spire(x, 270, h, c, cc, 70 + i); });
      // the old stone garden wall with ivy, running behind the lawn up to the cottage
      let wall = P(`M-5,268 H498 V308 H-5Z`, "#d8cab2", 2.5);
      seed(13);
      [[272, 287], [289, 305]].forEach(([y0, y1], r) => {
        for (let x = -4 + r * 16; x < 494;) { const w = rr(24, 40); if (x + w > 494) break; wall += `<rect x="${n1(x + 1.5)}" y="${y0}" width="${n1(w - 3)}" height="${y1 - y0 - 3}" rx="5" fill="${R() > .5 ? "#e6dac4" : "#dfd1b9"}"/>`; x += w; }
      });
      wall += P(`M-5,260 H504 V270 H-5Z`, "#c4b398", 2.4) + P(`M488,252 h22 v58 h-22Z`, "#ccbca2", 2.4) + P(`M484,246 h30 v8 h-30Z`, "#bcab90", 2.2);
      wall += ivy([[110, 262], [118, 278], [112, 294], [120, 306]], 1) + ivy([[150, 262], [146, 276], [154, 290]], 2) + ivy([[260, 262], [268, 280], [262, 298]], 3) + ivy([[350, 262], [344, 276], [352, 290], [346, 304]], 4) + ivy([[96, 262], [180, 262], [270, 262], [360, 262]], 7);
      o += wall;
      // lawn
      o += P(`M-5,306 H690 V480 H-5Z`, "#acd291", 2.5);
      o += F(`M-5,310 H690 V318 Q340,326 -5,318Z`, "#bfdea6");
      // flower beds along the wall and by the cottage, with varied blooms
      o += P(`M-5,308 H226 Q232,320 222,328 H-5Z`, "#a87a58", 2.4) + P(`M458,308 H690 V328 H468 Q456,320 458,308Z`, "#a87a58", 2.4);
      const TC = [["#f4a7b9", "#e88ca2"], ["#f6b48e", "#ea9a72"], ["#f8d877", "#ecc15a"], ["#c9b3e6", "#b39bd6"], ["#fdf3e2", "#ecdcc4"]];
      let bedL = "", bedR = "";
      for (let i = 0; i < 11; i++) {
        const x = 4 + i * 21, y = 324;
        bedL += i % 3 === 0 ? allium(x, y, 34 + (i % 2) * 8, "#c9b3e6", "#ddd0f0", 80 + i) : i % 3 === 1 ? tulip(x, y, 26, TC[i % 5][0], TC[i % 5][1], 90 + i) : stem(`M${x},${y} V${y - 18}`) + daisy(x, y - 20, 7);
      }
      for (let i = 0; i < 10; i++) {
        const x = 470 + i * 22, y = 324;
        bedR += i % 3 === 0 ? tulip(x, y, 26, TC[(i + 2) % 5][0], TC[(i + 2) % 5][1], 100 + i) : i % 3 === 1 ? allium(x, y, 36, "#f2b4c4", "#f8d4de", 110 + i) : stem(`M${x},${y} V${y - 16}`) + daisy(x, y - 18, 7, "#f8d877", "#c98a3e");
      }
      o += bedL + bedR;
      // the bench on the left lawn, a little pot of tulips beside it; the barrow of potted flowers on the right
      o += bench(104, 384, .95) + pot(176, 386, 22, 18, "#d4875e", "#e09a70", "#be7350") + tulip(172, 358, 18, "#f6b48e", "#ea9a72", 121) + tulip(180, 358, 22, "#f4a7b9", "#e88ca2", 122);
      o += barrow(588, 392, 1, pot(-16, -24, 20, 16) + daisy(-18, -50, 7) + stem(`M-18,-44 V-40`) + pot(10, -26, 18, 14, "#c98a68", "#d89c7a", "#b37658") + allium(10, -40, 18, "#c9b3e6", "#ddd0f0", 130) + leaf(-4, -28, 30, 16, 6, "#7fae5e"));
      // wet flagstones winding from the cottage door to the front, where the friend stands
      const flag = (x, y, rx, ry, sd) => { seed(sd); const k = rr(.85, 1.1); return P(`M${n1(x - rx)},${n1(y)} Q${n1(x - rx * .95)},${n1(y - ry * k)} ${n1(x - rx * .2)},${n1(y - ry)} Q${n1(x + rx * .9)},${n1(y - ry * 1.05)} ${n1(x + rx)},${n1(y - ry * .1)} Q${n1(x + rx * .95)},${n1(y + ry * .9)} ${n1(x + rx * .1)},${n1(y + ry)} Q${n1(x - rx * .9)},${n1(y + ry * k)} ${n1(x - rx)},${n1(y)}Z`, "#d9cfbf", 2.2) +
        F(`M${n1(x - rx * .6)},${n1(y - ry * .3)} Q${n1(x - rx * .1)},${n1(y - ry * .8)} ${n1(x + rx * .4)},${n1(y - ry * .55)} Q${n1(x - rx * .1)},${n1(y - ry * .45)} ${n1(x - rx * .6)},${n1(y - ry * .3)}Z`, "#efe8dc"); };
      [[560, 334, 13, 4], [530, 346, 15, 5], [494, 358, 17, 5], [452, 372, 20, 6], [408, 388, 24, 7], [370, 408, 28, 8], [344, 432, 34, 9], [356, 460, 42, 11], [300, 456, 22, 7]].forEach(([x, y, a, b], i) => { o += flag(x, y, a, b, 140 + i); });
      // small puddles that hold the sky
      const puddle = (x, y, rx, ry) => El(x, y, rx, ry, "#c4dce6", 2.2) + F(`M${n1(x - rx * .7)},${n1(y - ry * .1)} Q${x},${n1(y - ry * .7)} ${n1(x + rx * .5)},${n1(y - ry * .3)} Q${x},${n1(y - ry * .3)} ${n1(x - rx * .7)},${n1(y - ry * .1)}Z`, "#e2eef2") +
        El(x + rx * .25, y + ry * .1, rx * .3, ry * .3, "none", 0).replace(`fill="none"`, `fill="none" stroke="#9fc0cf" stroke-width="1.3"`);
      o += puddle(250, 350, 22, 5) + puddle(494, 420, 26, 6) + puddle(190, 430, 22, 5);
      o += scatter(40, 31, 0, 680, 330, 470, (x, y, k) => (k % 2 ? tuft(x, y, .45, "#94c27a", "#b6d99c") : Ci(x, y, 1.6, "#9cc884", 0)));
      // left foreground: ferns, the watering can with two snails, pots of tulips, stones
      let lf = "";
      lf += fern(-6, 482, 84, [-10, 18, 42, 64]);
      lf += pot(46, 466, 40, 34) + tulip(36, 422, 30, "#f4a7b9", "#e88ca2", 81) + tulip(50, 422, 38, "#f6b48e", "#ea9a72", 82) + tulip(62, 422, 28, "#c9b3e6", "#b39bd6", 83);
      lf += wateringCan(128, 470, .9);
      lf += snail(114, 418, .7, "#e8b48a") + snail(146, 466, .65, "#d9a4c4", true);
      lf += fern(214, 482, 56, [-40, -16, 8]);
      lf += stone(196, 476, 12, 6) + tuft(84, 480, 1) + tuft(176, 480, .9);
      // right foreground: a hosta with a beetle and raindrops, a fern, a pot of daisies, stones
      let rf = "";
      rf += fern(686, 482, 90, [-64, -40, -16, 8]);
      const hosta = [[540, -46, 62, 24], [556, -18, 58, 24], [574, 8, 62, 26], [606, -34, 66, 26], [624, 0, 62, 26], [596, 30, 54, 22]];
      hosta.forEach(([x, r, l, w], i) => { rf += G(x, 484, `<path d="${leafP(l, w)}" fill="${i % 2 ? "#7fae6a" : "#6c9c5a"}" ${st(2.2)}/>` + L(`M0,-3 V${-l + 6}`, "#a6cc8a", 2) + L(`M0,${n1(-l * .35)} l${n1(w * .5)},-${n1(l * .15)} M0,${n1(-l * .55)} l-${n1(w * .5)},-${n1(l * .14)} M0,${n1(-l * .5)} l${n1(w * .45)},-${n1(l * .14)}`, "#5b8a48", 1.2), r); });
      rf += beetle(600, 446, 1, 30) + drop(552, 448, .8) + drop(628, 436, .7);
      rf += pot(484, 474, 36, 30, "#c98a68", "#d89c7a", "#b37658") + stem(`M474,438 V444 M494,432 V444 M484,428 V444`) + daisy(474, 432, 8, "#f4a7b9", "#f8d877") + daisy(494, 426, 7.5, "#fdf3e2", "#f2c14e") + daisy(484, 420, 7, "#f4a7b9", "#f8d877");
      rf += stone(662, 410, 14, 7) + tuft(464, 480, 1);
      o += lf + rf;
      // a few drops still falling
      o += scatter(8, 21, 0, 680, 300, 420, (x, y) => drop(x, y, .55));
      return o;
    },
  };

  // ================================================================ 3. summer-capy
  S["summer-capy"] = {
    svg: () => {
      let o = "";
      // sunset sky in flat bands
      o += `<rect width="680" height="480" fill="#f6d5bc"/>`;
      // layered sunset clouds: a lilac back layer, a rosy middle, peach-lit fronts
      o += cloud(70, 58, 1, "#e8c2cc", "#dbb0bc", "#f0d2d8") + cloud(150, 40, .7, "#f2cfd2", "#e6bcc2", "#f9e2e2") + cloud(28, 104, .7, "#f6dccf", "#ecc8bc", "#fbeae0");
      o += cloud(600, 50, 1.05, "#e8c2cc", "#dbb0bc", "#f0d2d8") + cloud(660, 92, .75, "#f2cfd2", "#e6bcc2", "#f9e2e2") + cloud(548, 100, .55, "#f6dccf", "#ecc8bc", "#fbeae0");
      o += cloud(300, 128, .55, "#f2cfd2", "#e6bcc2", "#f9e2e2") + cloud(380, 112, .4, "#f6dccf", "#ecc8bc", "#fbeae0");
      // long sunset clouds
      const streak = (x, y, w, f) => P(`M${x},${y} Q${x + w * .2},${y - 9} ${x + w * .45},${y - 6} Q${x + w * .7},${y - 14} ${x + w},${y} Z`, f, 2);
      o += streak(20, 120, 150, "#f6d6c8") + streak(520, 110, 170, "#f6d6c8") + streak(400, 176, 120, "#f9e0c4") + streak(80, 196, 110, "#f9e0c4") + streak(560, 214, 100, "#fcead0");
      o += cloud(610, 150, .55, "#f9e2d4", "#efc9bb", "#fdf0e6") + cloud(100, 150, .5, "#f9e2d4", "#efc9bb", "#fdf0e6");
      o += bird(470, 120, 1) + bird(490, 132, .8) + bird(180, 160, .7);
      // the low sun sinking on the right into the lagoon
      o += Ci(500, 268, 36, "#fbd27e", 2.4) + Ci(500, 268, 27, "#fcdf9c", 0);
      // far islands
      o += P(`M-5,272 Q40,240 90,256 Q130,236 180,262 L190,272Z`, "#cfa8b8", 2.2) + P(`M560,272 Q600,248 640,256 Q670,244 690,250 V272Z`, "#cfa8b8", 2.2);
      o += P(`M300,272 Q330,262 360,268 Q380,262 400,272Z`, "#d9b5bf", 2);
      // lagoon water
      o += P(`M-5,272 H690 V480 H-5Z`, "#a9d2cf", 2.5);
      o += P(`M-5,272 Q60,262 120,266 Q160,260 200,272Z`, "#d9b3bf", 2) + P(`M590,272 Q630,258 690,262 V272Z`, "#d9b3bf", 2);
      // sun path on the water: flat bands
      [[274, 70], [284, 56], [296, 66], [310, 46], [326, 54], [344, 36], [364, 40]].forEach(([y, w], i) => { o += P(`M${500 - w / 2},${y} H${500 + w / 2}`, "none", 0) + L(`M${500 - w / 2 + (i % 2) * 6},${y} H${500 + w / 2 - (i % 2) * 6}`, "#fbe2a6", 4); });
      // ripples
      o += scatter(22, 13, 0, 680, 300, 400, (x, y, k) => L(`M${n1(x - 12)},${n1(y)} q6,-3 12,0 q6,3 12,0`, k % 2 ? "#c9e6de" : "#8fc0bd", 1.6));
      // the little sailboat far out
      o += G(214, 284, P(`M-22,0 H22 L16,8 H-16Z`, "#c9876a", 2) + L(`M0,0 V-40`, O, 2) + P(`M2,-38 L22,-4 H2Z`, "#fdf3e2", 2) + P(`M-2,-30 L-16,-4 H-2Z`, "#f6c3b0", 2) + L(`M-18,12 h36`, "#8fc0bd", 1.6));
      // lily pads on both sides of the water
      const pad = (x, y, r, rot, fl) => { const a1 = rot * Math.PI / 180 - .32, a2 = rot * Math.PI / 180 + .32, ry = r * .4; return `<path d="M${x},${y} L${n1(x + Math.cos(a1) * r)},${n1(y + Math.sin(a1) * ry)} A${r},${n1(ry)} 0 1 0 ${n1(x + Math.cos(a2) * r)},${n1(y + Math.sin(a2) * ry)}Z" fill="#8fbf7a" ${st(2)}/>` + L(`M${x},${y} L${n1(x - Math.cos(a1) * r * .6)},${n1(y - Math.sin(a1 + .5) * ry * .6)} M${x},${y} L${n1(x - Math.cos(a2) * r * .55)},${n1(y - Math.sin(a2 - .5) * ry * .55)}`, "#a9d08e", 1.4) +
        (fl ? G(x - r * .2, y - r * .2, [-40, -20, 0, 20, 40].map((a) => G(0, 0, `<path d="M0,0 Q5,-6 0,-14 Q-5,-6 0,0Z" fill="${a ? "#f6c3cf" : "#fbd9e1"}" ${st(1.4)}/>`, a)).join("") + El(0, -2, 5, 3, "#f8d877", 1.3)) : ""); };
      // rocks in the shallows with a ring of foam, and a little fish leaping
      const rock = (x, y, rx, ry) => El(x, y + 2, rx * 1.5, ry * .7, "none", 0).replace(`fill="none"`, `fill="none" stroke="#e8f4ee" stroke-width="2.4"`) + stone(x, y, rx, ry, "#b7a6a8", "#cdbfbf");
      o += rock(120, 380, 18, 12) + rock(150, 386, 10, 7) + rock(612, 378, 20, 13) + rock(580, 384, 9, 6) + rock(40, 340, 12, 8);
      o += G(400, 322, P(`M-10,0 Q-2,-8 8,-3 L13,-7 L12,1 Q2,5 -10,0Z`, "#f2b08e", 1.8) + Ci(5, -2.5, 1, O, 0), -20);
      o += scatter(10, 19, 0, 680, 290, 380, (x, y) => L(`M${n1(x - 16)},${n1(y)} H${n1(x + 16)}`, "#c4e2da", 2.2));
      // a fish jumping ring
      o += El(400, 330, 16, 4, "none", 0).replace(`fill="none"`, `fill="none" stroke="#d6ece4" stroke-width="1.8"`) + El(400, 330, 26, 7, "none", 0).replace(`fill="none"`, `fill="none" stroke="#c9e6de" stroke-width="1.4"`);
      // the sandy shore: a curved beach, wider at the sides; the friend stands on it
      o += P(`M-5,394 Q90,392 180,404 Q340,420 500,404 Q600,392 690,388 V480 H-5Z`, "#f3dcae", 2.5);
      o += L(`M-5,400 Q90,398 180,410 Q340,426 500,410 Q600,398 690,394`, "#fdf3e2", 4);
      o += F(`M100,430 Q340,452 600,428 Q500,446 340,450 Q180,450 100,430Z`, "#f8e6c2");
      o += scatter(36, 17, 0, 680, 420, 478, (x, y) => Ci(x, y, 1.4, "#e0c48e", 0), false);
      // palms: a curving ringed trunk, feathered fronds with notched lower edges, coconuts
      const frond = (len, ang, mir, cols) => {
        const q = (t) => [len * (2 * (1 - t) * t * .5 + t * t), len * (2 * (1 - t) * t * -.32 + t * t * .34)];
        const tg = (t) => { const dx = len * (2 * (1 - t) * .5 + 2 * t * .5), dy = len * (2 * (1 - t) * -.32 + 2 * t * (.34 + .32)); const m = Math.hypot(dx, dy); return [dx / m, dy / m]; };
        const top = [], bot = [], rib = [];
        const N = 16;
        for (let i = 0; i <= N; i++) {
          const t = i / N, [x, y] = q(t), [dx, dy] = tg(t), nx = dy, ny = -dx;
          const w = len * .15 * Math.pow(Math.sin(Math.PI * Math.min(t, .999)), .6) * (1 - .35 * t) + (i === 0 ? 3 : 0);
          top.push([x + nx * w * .45, y + ny * w * .45]); rib.push([x, y]);
          bot.push([x - nx * w * (i % 2 ? 1.15 : .45) + (i % 2 ? dx * w * .5 : 0), y - ny * w * (i % 2 ? 1.15 : .45) + (i % 2 ? dy * w * .5 : 0)]);
        }
        const pl = (a) => a.map((p) => n1(p[0]) + "," + n1(p[1])).join(" L");
        let s = P(`M${pl(top)} L${pl(bot.slice().reverse())}Z`, cols[0], 2.2);
        s += F(`M${pl(top)} L${pl(rib.slice().reverse())}Z`, cols[1]);
        s += L(`M${pl(rib)}`, cols[2], 1.6);
        return `<g transform="rotate(${ang})${mir ? " scale(-1 1)" : ""}">${s}</g>`;
      };
      const palm = (x, y, h, lean, sd) => {
        const tx = x + lean, ty = y - h;
        let p = P(`M${x - 12},${y} Q${n1(x + lean * .15 - 10)},${n1(y - h * .6)} ${tx - 6},${ty} H${tx + 6} Q${n1(x + lean * .15 + 10)},${n1(y - h * .6)} ${x + 12},${y}Z`, "#c79a6c", 2.6);
        for (let i = 1; i < 10; i++) { const t = i / 10, cx = x + lean * (t * t * .85 + t * .15), cy = y - h * t, hw = 11 - t * 5; p += L(`M${n1(cx - hw + 1)},${n1(cy)} q${n1(hw - 1)},4 ${n1(hw * 2 - 2)},0`, "#a87a52", 1.6); }
        p += F(`M${x + 4},${y - 4} Q${n1(x + lean * .15 + 6)},${n1(y - h * .6)} ${tx + 3},${ty + 6} L${tx + 5},${ty + 6} Q${n1(x + lean * .15 + 9)},${n1(y - h * .6)} ${x + 10},${y - 4}Z`, "#b48759");
        const back = ["#5f8a52", "#7aa866", "#4f7a45"], fr = ["#77a666", "#94c07c", "#5b8a48"];
        let f = "";
        [[-25, 0, 92], [-25, 1, 96], [-70, 0, 70], [-70, 1, 74]].forEach(([a, m, l]) => { f += frond(l, a, m, back); });
        [[8, 0, 112], [8, 1, 108], [-38, 0, 104], [-40, 1, 100], [40, 0, 80], [40, 1, 84]].forEach(([a, m, l]) => { f += frond(l, a, m, fr); });
        p += G(tx, ty, Ci(-7, 8, 7.5, "#9a6a48", 2.2) + Ci(7, 9, 7.5, "#a87652", 2.2) + Ci(0, 15, 7, "#9a6a48", 2.2) + f + El(0, -2, 9, 6, "#77a666", 2.2));
        return p;
      };
      o += palm(52, 476, 300, 54, 1) + palm(664, 470, 250, -58, 2) + palm(706, 470, 170, -30, 3);
      // a beach shrub at each corner
      o += crown(600, 470, 46, 22, ["#5f8f56", "#77a666", "#94bf7c", "#b5d698"], 41, 1.4) + crown(150, 486, 40, 18, ["#5f8f56", "#77a666", "#94bf7c", "#b5d698"], 43, 1.4);
      o += scatter(6, 44, 120, 180, 470, 482, (x, y) => bloom(x, y, 4, "#f6c3cf", "#f8d877"), false) + scatter(6, 45, 566, 640, 452, 470, (x, y) => bloom(x, y, 4, "#fdf3e2", "#f8d877"), false);
      // sand detail: shells, a starfish, pebbles, beach grass
      const shell = (x, y, s, f = "#f6c9c0") => G(x, y, `<path d="M-10,0 Q-12,-14 0,-16 Q12,-14 10,0 Q0,4 -10,0Z" fill="${f}" ${st(1.8)}/><path d="M-5,-1 L-3,-13 M0,0 V-15 M5,-1 L3,-13" fill="none" stroke="#e3a89e" stroke-width="1.3"/><path d="M-4,0 h8 v3 h-8Z" fill="${f}" ${st(1.6)}/>`, 0, s);
      const star = (x, y, s, r) => G(x, y, `<path d="M0,-14 L4,-5 L14,-4 L6,3 L9,13 L0,7 L-9,13 L-6,3 L-14,-4 L-4,-5Z" fill="#f2a983" ${st(1.8)}/>` + [0, 1, 2, 3, 4].map((i) => Ci(Math.cos(i * 1.256 - 1.57) * 6, Math.sin(i * 1.256 - 1.57) * 6, 1.1, "#fbd3b6", 0)).join(""), r, s);
      o += shell(150, 452, 1.1) + shell(196, 466, .8, "#fdf3e2") + star(110, 470, 1, 12) + shell(520, 458, 1, "#f9dcc0") + star(560, 444, .9, -20) + shell(620, 474, .9);
      o += stone(178, 438, 10, 6, "#e6d2b4", "#f3e6cf") + stone(490, 470, 12, 7, "#e6d2b4", "#f3e6cf");
      o += tuft(14, 476, 1.2, "#a3b96a", "#c4d48a") + tuft(206, 446, .8, "#a3b96a", "#c4d48a") + tuft(666, 470, 1.1, "#a3b96a", "#c4d48a") + tuft(470, 452, .8, "#a3b96a", "#c4d48a");
      return o;
    },
  };

  // ================================================================ 4. summer-cheese
  S["summer-cheese"] = {
    svg: () => {
      let o = "";
      o += `<rect width="680" height="480" fill="#c4e1ee"/>`;
      // the sun up in the right corner: flat, with a flat rim
      o += Ci(612, 64, 36, "#fbe08a", 2.6) + Ci(612, 64, 27, "#fbd66a", 0) + F(`M594,52 A22,22 0 0 1 614,40 A18,18 0 0 0 594,52Z`, "#fdeaa6");
      o += cloud(90, 76, .8) + cloud(520, 152, .7) + cloud(220, 140, .55) + cloud(400, 120, .5) + cloud(20, 190, .5);
      o += bird(130, 140, .8) + bird(150, 128, .7);
      // far hills, a far tree line and a fold of fields
      o += P(`M-5,246 Q100,216 200,232 Q320,250 420,226 Q540,204 690,232 V480 H-5Z`, "#b9d7b5", 2.2);
      for (let i = 0; i < 9; i++) o += farTree(30 + i * 80 + (i % 2) * 20, 244 - Math.sin(i * 1.3) * 8, 9 + (i % 3) * 2, "#9cc59a", "#82ae80", 40 + i);
      o += P(`M-5,276 Q160,256 340,270 Q520,284 690,262 V480 H-5Z`, "#cfdf96", 2.4);
      o += F(`M-5,286 Q160,266 340,280 Q520,294 690,272 V280 Q520,302 340,290 Q160,276 -5,296Z`, "#dde8a8");
      // a back row of small sunflowers across the field (background, behind the friend is fine)
      for (let i = 0; i < 16; i++) { const x = 10 + i * 44 + (i % 2) * 12, y = 300 - (i % 3) * 4; o += sunflower(x, y + 14, x + (i % 2 ? 3 : -3), y - 20, 12, (i % 2 ? 10 : -10), 60 + i); }
      // meadow ground
      o += P(`M-5,320 Q170,300 340,312 Q510,324 690,306 V480 H-5Z`, "#a8d08a", 2.5);
      o += F(`M-5,330 Q170,310 340,322 Q510,334 690,316 V324 Q510,344 340,332 Q170,320 -5,340Z`, "#bcdb9f");
      // the picnic blanket: rose with cream dots and a scalloped edge (no checks)
      const blanket = `M120,400 L210,346 H470 L560,400 Q340,416 120,400Z`;
      o += P(`M114,402 Q340,420 566,402 L560,412 Q340,428 120,412Z`, "#e7a49c", 2.4);
      o += P(blanket, "#f2bcb2", 2.6);
      seed(5);
      let dots = "";
      for (let r = 0; r < 4; r++) for (let c = 0; c < 14; c++) {
        const t = (r + .5) / 4, y = 346 + t * 54, x0 = 210 - t * 90, x1 = 470 + t * 90, x = x0 + (x1 - x0) * ((c + (r % 2) * .5 + .5) / 14);
        if (x < x1 - 6) dots += El(x, y, 3 + t * 1.4, 1.8 + t * .8, "#fdf3e2", 0);
      }
      o += dots;
      for (let i = 0; i < 14; i++) o += Ci(126 + i * 33, 410 + Math.sin(i / 13 * Math.PI) * 6, 4.5, "#fdf3e2", 1.6);
      // basket on the blanket at the left
      let bk = P(`M-30,-30 Q0,-74 30,-30`, "none", 6) + L(`M-30,-30 Q0,-74 30,-30`, "#d0a46e", 3.4);
      bk += P(`M-36,-32 H36 L28,0 H-28Z`, "#ddb67c", 2.6) + F(`M18,-31 H35 L28,-1 H16Z`, "#c89d64");
      for (let i = 0; i < 3; i++) bk += L(`M${-34 + i * 2},${-24 + i * 8} Q0,${-20 + i * 8} ${34 - i * 2},${-24 + i * 8}`, "#bf955f", 1.6);
      bk += P(`M-38,-36 H38 V-28 H-38Z`, "#c89d64", 2.4);
      bk += P(`M-26,-36 Q-22,-50 -6,-48 L-2,-36Z`, "#f6e3c2", 2) + L(`M-20,-42 l10,-2`, "#e5c99c", 1.4);
      bk += Ci(14, -42, 8, "#e8786a", 2.2) + L(`M14,-50 q2,-5 6,-6`, O, 1.6) + F(`M9,-45 a5,5 0 0 1 4,-3`, "none") + L(`M9,-44 a5,5 0 0 1 4,-3`, "#f6b0a4", 1.6);
      o += G(176, 392, bk);
      // lemonade on the right: a jug and two glasses with lemon slices
      let lm = P(`M-18,0 L-22,-50 Q-22,-58 -14,-60 H12 L20,-52 L14,-50 L18,0Z`, "#f7f1d8", 2.4);
      lm += F(`M-19,-2 L-21,-36 H17 L15,-2Z`, "#f7e08c") + L(`M-17,-34 H15`, "#fdf3c6", 2);
      lm += P(`M18,-44 Q32,-42 30,-26 Q28,-14 16,-14`, "none", 5.4) + L(`M18,-44 Q32,-42 30,-26 Q28,-14 16,-14`, "#f7f1d8", 2.4);
      lm += F(`M-14,-46 V-8`, "none") + L(`M-14,-44 V-10`, "#fffaf2", 2.6, .7);
      const glass = (x, s) => G(x, 0, P(`M-10,0 L-12,-30 H12 L10,0Z`, "#f7f1d8", 2.2) + F(`M-10.5,-2 L-11.5,-20 H11.5 L10.5,-2Z`, "#f7e08c") + Ci(8, -30, 7, "#f8d877", 2) + F(`M8,-30 m-5,0 a5,5 0 0 1 10,0Z`, "#fbe9a6") + L(`M-4,-28 V-36 L4,-44`, "#e8786a", 2.2), 0, s);
      o += G(500, 396, lm + glass(32, .9) + glass(56, .8));
      // a plate of sandwiches by the basket
      o += G(236, 384, El(0, 0, 22, 6, "#fdf3e2", 2.2) + P(`M-14,-2 L-2,-16 L10,-2Z`, "#f2d49a", 2) + F(`M-11,-4 H7 L8,-2 H-12Z`, "#9cc77a") + P(`M0,-3 L10,-14 L18,-3Z`, "#f2d49a", 2));
      // tall sunflowers framing both sides
      o += sunflower(30, 480, 50, 150, 34, -10, 1) + sunflower(108, 480, 120, 214, 28, 8, 2) + sunflower(-10, 480, 6, 270, 30, -6, 3);
      o += sunflower(650, 480, 628, 156, 34, 10, 5) + sunflower(574, 480, 560, 222, 28, -8, 6) + sunflower(690, 480, 680, 280, 30, 6, 7);
      // foreground grasses and clover
      o += tuft(60, 478, 1.3) + tuft(150, 476, 1.1) + tuft(210, 474, .9) + tuft(470, 476, .9) + tuft(540, 478, 1.2) + tuft(620, 474, 1.1);
      o += daisy(84, 456, 9) + daisy(196, 462, 8) + daisy(498, 460, 8) + daisy(600, 458, 9);
      o += beetle(124, 446, .9, -20, "#e8786a", "#f6b0a4");
      // the front meadow: grasses, daisies, clover, dropped seeds and petals (the middle is left as plain grass for the friend)
      const clover = (x, y, s) => G(x, y, [0, 120, 240].map((a) => G(0, 0, `<path d="M0,0 C-6,-3 -6,-10 0,-9 C6,-10 6,-3 0,0Z" fill="#7fb06a" ${st(1.2)}/>`, a)).join(""), 0, s);
      const seedD = (x, y, a) => G(x, y, `<path d="M0,-4.5 Q3,-1 2.2,3 Q0,4.5 -2.2,3 Q-3,-1 0,-4.5Z" fill="#8a6448" ${st(1)}/>` + L(`M0,-3 V2.5`, "#c9a57a", 1), a);
      const petalF = (x, y, a) => G(x, y, `<path d="M0,-7 Q3,-2 0,6 Q-3,-2 0,-7Z" fill="#f9d468" ${st(1.2)}/>`, a);
      o += scatter(60, 77, 0, 680, 412, 478, (x, y, k) => (x > 226 && x < 454 ? (k % 4 ? "" : Ci(x, y, 1.6, "#94c27a", 0)) :
        k % 5 === 0 ? daisy(x, y, 6) : k % 5 === 1 ? clover(x, y, .9) : k % 5 === 2 ? seedD(x, y, k * 40) : k % 5 === 3 ? tuft(x, y + 4, .7) : petalF(x, y, k * 33)), false);
      o += tuft(8, 470, 1.2) + tuft(214, 452, .8) + tuft(462, 450, .8) + tuft(676, 466, 1.1) + stone(196, 444, 10, 5) + stone(486, 470, 12, 6);
      return o;
    },
  };

  // ================================================================ 5. autumn-hazel
  S["autumn-hazel"] = {
    svg: () => {
      let o = "";
      o += `<rect width="680" height="480" fill="#f5dcb6"/>`;
      o += cloud(110, 70, .7, "#fbe9d6", "#f0d2b6", "#fdf3e8") + cloud(600, 104, .9, "#fbe9d6", "#f0d2b6", "#fdf3e8") + cloud(430, 160, .5, "#fbe9d6", "#f0d2b6", "#fdf3e8") + cloud(260, 140, .45, "#fbe9d6", "#f0d2b6", "#fdf3e8");
      o += bird(520, 64, 1) + bird(540, 76, .8) + bird(560, 66, .7);
      // the low gold sun peeking at the top left corner, flat
      o += Ci(34, 34, 30, "#fbdc8a", 2.4) + Ci(34, 34, 22, "#fce6a8", 0);
      // far hills in lilac and amber
      o += P(`M-5,248 Q90,220 190,236 Q300,252 400,228 Q520,206 690,232 V480 H-5Z`, "#e3c3a8", 2.2);
      for (let i = 0; i < 12; i++) { const x = 16 + i * 58, y = 240 - Math.sin(i * 1.1) * 8; o += i % 4 === 1 ? pine(x, y + 4, 26, ["#6f8f6a", "#7f9e72", "#9ab58a"]) : P(leafyD(x, y - 8, 10, 12, i), ["#e8a978", "#e4b562", "#d98b62"][i % 3], 1.8); }
      // the windmill hill on the left
      o += P(`M-5,276 Q60,212 170,206 Q270,204 350,268 Q400,300 440,320 H-5Z`, "#d9c27a", 2.5);
      o += F(`M10,262 Q70,220 170,214 Q240,214 300,252 L290,256 Q230,226 170,226 Q80,232 20,270Z`, "#e6d18c");
      o += windmill(150, 214, .78, 32, { wall: "#ecd2a6", wallD: "#d9b688", roof: "#b26a4e", roofD: "#985840", sail: "#f7eedd", frame: "#9a6848" });
      o += pine(250, 236, 60) + pine(282, 250, 44);
      // mid-ground autumn trees on the right
      const T1 = ["#d0743e", "#e08a4e", "#eca466", "#f6c288"], T2 = ["#c9963a", "#e0b04c", "#ecc66a", "#f6dc94"], T3 = ["#b65e42", "#c9744e", "#dc9466", "#ecb284"];
      o += tree(470, 286, 48, [[0, -10, 34, 30]], T2, "#8a5e40", 51) + pine(536, 284, 92) + tree(610, 290, 64, [[0, -16, 48, 40], [-34, 8, 24, 20]], T1, "#8a5e40", 53) + pine(670, 286, 74);
      // field
      o += P(`M-5,300 Q150,280 330,292 Q520,304 690,286 V480 H-5Z`, "#cbbf7a", 2.5);
      o += F(`M-5,310 Q150,290 330,302 Q520,314 690,296 V304 Q520,324 330,312 Q150,300 -5,320Z`, "#d8cd8c");
      // the windmill garden fence on the left
      o += fence(-10, 230, 336, 32, "#e2c49a", "#c9a476");
      // the scarecrow on the right, among the rows
      let sc = L(`M0,0 V-120`, O, 7) + L(`M0,0 V-120`, "#a8754e", 3.6) + L(`M-46,-84 H46`, O, 6.5) + L(`M-46,-84 H46`, "#a8754e", 3);
      sc += P(`M-30,-92 H30 L36,-80 L26,-74 L22,-40 H-22 L-26,-74 L-36,-80Z`, "#8fb0c8", 2.4) + P(`M-10,-70 h14 v12 h-14Z`, "#e8b45a", 1.8) + L(`M-8,-66 h10 M-3,-70 v12`, "#c9903e", 1.2);
      sc += P(`M-36,-80 l-10,4 l2,-6 l-4,-4 M36,-80 l10,4 l-2,-6 l4,-4`, "#e8cf7a", 1.8);
      sc += P(`M-22,-40 L-28,-24 L-18,-28 L-12,-20 L-6,-30 L2,-20 L8,-30 L16,-20 L18,-30 L28,-24 L22,-40Z`, "#e8cf7a", 2);
      sc += pumpkin(0, -95, .5, "#eea25e", "#da8a48", "#f8c184");
      sc += P(`M-30,-122 Q0,-130 30,-122 Q16,-118 14,-124 Q12,-146 0,-146 Q-12,-146 -14,-124 Q-16,-118 -30,-122Z`, "#c9904e", 2.4) + P(`M-14,-128 Q0,-132 14,-128 V-124 Q0,-128 -14,-124Z`, "#b8584a", 1.6);
      o += G(560, 360, sc, 0, .92);
      // a basket of apples and a stack of hay by the fence
      o += G(76, 368, P(`M-30,0 L-34,-34 H34 L30,0Z`, "#e6cc7e", 2.4) + L(`M-32,-24 H32 M-31,-12 H31`, "#cdb060", 1.6) + L(`M-20,-33 L-19,-1 M0,-33 V-1 M20,-33 L19,-1`, "#cdb060", 1.3));
      o += G(126, 368, P(`M-18,0 L-20,-24 H20 L18,0Z`, "#d9b47e", 2.2) + L(`M-19,-12 H19`, "#bf955f", 1.4) + Ci(-8, -28, 7, "#d9604e", 2) + Ci(6, -28, 7, "#e8786a", 2) + Ci(-1, -36, 6.5, "#d9604e", 2) + leaf(0, -42, 20, 9, 3, "#8a9a52", "#6f7f40", 1.3));
      // round hay rolls in the field
      const bale = (x, y, w, h) => { const d = w * .35;
        let b = P(`M${x},${y} V${y - h} H${x + w} V${y}Z`, "#e6c870", 2.4) + P(`M${x},${y - h} L${n1(x + d * .7)},${n1(y - h - d * .5)} H${n1(x + w + d * .7)} L${x + w},${y - h}Z`, "#f0d888", 2.4) + P(`M${x + w},${y} V${y - h} L${n1(x + w + d * .7)},${n1(y - h - d * .5)} V${n1(y - d * .5)}Z`, "#d4b25a", 2.4);
        b += L(`M${n1(x + w * .3)},${y} V${y - h} l${n1(d * .7)},-${n1(d * .5)} M${n1(x + w * .7)},${y} V${y - h} l${n1(d * .7)},-${n1(d * .5)}`, "#a8803a", 1.6);
        seed(x); for (let i = 0; i < 7; i++) { const sx = x + rr(4, w - 4), sy = y - rr(4, h - 4); b += L(`M${n1(sx)},${n1(sy)} l${n1(rr(-5, 5))},${n1(rr(-2, 2))}`, "#cfae58", 1.3); }
        return b + L(`M${x - 2},${y + 1} l-5,-3 M${x + w + 2},${y} l4,-4`, "#d9bd62", 1.6); };
      o += bale(178, 388, 40, 22) + bale(186, 366, 26, 18) + bale(470, 396, 44, 24) + bale(628, 384, 36, 20);
      // ground in front: a trodden path of fallen leaves where the friend stands
      o += P(`M-5,402 Q170,386 340,394 Q510,402 690,388 V480 H-5Z`, "#d8b87e", 2.5);
      o += F(`M150,420 Q340,408 540,416 Q520,446 340,450 Q170,448 150,420Z`, "#e4c792");
      // leaf piles at the sides, made of leaves
      const LC = ["#e08a4e", "#eca466", "#e0b04c", "#c9744e", "#f6c288", "#d0743e"];
      const pile = (cx, cy, rx, ry, sd) => {
        let s = P(`M${cx - rx},${cy} Q${cx - rx * .7},${cy - ry * 1.3} ${cx},${cy - ry * 1.2} Q${cx + rx * .7},${cy - ry * 1.3} ${cx + rx},${cy}Z`, "#d98b52", 2.4);
        seed(sd);
        for (let i = 0; i < Math.round(rx * 1.3); i++) { const t = i < rx * .4 ? R() : R(), x = cx - rx * .85 + t * rx * 1.7, top = cy - ry * 1.1 * (1 - Math.pow((x - cx) / rx, 2)), y = i < rx * .4 ? top + rr(0, 5) : rr(top + 4, cy - 2); s += G(x, y, `<path d="${leafP(9, 4)}" fill="${LC[i % 6]}" ${st(1.2)}/>`, rr(0, 360)); }
        return s;
      };
      o += pile(66, 450, 84, 34, 3) + pile(612, 452, 86, 36, 5);
      // pumpkins on both sides
      o += pumpkin(160, 466, 1) + pumpkin(200, 476, .62, "#f6c070", "#e6a656", "#fbd8a0") + pumpkin(112, 470, .7, "#e8945a", "#d47c42", "#f4b484");
      o += pumpkin(512, 470, .95, "#f0a25c") + pumpkin(470, 476, .6, "#f6c070", "#e6a656", "#fbd8a0") + pumpkin(660, 474, .7, "#e8945a", "#d47c42", "#f4b484");
      o += tuft(224, 476, .9, "#b4ae62", "#cfc884") + tuft(450, 476, .9, "#b4ae62", "#cfc884") + tuft(20, 478, 1.1, "#b4ae62", "#cfc884");
      o += beetle(560, 410, .8, 50, "#6f9a5c", "#9cc286");
      // falling leaves
      o += scatter(28, 9, 0, 680, 96, 470, (x, y, k) => G(x, y, `<path d="${leafP(11, 5)}" fill="${LC[k % 6]}" ${st(1.4)}/>` + L(`M0,-2 V-8`, "#a8603a", 1, .6), k * 47));
      return o;
    },
  };
  // the drawing kit, for the later scene sets (card-scenes-c.js)
  (window.CARD_KIT = window.CARD_KIT || {}).a = { O, n1, st, P, F, L, G, Ci, El, seed, R, rr, leafP, inBanner, inFriend, puff, cloud, leafyD, crown, tree, farTree, pine,
    tuft, stone, stem, leaf, tulip, daisy, bloom, petal, bird, scatter, fence, windmill, wateringCan, snail, beetle, pot, pumpkin, sunflower, fern, allium, spire, bench, barrow, ivy };
})();
