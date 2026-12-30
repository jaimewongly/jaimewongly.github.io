// Reveal drawings: how a letter gift looks shown big ON ITS OWN, when the present opens (arcade/js/letters.js).
// Most gifts use the closet's own worn drawing (dress-up/js/closet.js, GIFT_ART). A few read as something else once
// they are alone and big (the scarf as two socks, the beret as a pie, the monocle as a magnifying glass, the bracelets
// as thin strips), so these are display versions of the same thing: same colours, laid out to be seen whole.
// Used only by make_gift_art.py (headless, at build time); the closet never loads this file.
// window.GIFT_REVEAL = { id: svg, or { svg, k } }, drawn round 0..100; the tool measures each, so any frame works.
// k (0..1) draws a small thing smaller in the reveal, so a bracelet doesn't come up as big as a hat.
(function () {
  "use strict";
  const O = "#7a4e32", R = {};
  const ol = (w) => `stroke="${O}" stroke-width="${w || 3}" stroke-linejoin="round"`;
  const f1 = (v) => (+v).toFixed(1);
  // points round an ellipse, back ones first so the front ones overlap them
  const ring = (cx, cy, rx, ry, n, a0) => [...Array(n)].map((_, i) => { const a = (a0 || 0) + i * 2 * Math.PI / n;
    return { x: cx + rx * Math.cos(a), y: cy + ry * Math.sin(a), deg: Math.atan2(ry * Math.cos(a), -rx * Math.sin(a)) * 180 / Math.PI, i }; })
    .sort((p, q) => p.y - q.y);

  // ---- Tumble: the odd-sock scarf, shown whole and flat, a sock on each end ----
  {
    const MINT = "#8fd3bd", RIB = "#5fae95";
    const vs = (pts) => pts.map(([x, y]) => `<path d="M${x - 2.2},${y - 1.6} L${x},${y + 1.6} L${x + 2.2},${y - 1.6}" fill="none" stroke="${RIB}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`).join("");
    // a sock: leg from (x, y) down L, width w, the foot turned out (dir -1 left, 1 right)
    const sock = (x, y, L, dir, c, toe, deco) => { const w = 14, f = (v) => f1(x + w / 2 + dir * (v - w / 2));
      const d = `M${f(0)},${y} H${f(w)} V${y + L} C${f(w)},${y + L + 4} ${f(w + 3)},${y + L + 5} ${f(w + 8)},${y + L + 6} C${f(w + 14)},${y + L + 7} ${f(w + 14)},${y + L + 17} ${f(w + 6)},${y + L + 17} H${f(5)} C${f(1)},${y + L + 17} ${f(0)},${y + L + 13} ${f(0)},${y + L + 8} Z`;
      return `<path d="${d}" fill="${c}"/>` +
        `<path d="M${f(w)},${y + L + 5} C${f(w + 9)},${y + L + 5} ${f(w + 14)},${y + L + 8} ${f(w + 12)},${y + L + 13} C${f(w + 11)},${y + L + 16} ${f(w + 8)},${y + L + 17} ${f(w + 6)},${y + L + 17} H${f(w)} Z" fill="${toe}"/>` +
        `<rect x="${f1(Math.min(+f(0), +f(w)))}" y="${y}" width="${w}" height="6" fill="${toe}"/>` +
        deco + `<path d="${d}" fill="none" ${ol(3)}/>`; };
    const heart = (x, y) => `<path d="M${x},${y + 2.8} C${x - 2.8},${y + 0.9} ${x - 3.6},${y - 1} ${x - 2.1},${y - 2.3} C${x - 1},${y - 3.1} ${x},${y - 2.1} ${x},${y - 1.3} C${x},${y - 2.1} ${x + 1},${y - 3.1} ${x + 2.1},${y - 2.3} C${x + 3.6},${y - 1} ${x + 2.8},${y + 0.9} ${x},${y + 2.8} Z" fill="#fff4dc"/>`;
    // knitted in mint with cream stripes, an odd sock on each end
    // as if just slipped off: a thick knitted loop, the two ends falling from it at different lengths and angles,
    // an odd sock on each end
    const seg = (d, w, off) => `<path d="${d}" fill="none" stroke="${O}" stroke-width="${w + 6}" stroke-linecap="butt"/><path d="${d}" fill="none" stroke="${MINT}" stroke-width="${w}" stroke-linecap="butt"/>` +
      `<path d="${d}" fill="none" stroke="#fbf1dc" stroke-width="${w}" stroke-dasharray="4 8" stroke-dashoffset="${off}"/>`;
    const loop = `<ellipse cx="50" cy="26" rx="28" ry="13" fill="none" stroke="${O}" stroke-width="17"/><ellipse cx="50" cy="26" rx="28" ry="13" fill="none" stroke="${MINT}" stroke-width="11"/>` +
      `<ellipse cx="50" cy="26" rx="28" ry="13" fill="none" stroke="#fbf1dc" stroke-width="11" stroke-dasharray="4 8"/>`;
    const T1 = "M42,37 C38,48 32,57 28,64", T2 = "M56,37 C60,46 66,50 72,54";
    const sockEnd = (x, y, ang, dir, c, toe, deco) => `<g transform="translate(${x} ${y}) rotate(${ang})">${sock(-7, -2, 8, dir, c, toe, deco)}</g>`;
    const sL = sockEnd(28, 64, 26, 1, "#ff9f8a", "#e5534b", [[0, 6], [-2, 11], [3, 14]].map(([u, v]) => `<circle cx="${u}" cy="${v}" r="1.8" fill="#fff4dc"/>`).join(""));
    const sR = sockEnd(72, 54, -56, -1, "#9fcbf0", "#56709f", heart(0, 7) + heart(0, 13));
    R["gift-scarf"] = loop + sL + seg(T1, 14, -3) + sR + seg(T2, 14, -1);
  }

  // ---- Capy: the bath towel, folded in a neat stack with a stripe and a fringe ----
  {
    const T = "#a9dfcb", T2 = "#7cc6ad";
    const fringe = (y, c) => [...Array(10)].map((_, i) => { const x = 23 + i * 6; return `<path d="M${f1(x)},${y - 2} L${f1(x)},${y + 6}" stroke="${O}" stroke-width="4.2" stroke-linecap="round"/><path d="M${f1(x)},${y - 2} L${f1(x)},${y + 6}" stroke="${c}" stroke-width="1.6" stroke-linecap="round"/>`; }).join("");
    // hung over a little wooden rail, a cream stripe near the bottom and a fringe
    const half = (y2, c) => `<path d="M24,24 H76 C78,24 79,25 79,27 L80,${y2} H20 L21,27 C21,25 22,24 24,24 Z" fill="${c}" ${ol(3)}/>`;
    R["gift-towel"] = fringe(74, T) + half(74, T) +
      `<path d="M20.6,58 H79.4 V64 H20.4 Z" fill="#fbf1dc"/><path d="M20.6,58 H79.4 M20.4,64 H79.6" stroke="${T2}" stroke-width="2"/>` +
      `<path d="M26,30 C40,32 60,32 74,30" fill="none" stroke="${T2}" stroke-width="2" stroke-linecap="round"/>` + half(74, "none") +
      `<path d="M8,24 H92" stroke="${O}" stroke-width="8.4" stroke-linecap="round"/><path d="M8,24 H92" stroke="#b5804f" stroke-width="3.6" stroke-linecap="round"/>` +
      `<circle cx="8" cy="24" r="4.6" fill="#8a5f40" ${ol(2.4)}/><circle cx="92" cy="24" r="4.6" fill="#8a5f40" ${ol(2.4)}/>`;
  }

  // ---- Hazel: the acorn beret, a flat soft felt beret tipped to one side, its stalk on top and an acorn badge ----
  {
    const B = "#b5804f", B2 = "#8a5f40";
    R["gift-acorn"] = `<g transform="rotate(-8 50 44)"><path d="M6,42 C4,32 26,24 52,24 C80,24 98,32 95,42 C93,50 76,54 52,54 C28,54 8,50 6,42 Z" fill="${B}" ${ol(3.2)}/>` +
      `<path d="M14,38 C22,31 38,28 52,28" fill="none" stroke="#c99466" stroke-width="3" stroke-linecap="round"/>` +
      // the headband underneath, just showing
      `<path d="M30,52 C40,57 64,57 74,52 L73,57 C62,61 42,61 31,57 Z" fill="${B2}" ${ol(2.6)}/>` +
      `<path d="M51,25 C51,18 54,14 60,13" fill="none" stroke="${O}" stroke-width="7.4" stroke-linecap="round"/><path d="M51,25 C51,18 54,14 60,13" fill="none" stroke="${B2}" stroke-width="3.2" stroke-linecap="round"/></g>` +
      // the badge: an acorn on the side
      `<g transform="translate(78 44) rotate(12) scale(2.9)"><path d="M-4,-1 C-4,4 -2,7 0,8 C2,7 4,4 4,-1 Z" fill="#e8bd4f" ${ol(1.1)}/>` +
      `<path d="M-5,-0.5 C-5,-4 5,-4 5,-0.5 Z" fill="${B2}" ${ol(1.1)}/><path d="M0,-3.4 V-5.6" stroke="${O}" stroke-width="1.2" stroke-linecap="round"/></g>`;
  }

  // ---- Lion: the monocle, a gold-rimmed lens with an eyelet and a fine chain looping down to a little clip ----
  {
    const G = "#e8bd4f";
    // the chain: a link every few units along a soft S
    const bz = (t, p) => { const u = 1 - t; return u * u * u * p[0] + 3 * u * u * t * p[1] + 3 * u * t * t * p[2] + t * t * t * p[3]; };
    const X = [68, 82, 42, 28], Y = [42, 76, 78, 58];
    const links = [...Array(16)].map((_, i) => { const t = (i + 0.5) / 16;
      return `<ellipse cx="${f1(bz(t, X))}" cy="${f1(bz(t, Y))}" rx="2.9" ry="2.1" fill="${G}" stroke="${O}" stroke-width="1.4"/>`; }).join("");
    const line = [...Array(41)].map((_, i) => (i ? "L" : "M") + f1(bz(i / 40, X)) + "," + f1(bz(i / 40, Y))).join(" ");
    R["gift-monocle"] = `<path d="${line}" fill="none" stroke="${O}" stroke-width="1.6"/>` + links +
      // the clip at the chain's end
      `<path d="M25,50 V58 C25,61 31,61 31,58 V50 C31,47 25,47 25,50 Z" fill="${G}" ${ol(1.8)}/>` +
      `<circle cx="67" cy="40" r="3.4" fill="none" stroke="${O}" stroke-width="4.4"/><circle cx="67" cy="40" r="3.4" fill="none" stroke="${G}" stroke-width="1.8"/>` +
      `<circle cx="52" cy="34" r="14" fill="#d6ecf5" opacity=".55"/>` +
      `<circle cx="52" cy="34" r="14" fill="none" stroke="${O}" stroke-width="7.6"/><circle cx="52" cy="34" r="14" fill="none" stroke="${G}" stroke-width="3.2"/>` +
      `<path d="M44,33 A8.5,8.5 0 0 1 49,26" fill="none" stroke="#fbf4e6" stroke-width="3" stroke-linecap="round"/>`;
  }

  // ---- the charm bracelets: laid flat as a closed oval of flat links on their band, enamel charms and a clasp ring ----
  {
    const heart = (c) => `<path d="M0,3 C-2.6,1.3 -3.6,-0.4 -2.4,-1.8 C-1.4,-2.8 -0.4,-2.1 0,-1.1 C0.4,-2.1 1.4,-2.8 2.4,-1.8 C3.6,-0.4 2.6,1.3 0,3 Z" fill="${c}" stroke="${O}" stroke-width="1"/>`;
    const flower = (c) => [0, 72, 144, 216, 288].map((a) => `<circle cx="${f1(Math.sin(a * Math.PI / 180) * 1.9)}" cy="${f1(-Math.cos(a * Math.PI / 180) * 1.9)}" r="1.5" fill="${c}" stroke="${O}" stroke-width=".8"/>`).join("") + `<circle r="1.1" fill="#ffd166"/>`;
    const star = (c) => `<path d="${[...Array(10)].map((_, i) => { const r = i % 2 ? 1.5 : 3.4, a = -Math.PI / 2 + i * Math.PI / 5; return (i ? "L" : "M") + f1(r * Math.cos(a)) + "," + f1(r * Math.sin(a)); }).join(" ")} Z" fill="${c}" stroke="${O}" stroke-width="1"/>`;
    const CH = [[heart("#ff7f9c"), "#fffaf2"], [flower("#fffaf2"), "#7fb6e8"], [star("#ffd166"), "#5fb4a8"]];
    const charms = (metal, line) => ({ k: 0.86, svg: `<ellipse cx="50" cy="50" rx="33" ry="21" fill="none" stroke="${O}" stroke-width="7"/><ellipse cx="50" cy="50" rx="33" ry="21" fill="none" stroke="${metal}" stroke-width="3.4"/>` + ring(50, 50, 33, 21, 8, -Math.PI / 2 + Math.PI / 8).map((p) => {
      const ch = p.i % 2 ? CH[((p.i - 1) / 2) % 3] : null, clasp = p.i === 0;
      return `<g transform="translate(${f1(p.x)} ${f1(p.y)}) rotate(${f1(p.deg)}) scale(${f1(1.3 + 0.16 * (p.y - 31) / 38)})"><rect x="-6" y="-5.6" width="12" height="11.2" rx="1.6" fill="${metal}" ${ol(2)}/>` +
        `<path d="M-4.4,-4.2 H1" stroke="#fbf4e6" stroke-width="1.2" stroke-linecap="round" opacity=".8"/>` +
        (clasp ? `<circle cy="-7.4" r="2.4" fill="none" stroke="${O}" stroke-width="3.4"/><circle cy="-7.4" r="2.4" fill="none" stroke="${metal}" stroke-width="1.4"/><path d="M0,-3.8 V3.8" stroke="${line}" stroke-width="1.6"/>` : ch ? `<rect x="-4.2" y="-3.8" width="8.4" height="7.6" rx="1" fill="${ch[1]}"/><g transform="rotate(${f1(-p.deg)}) scale(1.4)">${ch[0]}</g>` : `<path d="M0,-3.8 V3.8" stroke="${line}" stroke-width="1.6"/><path d="M-3.4,-3.8 V3.8 M3.4,-3.8 V3.8" stroke="${line}" stroke-width=".9" opacity=".6"/>`) + `</g>`;
    }).join("") });
    R["gift-charms-gold"] = charms("#e8bd4f", "#c99a3a");
    R["gift-charms-silver"] = charms("#d3dae4", "#7a8698");
  }

  // ---- Daisy: the daisy-chain bracelet, a closed loop of green stem threaded with daisies, a leaf here and there ----
  {
    const daisy = (x, y, s) => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${s})">` + [...Array(8)].map((_, i) => `<ellipse cx="0" cy="-4.6" rx="2" ry="3.6" transform="rotate(${i * 45})" fill="#fffaf2" stroke="${O}" stroke-width="1.1"/>`).join("") +
      `<circle r="2.8" fill="#f7c948" stroke="${O}" stroke-width="1.1"/></g>`;
    const leaf = (p) => `<g transform="translate(${f1(p.x)} ${f1(p.y)}) rotate(${f1(p.deg + 30)})"><path d="M0,0 C3,-4 8,-4 10,0 C8,4 3,4 0,0 Z" fill="#6fbf5f" stroke="${O}" stroke-width="1.3" stroke-linejoin="round"/></g>`;
    const stem = `<ellipse cx="50" cy="50" rx="30" ry="17" fill="none" stroke="${O}" stroke-width="7.4"/><ellipse cx="50" cy="50" rx="30" ry="17" fill="none" stroke="#6fbf5f" stroke-width="4"/>` +
      // tied at the front: a little knot and two short stem tails
      `<path d="M62,66 C64,72 62,76 58,80 M66,65 C70,70 72,74 72,79" fill="none" stroke="${O}" stroke-width="5" stroke-linecap="round"/><path d="M62,66 C64,72 62,76 58,80 M66,65 C70,70 72,74 72,79" fill="none" stroke="#6fbf5f" stroke-width="2.2" stroke-linecap="round"/><circle cx="64" cy="65.5" r="3" fill="#6fbf5f" ${ol(1.8)}/>`;
    R["gift-daisychain"] = { k: 0.86, svg: stem + ring(50, 50, 30, 17, 6, Math.PI / 6).map(leaf).join("") +
      ring(50, 50, 30, 17, 4, -Math.PI / 2 + Math.PI / 4).filter((p) => p.y < 62 || p.x < 56).map((p) => daisy(p.x, p.y, 1.55 + 0.3 * (p.y - 33) / 34)).join("") };
  }

  // ---- Rosie: the strawberry hair clip, its long gold clip shown whole, the strawberry on top ----
  {
    const G = "#e8bd4f";
    R["gift-berryclip"] = `<g transform="translate(50 50) scale(.78 1.25) translate(-50 -50) rotate(-12 50 50)"><path d="M16,50 C16,43 22,41 30,41 L84,47.5 C87,48 87,52 84,52.5 L30,59 C22,59 16,57 16,50 Z M26,50 C26,47.5 28,46.5 31,46.5 L72,49.2 C73.5,49.4 73.5,50.6 72,50.8 L31,53.5 C28,53.5 26,52.5 26,50 Z" fill="${G}" fill-rule="evenodd" ${ol(2.6)}/>` +
      `<path d="M20,46 C21,44.5 24,44 27,44" fill="none" stroke="#f6d77a" stroke-width="1.8" stroke-linecap="round"/></g>` +
      `<g transform="translate(34 47) scale(1.7)"><path d="M1,-5 C7,-7 11,-3 10,3 C9,8 5,11 1,12 C-3,11 -8,8 -8,2 C-9,-4 -4,-7 1,-5 Z" fill="#e5534b" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/>` +
      `<path d="M-4,-6 C-2,-10 3,-10 5,-6 C3,-4 -2,-4 -4,-6 Z" fill="#6fbf5f" stroke="${O}" stroke-width="1.4" stroke-linejoin="round"/>` +
      [[-3, 0], [3, -1], [0, 5], [5, 5], [-4, 6]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx=".9" ry="1.3" fill="#ffd166"/>`).join("") + `</g>`;
  }

  // ---- Pepper: the aviator goggles, the closet's own pair with the strap's loop showing behind them ----
  {
    const GA = window.__GA;   // set by make_gift_art.py from the closet
    if (GA && GA.giftFace) {
      const arc = "M42.7,112 C44,80 156,80 157.3,112";
      R["gift-goggles"] = `<path d="${arc}" fill="none" stroke="${O}" stroke-width="10" stroke-linecap="round"/><path d="${arc}" fill="none" stroke="#8a5f40" stroke-width="5" stroke-linecap="round"/>` +
        `<path d="M70,85.5 L68,92 M100,81 V88 M130,85.5 L132,92" stroke="#a0714f" stroke-width="1.6" stroke-linecap="round"/>` +
        GA.giftFace("gift-goggles", 100, 112, 24 * 1.08, 16 * 1.15);
    }
  }

  // ---- Pip: the sailor hat, its rounded crown in warm cream and the upturned brim edged in navy, a little anchor ----
  {
    const C = "#f3e7cf", C2 = "#dccbab", N = "#56709f";
    R["gift-sailor"] = `<path d="M26,58 C24,36 36,22 50,22 C64,22 76,36 74,58 Z" fill="${C}" ${ol(3.2)}/>` +
      `<path d="M38,56 C36,42 40,30 46,25 M62,56 C64,42 60,30 54,25" fill="none" stroke="${C2}" stroke-width="2.2" stroke-linecap="round"/>` +
      `<path d="M12,52 C28,43 72,43 88,52 L83,70 C68,63 32,63 17,70 Z" fill="${C}" ${ol(3.2)}/>` +
      `<path d="M13.5,54.5 C29,46 71,46 86.5,54.5" fill="none" stroke="${N}" stroke-width="4.4"/>` +
      `<path d="M12,52 C28,43 72,43 88,52 L83,70 C68,63 32,63 17,70 Z" fill="none" ${ol(3.2)}/>` +
      `<g transform="translate(50 58)" fill="none" stroke="${N}" stroke-width="2.2" stroke-linecap="round"><circle cy="-4.6" r="1.6"/><path d="M0,-3 V5 M-3.4,-1 H3.4 M-5,2 C-4,5 -2,6 0,6 C2,6 4,5 5,2"/></g>`;
  }

  // ---- Pickle: the bucket hat, a taller soft crown and a short brim sloping down all round, the band and fish pin ----
  {
    R["gift-buckethat"] = `<path d="M32,62 C31,52 32,44 35,38 C41,34 59,34 65,38 C68,44 69,52 68,62 Z" fill="#f7d36e" ${ol(3.2)}/>` +
      `<path d="M32.2,51 C44,54.5 56,54.5 67.8,51 L68,61 C56,64.5 44,64.5 32,61 Z" fill="#ff8466" ${ol(2.8)}/>` +
      `<path d="M31,59.5 C44,63.5 56,63.5 69,59.5 L83,74 C72,80 28,80 17,74 Z" fill="#f2c24e" ${ol(3.2)}/>` +
      `<path d="M24,73 C36,77.5 64,77.5 76,73" fill="none" stroke="#c9973f" stroke-width="1.8" stroke-dasharray="3.5 3" stroke-linecap="round"/>` +
      `<g transform="translate(53 56) rotate(-6) scale(1.2)"><path d="M-7,0 C-3,-5 3,-5 6,0 C3,5 -3,5 -7,0 Z M5,0 L10,-4 L10,4 Z" fill="#7fb6e8" stroke="${O}" stroke-width="1.4" stroke-linejoin="round"/><circle cx="-3.5" cy="-0.8" r="1" fill="${O}"/></g>`;
  }

  // ---- Jingles: the circus balloon, big and round with a gold star on it, a short curly string ----
  {
    const st = (x, y, r) => `<path d="${[...Array(10)].map((_, i) => { const rr = i % 2 ? r * 0.45 : r, a = -Math.PI / 2 + i * Math.PI / 5; return (i ? "L" : "M") + f1(x + rr * Math.cos(a)) + "," + f1(y + rr * Math.sin(a)); }).join(" ")} Z" fill="#f7d36e" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/>`;
    R["gift-balloon"] = `<path d="M50,64 C46,70 54,74 50,80 C46,86 54,88 51,94" fill="none" stroke="${O}" stroke-width="2.2" stroke-linecap="round"/>` +
      `<path d="M50,60 L45.5,66 H54.5 Z" fill="#c9443d" ${ol(2.2)}/><ellipse cx="50" cy="35" rx="22" ry="26" fill="#e5534b" ${ol(3.2)}/>` +
      `<path d="M36,28 C37,20 41,15 47,13" fill="none" stroke="#ffb3a6" stroke-width="3.4" stroke-linecap="round"/>` + st(55, 40, 8.5);
  }

  // ---- Luigi: the knitting, a mint piece hanging from two needles through its top row, the yarn running to its ball ----
  {
    const M = "#8fd3bd", needle = (x1, y1, x2, y2, kx, ky) => `<path d="M${x1},${y1} L${x2},${y2}" stroke="${O}" stroke-width="5" stroke-linecap="round"/><path d="M${x1},${y1} L${x2},${y2}" stroke="#c9cfd8" stroke-width="2.2" stroke-linecap="round"/><circle cx="${kx}" cy="${ky}" r="3.6" fill="#ff8466" ${ol(1.8)}/>`;
    R["gift-knitting"] = needle(16, 30, 84, 22, 13.5, 30.3) +
      `<path d="M28,28 L72,24 L74,58 C62,62 42,63 30,60 Z" fill="${M}" ${ol(3)}/>` +
      [[36, 35], [46, 34], [56, 33], [65, 32], [37, 45], [47, 44], [57, 43], [66, 42], [38, 54], [48, 54], [58, 53], [67, 52]].map(([x, y]) => `<path d="M${x - 2.4},${y - 2} L${x},${y + 2} L${x + 2.4},${y - 2}" fill="none" stroke="#5fae95" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`).join("") +
      needle(20, 22, 88, 32, 90.5, 32.4) +
      `<path d="M70,59 C72,64 70,66 74,68" fill="none" stroke="${M}" stroke-width="2.6" stroke-linecap="round"/>` +
      `<circle cx="80" cy="72" r="9" fill="${M}" ${ol(2.6)}/><path d="M73,69 C77,65 84,65 88,69 M72.5,74 C77,70 84,70 88.5,74 M75,78 C79,75 84,75 87,78" fill="none" stroke="#5fae95" stroke-width="1.6" stroke-linecap="round"/>`;
  }

  // ---- Camel: the little parcel, upright in brown paper, the string tied in a bow, a stamp and a label ----
  {
    R["gift-parcel"] = { k: 0.84, svg: `<g><rect x="18" y="34" width="64" height="50" rx="3" fill="#d9a66b" ${ol(3.2)}/>` +
      `<path d="M74,36 V82" stroke="#c8915a" stroke-width="5"/><rect x="18" y="34" width="64" height="50" rx="3" fill="none" ${ol(3.2)}/>` +
      `<path d="M50,34 V84 M18,58 H82" stroke="#fff4dc" stroke-width="3"/>` +
      `<rect x="56" y="64" width="20" height="13" rx="1.5" fill="#fbf1dc" ${ol(1.8)}/><path d="M60,70.5 H72" stroke="#c8915a" stroke-width="1.8" stroke-linecap="round"/>` +
      `<rect x="62" y="40" width="12" height="12" rx="1" fill="#e5534b" ${ol(1.8)}/>` +
      `<path d="M50,34 C42,22 32,26 38,34 Z M50,34 C58,22 68,26 62,34 Z" fill="#fff4dc" ${ol(2.2)}/><path d="M50,34 L44,42 M50,34 L56,42" stroke="#fff4dc" stroke-width="2.6" stroke-linecap="round"/><circle cx="50" cy="34" r="3" fill="#fff4dc" ${ol(1.8)}/></g>` };
  }

  // ---- Lenteja: the folding fan, open: red pleated paper with a cream flower, its wooden sticks fanning out below ----
  {
    const P = (r, a) => `${f1(50 + r * Math.cos(a * Math.PI / 180))},${f1(72 + r * Math.sin(a * Math.PI / 180))}`;
    const A = [...Array(11)].map((_, i) => -160 + i * 14);
    const sticks = A.map((a) => `<path d="M${P(4, a)} L${P(24, a)}" stroke="${O}" stroke-width="4.6" stroke-linecap="round"/><path d="M${P(4, a)} L${P(24, a)}" stroke="#c8915a" stroke-width="2" stroke-linecap="round"/>`).join("");
    // the paper: pleats as alternating light and dark wedges, the top edge in little scallops
    const pleats = A.slice(0, -1).map((a, i) => `<path d="M${P(22, a)} L${P(42, a)} A42,42 0 0 1 ${P(42, a + 14)} L${P(22, a + 14)} A22,22 0 0 0 ${P(22, a)} Z" fill="${i % 2 ? "#c4463e" : "#e5534b"}"/>`).join("");
    const edge = `M${P(22, -160)} L${P(42, -160)} ` + A.slice(0, -1).map((a) => `Q${P(46, a + 7)} ${P(42, a + 14)}`).join(" ") + ` L${P(22, -20)} A22,22 0 0 0 ${P(22, -160)} Z`;
    R["gift-fan"] = sticks + `<path d="${edge}" fill="#e5534b"/>` + pleats + `<path d="${edge}" fill="none" ${ol(3)}/>` +
      `<g transform="translate(${P(32, -90)})">` + [0, 72, 144, 216, 288].map((a) => `<circle cx="${f1(Math.sin(a * Math.PI / 180) * 3.6)}" cy="${f1(-Math.cos(a * Math.PI / 180) * 3.6)}" r="3" fill="#fbf1dc" stroke="${O}" stroke-width="1.3"/>`).join("") + `<circle r="2.2" fill="#f7c948" stroke="${O}" stroke-width="1.2"/></g>` +
      `<circle cx="50" cy="72" r="4.4" fill="#8a5f40" ${ol(2)}/><circle cx="50" cy="72" r="1.4" fill="#e8bd4f"/>`;
  }

  // ---- Baba: the storybook, a red cover with gold title lines and a little star, its pages showing, a ribbon marker ----
  {
    R["gift-book"] = `<g transform="rotate(-10 50 50)"><path d="M45,82 H52 V94 L48.5,91 L45,94 Z" fill="#f7c948" ${ol(2)}/>` +
      `<rect x="28" y="16" width="48" height="68" rx="4" fill="#fbf1dc" ${ol(3.2)}/><path d="M72,22 V80 M68.5,22 V80" stroke="#e3cfa9" stroke-width="1.6"/>` +
      `<rect x="24" y="14" width="44" height="72" rx="4" fill="#d9655e" ${ol(3.2)}/><path d="M31,15 V85" stroke="#b44a44" stroke-width="3"/>` +
      `<rect x="37" y="26" width="24" height="16" rx="2.4" fill="#fbf1dc" ${ol(2)}/><path d="M41.5,31.5 H56.5 M43.5,36.5 H54.5" stroke="#c99a3a" stroke-width="1.8" stroke-linecap="round"/>` +
      `<path d="${[...Array(10)].map((_, i) => { const r = i % 2 ? 2.6 : 6, a = -Math.PI / 2 + i * Math.PI / 5; return (i ? "L" : "M") + f1(49 + r * Math.cos(a)) + "," + f1(60 + r * Math.sin(a)); }).join(" ")} Z" fill="#f7d36e" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/></g>`;
  }

  // ---- Snowball: the bobble hat, knitted: ribs on the turned-up cuff, a soft fluffy bobble on top ----
  {
    const fl = [...Array(12)].map((_, i) => { const a = i * Math.PI / 6, b = a + Math.PI / 6; return (i ? " Q" : `M${f1(50 + 11 * Math.cos(a))},${f1(17 + 11 * Math.sin(a))} Q`) + `${f1(50 + 15 * Math.cos(a + Math.PI / 12))},${f1(17 + 15 * Math.sin(a + Math.PI / 12))} ${f1(50 + 11 * Math.cos(b))},${f1(17 + 11 * Math.sin(b))}`; }).join("") + " Z";
    R["gift-beanie"] = `<path d="M18,68 C14,40 30,24 50,24 C70,24 86,40 82,68 Z" fill="#e5534b" ${ol(3.2)}/>` +
      [30, 40, 50, 60, 70].map((x) => `<path d="M${x},${x === 50 ? 28 : 31} C${x + (x - 50) * 0.15},44 ${x + (x - 50) * 0.2},56 ${x + (x - 50) * 0.22},64" fill="none" stroke="#c9443d" stroke-width="2" stroke-linecap="round"/>`).join("") +
      `<path d="M14,60 C34,67 66,67 86,60 L86,76 C66,84 34,84 14,76 Z" fill="#c9443d" ${ol(3.2)}/>` +
      [...Array(11)].map((_, i) => { const x = 19 + i * 6.2; return `<path d="M${f1(x)},${f1(64 + 2.6 * Math.sin(i / 10 * Math.PI))} V${f1(77 + 2.6 * Math.sin(i / 10 * Math.PI))}" stroke="#a83a34" stroke-width="2" stroke-linecap="round"/>`; }).join("") +
      `<path d="${fl}" fill="#fbf1dc" ${ol(2.8)}/><path d="M44,13 C46,10 50,9 53,10" fill="none" stroke="#e8dcc4" stroke-width="2" stroke-linecap="round"/>`;

  }

  // ---- the second gifts (2026-12-30): the wrist ones shown whole, as rings seen a little from above ----
  // Leelee: the jade bangle, thick and glossy, its red silk tassel hanging from a knot
  {
    R["gift-jade"] = { k: 0.68, svg: `<ellipse cx="50" cy="46" rx="30" ry="15" fill="none" stroke="${O}" stroke-width="13"/><ellipse cx="50" cy="46" rx="30" ry="15" fill="none" stroke="#5fae8c" stroke-width="8"/>` +
      `<path d="M27,38 C35,33 46,31.5 56,32" fill="none" stroke="#a6dcc2" stroke-width="2.6" stroke-linecap="round"/><path d="M44,58.6 C52,59.6 62,58 70,54" fill="none" stroke="#4a9474" stroke-width="2" stroke-linecap="round"/>` +
      `<path d="M58,61 V66" stroke="${O}" stroke-width="2"/><circle cx="58" cy="67.6" r="3.4" fill="#d9483f" ${ol(2)}/>` +
      `<path d="M54.4,70.4 L52.6,86 H63.4 L61.6,70.4 Z" fill="#d9483f" ${ol(2.2)}/><path d="M56.4,73 V84 M59.6,73 V84" stroke="#a8322c" stroke-width="1.2"/><path d="M54,74 H62" stroke="#e8bd4f" stroke-width="2"/>` };
  }
  // Tumble: the button bracelet, its string tied in a loop, five odd buttons on it
  {
    const btn = (x, y, c, r) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" fill="${c}" ${ol(2)}/><circle cx="${f1(x - r * 0.3)}" cy="${f1(y)}" r="${f1(r * 0.17)}" fill="${O}"/><circle cx="${f1(x + r * 0.3)}" cy="${f1(y)}" r="${f1(r * 0.17)}" fill="${O}"/>`;
    const C = ["#ee8079", "#ebb54a", "#6f9fd8", "#8fd3bd", "#cdbde3"];
    R["gift-buttons"] = { k: 0.8, svg: `<ellipse cx="50" cy="48" rx="30" ry="16" fill="none" stroke="${O}" stroke-width="2.4"/>` +
      ring(50, 48, 30, 16, 5, -Math.PI / 2 + 0.3).map((p) => btn(p.x, p.y, C[p.i], 6.4 + (p.y - 32) / 32 * 1.6)).join("") };
  }
  // Luigi: the pincushion bracelet, a tomato on a cream elastic band, three pins in it
  {
    const pin = (a, c) => { const r = a * Math.PI / 180, x2 = 50 + Math.sin(r) * 21, y2 = 42 - Math.cos(r) * 21;
      return `<path d="M50,42 L${f1(x2)},${f1(y2)}" stroke="${O}" stroke-width="2" stroke-linecap="round"/><circle cx="${f1(x2)}" cy="${f1(y2)}" r="3" fill="${c}" ${ol(1.6)}/>`; };
    R["gift-pincushion"] = { k: 0.85, svg: `<ellipse cx="50" cy="58" rx="26" ry="12" fill="none" stroke="${O}" stroke-width="10"/><ellipse cx="50" cy="58" rx="26" ry="12" fill="none" stroke="#e8d6b8" stroke-width="5.4"/>` +
      `<ellipse cx="50" cy="58" rx="26" ry="12" fill="none" stroke="#d4bf9c" stroke-width="5.4" stroke-dasharray="1.4 3"/>` +
      pin(-40, "#f7d36e") + pin(6, "#7fb6e8") + pin(42, "#fbf1dc") +
      `<ellipse cx="50" cy="46" rx="15" ry="12" fill="#e5534b" ${ol(2.6)}/><path d="M42,36 C39,43 39,50 42,57 M58,36 C61,43 61,50 58,57 M50,34.6 V58" fill="none" stroke="#b83a34" stroke-width="1.6"/>` +
      `<path d="M43,35 L50,38.6 L57,35 L53,31.6 L50,33.4 L47,31.6 Z" fill="#6fbf5f" ${ol(1.8)}/>` };
  }

  // Baba: the moon clip shown whole, the crescent and its star on top of the silver clip, the clip's bar standing clear below
  {
    R["gift-moonclip"] = { k: 0.8, svg: `<rect x="22" y="70" width="56" height="9" rx="4.5" fill="#cfd6de" ${ol(2.6)}/><path d="M28,74.5 H72" stroke="#eef1f4" stroke-width="2" stroke-linecap="round"/>` +
      `<path d="M44,70 L46,64 H54 L56,70 Z" fill="#cfd6de" ${ol(2.2)}/>` +
      `<path d="M52,12 A26,26 0 1 0 72.8,50 A20.8,20.8 0 1 1 52,12 Z" fill="#f2c94c" ${ol(3)}/><path d="M34,28 C30,36 30,46 34,54" fill="none" stroke="#fbe39a" stroke-width="3" stroke-linecap="round"/>` +
      `<path d="M70,14 L72.6,20.8 L79.6,21.2 L74.2,25.6 L76,32.4 L70,28.4 L64,32.4 L65.8,25.6 L60.4,21.2 L67.4,20.8 Z" fill="#fbecc0" ${ol(2)}/>` };
  }
  // Snowball: the pinwheel big, on a short stick
  {
    R["gift-pinwheel"] = `<path d="M50,46 L52,92" stroke="${O}" stroke-width="6" stroke-linecap="round"/><path d="M50,46 L52,92" stroke="#c99a62" stroke-width="3" stroke-linecap="round"/>` +
      `<g transform="translate(50 42) scale(3)">${["#e8705e", "#8fc7e8", "#f6d77a", "#8fbf72"].map((c, i) => `<path d="M0 0 L0 -11 C5 -11 7 -6 0 0Z" fill="${c}" stroke="${O}" stroke-width=".9" stroke-linejoin="round" transform="rotate(${i * 90 + 15})"/>`).join("")}<circle r="1.9" fill="#fbf1dc" stroke="${O}" stroke-width=".8"/></g>`;
  }

  window.GIFT_REVEAL = R;
})();
