/* Seasonal card fronts, set C (2026-12-30, the second ten): spring-rosie, spring-snowpig, summer-pip, summer-pepper,
 * autumn-camel, autumn-pickle, xmas-lion, xmas-luigi, winter-lenteja, winter-skunky.
 * Same rules as sets A and B: svg() gives the inner markup of a 680 x 480 scene; the friend (centre x 340, feet y 456,
 * about 270 tall) and the greeting ribbon (x 170-510, y 14-84) are laid over live, so those zones stay calm. Flat
 * fills, one outline colour #7a4e32, no gradients, never pure white, one flat sky colour (no banded skies), no glow or
 * halos, no stripe / gingham / checker backgrounds, no cast animals as scenery, no bugs. Uses the drawing kits that
 * card-scenes-a.js and card-scenes-b.js share (window.CARD_KIT), so load this after them.
 */
(function () {
  "use strict";
  const S = window.CARD_SCENES = window.CARD_SCENES || {};
  const A = window.CARD_KIT.a, B = window.CARD_KIT.b;
  const O = "#7a4e32", n1 = A.n1, P = A.P, F = A.F, L = A.L, G = A.G, Ci = A.Ci, El = A.El;
  const Rc = B.R, rnd = B.rnd;
  const SNOW = "#f5f6f2";
  // leaf palettes for A.crown: dark, base, mid, lit
  const T = {
    blossom: ["#e7a3b6", "#f2bcc9", "#f8d0d9", "#fde4ea"],
    green: ["#5f8f56", "#7aa866", "#94bf7c", "#b4d69c"],
    orange: ["#c8693a", "#e0874a", "#eea062", "#f6c08a"],
    red: ["#a94a3c", "#c9604a", "#dc7a5c", "#eaa07e"],
    gold: ["#c99a3a", "#e2b44c", "#f0c95e", "#f8de8e"],
  };
  // falling or lying leaves, scattered clear of the ribbon
  const leaves = (n, sd, y0, y1, cols) => A.scatter(n, sd, 0, 680, y0, y1, (x, y, k) => G(x, y, `<path d="${A.leafP(10, 4.6)}" fill="${cols[k % cols.length]}" ${A.st(1.3)}/>` + L(`M0,-2 V-7`, "#a8603a", 1, .6), k * 53));
  // a small round-bellied teapot, foot centre x,y
  function teapot(x, y, s, f = "#f2a7a0", dk = "#de8a84") {
    return G(x, y, P(`M14,-14 Q30,-16 34,-30 L38,-30 Q36,-10 16,-6Z`, f, 2) + P(`M-16,-22 Q-30,-22 -28,-12 Q-26,-4 -15,-8`, "none", 2.4) +
      El(0, -14, 18, 14, f, 2.2) + F(`M8,-26 Q18,-20 16,-6 Q10,-1 4,0 Q14,-10 8,-26Z`, dk) + El(0, -27, 11, 3.5, dk, 1.8) + Ci(0, -32, 3.4, f, 1.8), 0, s);
  }
  const cup = (x, y, s, f = "#fdf3e2") => G(x, y, P(`M-8,-10 H8 Q8,0 0,0 Q-8,0 -8,-10Z`, f, 1.8) + L(`M8,-8 q5,0 4,4 q-1,3 -5,2`, O, 1.6) + El(0, 1, 11, 2.6, "#e6cfa6", 1.6), 0, s);
  // a five-petal pansy, centre x,y
  function pansy(x, y, r, c, dk, eye = "#f2c14e") {
    return El(x - r * .45, y - r * .45, r * .55, r * .5, c, 1.3) + El(x + r * .45, y - r * .45, r * .55, r * .5, c, 1.3) +
      El(x - r * .55, y + r * .15, r * .5, r * .45, dk, 1.3) + El(x + r * .55, y + r * .15, r * .5, r * .45, dk, 1.3) + El(x, y + r * .45, r * .6, r * .5, dk, 1.3) + Ci(x, y + r * .05, r * .22, eye, 1);
  }
  // a daffodil: stem, two leaves, six petals and a trumpet, head at the stem top
  function daffodil(x, y, h, sd, pet = "#f8dc6a", tr = "#f0a248") {
    const r = rnd(sd), lean = (r() - .5) * 10, hx = x + lean, hy = y - h;
    let o = A.leaf(x, y, -16 + r() * 8, h * .6, 4, "#7fae5e") + A.leaf(x, y, 14 + r() * 8, h * .5, 4, "#6e9e52");
    o += A.stem(`M${x},${y} Q${n1(x + lean * .3)},${n1(y - h * .5)} ${n1(hx)},${n1(hy)}`, "#6f9a52", 2.2);
    for (let i = 0; i < 6; i++) o += El(hx + Math.cos(i * 1.047) * 6, hy + Math.sin(i * 1.047) * 6, 5.2, 3.4, pet, 1.3, n1(i * 60));
    return o + Ci(hx, hy, 4.4, tr, 1.4) + Ci(hx, hy, 2, "#d9853a", 0);
  }
  // a red poppy, head x,y
  const poppy = (x, y, r = 7) => El(x - r * .45, y, r * .62, r * .7, "#e0604f", 1.4, -20) + El(x + r * .45, y, r * .62, r * .7, "#e0604f", 1.4, 20) + El(x, y - r * .35, r * .62, r * .55, "#ea7a66", 1.4) + Ci(x, y, r * .26, "#4a3a3a", 0);
  // a clump of cornflowers (blue), foot x,y
  const cornflowers = (x, y, h, sd) => { const r = rnd(sd); let o = ""; for (let k = -1; k <= 1; k++) { const tx = x + k * 9 + (r() - .5) * 4, ty = y - h + Math.abs(k) * 8; o += A.stem(`M${x},${y} Q${x + k * 3},${n1(y - h * .5)} ${n1(tx)},${n1(ty)}`, "#7f9a6a", 1.4); for (let j = 0; j < 7; j++) o += El(tx + Math.cos(j * .9) * 4.4, ty + Math.sin(j * .9) * 4.4, 2.6, 1.8, "#6f94d6", 1, n1(j * 51)); o += Ci(tx, ty, 2.2, "#4f6ab0", 0); } return o; };
  // a toadstool-free autumn mushroom (brown cap), foot x,y
  const mushroom = (x, y, s, cap = "#b8764e") => G(x, y, P(`M-4,0 Q-5,-9 -3,-12 H3 Q5,-9 4,0Z`, "#efe0c6", 1.8) + P(`M-12,-11 Q-11,-24 0,-25 Q11,-24 12,-11 Q0,-8 -12,-11Z`, cap, 2) + F(`M-7,-18 Q-4,-22 1,-22 Q-3,-20 -5,-16Z`, "#d4976a"), 0, s);
  // a hay roll lying on its side, centre x,y
  const hayRoll = (x, y, r) => El(x + r * .9, y, r * .9, r, "#e6be66", 2.4) + Rc(x - r * .2, y - r, r * 1.1, r * 2, "#e6be66", 0) + P(`M${n1(x - r * .2)},${n1(y - r)} H${n1(x + r * .9)} M${n1(x - r * .2)},${n1(y + r)} H${n1(x + r * .9)}`, "none", 2.4) +
    El(x - r * .2, y, r * .9, r, "#f0d07e", 2.4) + L(`M${n1(x - r * .2)},${n1(y)} m-${n1(r * .2)},0 a${n1(r * .2)},${n1(r * .22)} 0 1 1 ${n1(r * .3)},${n1(r * .2)} a${n1(r * .45)},${n1(r * .5)} 0 1 1 -${n1(r * .62)},-${n1(r * .5)} a${n1(r * .7)},${n1(r * .78)} 0 0 1 ${n1(r * 1.02)},-${n1(r * .1)}`, "#c99a48", 1.6);
  // a shell
  const shell = (x, y, s, r = 0, f = "#f6c6b0") => G(x, y, `<path d="M-9,4 Q-10,-8 0,-10 Q10,-8 9,4 Q0,9 -9,4Z" fill="${f}" ${A.st(1.5)}/><path d="M0,6 L0,-9 M-4,5 L-5,-7 M4,5 L5,-7" stroke="${O}" stroke-width="1"/>`, r, s);
  const starfish = (x, y, s, r = 0) => { let p = ""; for (let i = 0; i < 10; i++) { const a = Math.PI / 5 * i - Math.PI / 2, rr = i % 2 ? 4.5 : 11; p += (i ? "L" : "M") + n1(Math.cos(a) * rr) + "," + n1(Math.sin(a) * rr); } return G(x, y, P(p + "Z", "#f0a868", 1.6) + Ci(0, 0, 1.4, "#d9853a", 0), r, s); };

  // ================================================================ 1. spring-rosie: the tea shop doorstep under the cherry tree
  S["spring-rosie"] = { svg: () => {
    let o = `<rect width="680" height="480" fill="#f4e6cf"/>`;
    o += A.cloud(110, 70, .7) + A.cloud(600, 64, .85) + A.cloud(470, 150, .5) + A.cloud(560, 196, .38);
    o += A.bird(540, 118, 1) + A.bird(560, 128, .8);
    // far hills and the town's roofs beyond the square
    o += P(`M-5,262 Q100,236 220,250 Q330,262 440,242 Q560,226 690,246 V480 H-5Z`, "#c3dcc9", 2.2);
    for (let i = 0; i < 8; i++) o += A.farTree(240 + i * 30 + (i % 2) * 8, 256 - (i % 3) * 3, 9, "#a9cdb4", "#8fb89c", 30 + i);
    // the shop: cream walls, a tiled roof, a scalloped red awning, a big paned window with pansy boxes
    o += P(`M-10,140 H212 V420 H-10Z`, "#f3e2c6", 2.6);
    o += P(`M-16,148 L40,84 H178 L222,148Z`, "#c9705a", 2.6);
    for (let i = 0; i < 4; i++) { const y = 100 + i * 12; o += L(`M${n1(40 - (y - 84) * .88 + 4)},${y} H${n1(178 + (y - 84) * .69 - 4)}`, "#b25e4a", 1.6); }
    o += Rc(150, 64, 22, 34, "#b98a66", 2.4) + Rc(146, 58, 30, 8, "#a8754e", 2.2, 2);
    o += Rc(26, 158, 150, 30, "#f6ead4", 2.4, 6) + teapot(101, 182, .75, "#e8857a", "#d26f66");
    o += P(`M-10,206 H212 V220 H-10Z`, "#d9665a", 2.4);
    let val = `M-10,220 H212`; for (let k = 0; k < 9; k++) { const x0 = 212 - k * 24.7, x1 = 212 - (k + 1) * 24.7; val += ` Q${n1((x0 + x1) / 2)},238 ${n1(x1)},220`; }
    o += P(val + "Z", "#e57b6c", 2.2);
    // window (left) and door (right)
    o += Rc(10, 250, 110, 104, "#d9eef8", 2.6, 3) + L(`M65,250 V354 M10,302 H120`, O, 2.4) + F(`M16,256 L40,256 L16,284Z`, "#eef7fb") + F(`M71,308 L94,308 L71,334Z`, "#eef7fb");
    o += teapot(40, 346, .6, "#8fb8c9", "#79a3b6") + teapot(92, 346, .55, "#f2c25a", "#deaa44") + cup(64, 298, .7) + cup(100, 298, .7);
    o += Rc(4, 354, 122, 20, "#a8754e", 2.4, 3);
    const PC = [["#a58bd0", "#8f74bf"], ["#f8d877", "#ecb84a"], ["#f2a7a0", "#e08a84"], ["#fdf3e2", "#c9b3e6"]];
    for (let i = 0; i < 6; i++) o += A.leaf(14 + i * 20, 356, -30, 10, 4, "#7fae5e") + pansy(16 + i * 20, 350 - (i % 2) * 3, 8, PC[i % 4][0], PC[i % 4][1]);
    o += Rc(140, 258, 60, 162, "#8fb39a", 2.6, 4) + Rc(150, 270, 40, 46, "#d9eef8", 2.2, 20) + L(`M170,270 V316`, O, 1.8) + Ci(190, 352, 3.4, "#e2b44c", 1.6) + Rc(150, 330, 40, 74, "none", 1.8, 3);
    o += P(`M132,420 H210 V430 H132Z`, "#d9ccb8", 2.2);
    // hedge behind the friend, with small blossoms
    const hp = []; for (let i = 0; i < 9; i++) hp.push([216 + i * 30, 352 - (i % 2) * 6, 22 + (i % 3) * 3]); hp.push(["r", 204, 352, 272, 40, 8]);
    o += A.puff(hp, "#7aa866") + hp.slice(0, 9).map(([x, y, r]) => El(x - r * .3, y - r * .45, r * .42, r * .26, "#94bf7c", 0)).join("");
    o += A.scatter(22, 11, 200, 480, 326, 386, (x, y, k) => A.bloom(x, y, 3.6, k % 2 ? "#fde4ea" : "#fdf3e2", "#e98aa2"), false);
    // the cherry tree on the right
    o += A.tree(574, 360, 120, [[-6, -30, 92, 66], [-70, 6, 42, 32], [52, 10, 46, 34]], T.blossom, "#9a6a48", 7);
    o += A.scatter(24, 12, 470, 680, 160, 330, (x, y) => (Math.hypot((x - 568) / 96, (y - 236) / 70) < .85 ? A.bloom(x, y, 4, "#fdf3f4", "#e98aa2") : ""), false);
    // the cobbled square
    o += P(`M-10,420 H690 V480 H-10Z`, "#e6d6bc", 2.6) + P(`M212,392 H690 V420 H212Z`, "#dfcdb0", 0);
    o += P(`M212,392 Q460,384 690,392`, "none", 2.2);
    const r = rnd(5);
    for (let i = 0; i < 26; i++) { const x = r() * 680, y = 398 + r() * 78; if ((x > 236 && x < 444 && y > 430) || (x > 450 && y > 440)) continue; o += El(x, y, 9 + r() * 6, 4 + r() * 2, r() > .5 ? "#d9c6a6" : "#efe2ca", 1.4); }
    // the bistro table under the tree, set for two
    o += El(520, 454, 52, 6, O, 0).replace("/>", ' opacity=".16"/>') + El(604, 458, 24, 4, O, 0).replace("/>", ' opacity=".16"/>');
    o += G(520, 452, P(`M-3,0 V-46 H3 V0Z`, "#5a6a8a", 2) + P(`M-20,0 Q0,-8 20,0`, "none", 2.4) + L(`M-18,0 Q0,-9 18,0`, "#5a6a8a", 2.4) + El(0, -48, 46, 9, "#fdf3e2", 2.4) + teapot(-6, -52, .8) + cup(24, -52, .75) + cup(-30, -52, .75, "#f6ead4"), 0, 1);
    o += G(604, 456, L(`M-14,0 L-12,-28 M14,0 L12,-28`, O, 4.6) + L(`M-14,0 L-12,-28 M14,0 L12,-28`, "#5a6a8a", 2.4) + P(`M-18,-34 H18 V-26 H-18Z`, "#e57b6c", 2.2) + L(`M-14,-34 L-14,-66 Q0,-76 14,-66 L14,-34`, O, 4.6) + L(`M-14,-34 L-14,-66 Q0,-76 14,-66 L14,-34`, "#5a6a8a", 2.4) + L(`M-14,-50 H14`, "#5a6a8a", 2), 0, 1);
    o += A.wateringCan(654, 474, .42) + A.pot(470, 474, 36, 26, "#d4875e") + A.tulip(462, 448, 26, "#fdf3e2", "#ecdcc4", 8) + A.tulip(476, 448, 30, "#f6b48e", "#ea9a72", 9);
    // potted tulips by the door, and grasses
    o += A.pot(196, 470, 40, 30) + A.tulip(188, 440, 30, "#f4a7b9", "#e88ca2", 3) + A.tulip(204, 440, 36, "#f8d877", "#ecc15a", 4);
    o += A.pot(30, 476, 46, 32, "#b9c9d8", "#c9d8e4", "#a6b8c8") + A.tulip(20, 444, 34, "#f6b48e", "#ea9a72", 5) + A.tulip(40, 444, 30, "#fdf3e2", "#ecdcc4", 6);
    o += A.tuft(500, 476, 1) + A.tuft(236, 474, .8) + A.tuft(86, 476, .8);
    o += A.scatter(26, 23, 0, 680, 96, 470, (x, y, k) => A.petal(x, y, 4 + (k % 3), k % 2 ? "#f8d0d9" : "#fde4ea", k * 41));
    return o;
  } };

  // ================================================================ 2. spring-snowpig: balloon morning over the blossom orchards
  function balloon(x, y, r, c1, c2, c3, s = 1) {
    let o = P(`M${-r * .28},${r * 1.18} L${-r * .2},${r * 1.5} M${r * .28},${r * 1.18} L${r * .2},${r * 1.5}`, "none", 1.6) + L(`M${-r * .32},${r * 1.12} L${-r * .2},${r * 1.5} M${r * .32},${r * 1.12} L${r * .2},${r * 1.5}`, O, 1.6);
    const env = `M0,${-r} C${r * 1.3},${-r} ${r * 1.15},${r * .55} ${r * .32},${r * 1.12} H${-r * .32} C${-r * 1.15},${r * .55} ${-r * 1.3},${-r} 0,${-r}Z`;
    o += P(env, c1, 2.6);
    o += F(`M0,${-r + 2} C${r * .5},${-r} ${r * .5},${r * .6} ${r * .14},${r * 1.1} H${-r * .14} C${-r * .5},${r * .6} ${-r * .5},${-r} 0,${-r + 2}Z`, c2);
    o += P(`M${-r * .95},${r * .2} Q0,${r * .42} ${r * .95},${r * .2} L${r * .82},${r * .5} Q0,${r * .7} ${-r * .82},${r * .5}Z`, c3, 2);
    o += L(`M0,${-r} C${r * .5},${-r} ${r * .5},${r * .6} ${r * .14},${r * 1.1} M0,${-r} C${-r * .5},${-r} ${-r * .5},${r * .6} ${-r * .14},${r * 1.1}`, O, 1.8);
    o += P(`M${-r * .24},${r * 1.5} H${r * .24} L${r * .2},${r * 1.78} H${-r * .2}Z`, "#c48e58", 2.2) + L(`M${-r * .22},${r * 1.6} H${r * .22}`, "#a8743f", 1.4);
    return G(x, y, o, 0, s);
  }
  S["spring-snowpig"] = { svg: () => {
    let o = `<rect width="680" height="480" fill="#d3e7f0"/>`;
    o += A.cloud(96, 60, .75) + A.cloud(590, 52, .7) + A.cloud(250, 140, .45) + A.cloud(520, 214, .4) + A.cloud(30, 190, .5);
    // a kite on the left, and a far balloon
    o += L(`M120,140 Q150,240 196,310`, O, 1.4) + G(120, 132, P(`M0,-22 L15,0 L0,26 L-15,0Z`, "#f6b48e", 2.2) + F(`M0,-22 L15,0 L0,0Z`, "#f8c8a8") + L(`M0,-22 V26 M-15,0 H15`, O, 1.4), 12);
    [[132, 168], [138, 190], [146, 212]].forEach(([x, y], i) => { o += G(x, y, P(`M-6,-4 L0,0 L-6,4Z M6,-4 L0,0 L6,4Z`, i % 2 ? "#8fc47a" : "#f2a7a0", 1.4)); });
    o += balloon(44, 110, 22, "#a9c8e8", "#cfe0f2", "#f8d877", 1);
    // far hills, orchards in blossom
    o += P(`M-5,250 Q120,214 250,234 Q380,252 500,226 Q600,208 690,222 V480 H-5Z`, "#c3dcc9", 2.2);
    for (let i = 0; i < 12; i++) o += A.farTree(22 + i * 56 + (i % 2) * 14, 244 - (i % 3) * 5 - (i > 7 ? 14 : 0), 9, i % 4 ? "#a9cd9a" : "#fbe0e6", i % 4 ? "#8fb880" : "#e7a3b6", 40 + i);
    o += P(`M-5,292 Q140,262 290,280 Q420,294 520,272 Q610,254 690,262 V480 H-5Z`, "#b4d69c", 2.4);
    o += F(`M-5,300 Q140,272 290,290 Q420,302 520,282 Q610,266 690,272 V280 Q610,276 520,292 Q420,312 290,300 Q140,284 -5,310Z`, "#c4e0ac");
    o += G(470, 286, P(`M-34,0 V-34 H34 V0Z`, "#e6dccb", 2.4) + P(`M-42,-32 L0,-62 L42,-32Z`, "#8fa6b8", 2.4) + Rc(-26, -26, 16, 14, "#fbe2a6", 2) + Rc(8, -24, 14, 24, "#8a5e40", 2) + Rc(18, -72, 10, 22, "#b9a898", 2) + L(`M23,-76 q-5,-8 2,-14 q7,-6 0,-13`, "#f6f2ea", 3) + L(`M-34,-12 H-10 M10,-8 H34`, "#cfc2ae", 1.4));
    o += A.tree(196, 300, 46, [[0, -10, 38, 30]], T.blossom, "#9a6a48", 31) + A.tree(30, 304, 52, [[0, -12, 44, 34]], ["#5f8f56", "#7aa866", "#94bf7c", "#b4d69c"], "#9a6a48", 35);
    // a dry-stone wall winding over the hill
    const r = rnd(9);
    for (let row = 0; row < 2; row++) for (let i = 0; i < 40; i++) { const x = -6 + i * 12 + row * 6, y = 330 - row * 9 - Math.sin(i * .16) * 6; if (x > 226 && x < 454) continue; o += A.stone(x, y, 8 + r() * 3, 6 + r() * 1.5, r() > .5 ? "#d9ccb8" : "#cbbda6"); }
    // Snowball's balloon, tethered on the hill to the right
    o += L(`M570,262 Q592,300 600,330`, O, 1.8) + Rc(597, 320, 6, 22, "#a8754e", 2) + P(`M584,344 Q584,330 596,330 Q610,330 610,344Z`, "#d9b47e", 2.2) + L(`M590,336 h14`, "#bf955f", 1.4);
    o += balloon(560, 150, 62, "#f6d36a", "#8fc0e0", "#ea8a72", 1);
    o += A.bird(440, 130, 1) + A.bird(462, 140, .8);
    // the meadow
    o += P(`M-5,344 Q120,326 250,336 Q360,344 460,334 Q580,322 690,332 V480 H-5Z`, "#a9d08c", 2.5);
    o += F(`M-5,352 Q120,334 250,344 Q360,352 460,342 Q580,330 690,340 V346 Q580,338 460,350 Q360,362 250,352 Q120,344 -5,362Z`, "#bcdb9f");
    // a picnic on a plain blanket, a basket and a flask
    o += P(`M454,420 L624,406 L660,452 L480,470Z`, "#9fc0d8", 2.6) + P(`M462,424 L618,411 L648,449 L484,464Z`, "none", 1.6).replace(`fill="none"`, `fill="none" stroke-dasharray="5 6"`);
    o += G(544, 434, P(`M-30,-22 Q0,-56 30,-22`, "none", 6) + L(`M-30,-22 Q0,-56 30,-22`, "#c9a57a", 3) + P(`M-34,-24 H34 L28,4 H-28Z`, "#d9b47e", 2.4) + L(`M-32,-14 H32 M-30,-5 H30`, "#bf955f", 1.6) + P(`M-34,-24 H34 V-17 H-34Z`, "#e6c48c", 2), 0, 1);
    o += teapot(606, 440, .9, "#f2a7a0", "#de8a84") + cup(502, 446, .8);
    // daffodils and grasses
    for (let i = 0; i < 10; i++) { const x = 8 + i * 22 + (i % 2) * 6; if (x < 222) o += daffodil(x, 476 - (i % 2) * 8, 46 + (i % 3) * 8, 60 + i); }
    for (let i = 0; i < 4; i++) o += daffodil(456 + i * 12, 478 - (i % 2) * 5, 40 + (i % 2) * 8, 80 + i);
    o += daffodil(670, 476, 44, 90) + daffodil(654, 480, 36, 91);
    o += A.tuft(212, 476, 1) + A.tuft(452, 478, .9) + A.tuft(180, 470, .7) + A.tuft(640, 470, .8);
    o += A.scatter(8, 31, 0, 680, 110, 330, (x, y, k) => A.petal(x, y, 3.6 + (k % 3), k % 2 ? "#f8d0d9" : "#fde4ea", k * 37));
    return o;
  } };

  // ================================================================ 3. summer-pip: the beach below the lighthouse
  S["summer-pip"] = { svg: () => {
    let o = `<rect width="680" height="480" fill="#cfe8f2"/>`;
    o += A.cloud(100, 64, .75) + A.cloud(500, 120, .5) + A.cloud(260, 150, .42) + A.cloud(420, 160, .36);
    o += A.bird(150, 140, 1) + A.bird(170, 150, .8) + A.bird(520, 128, .9);
    // the sea, with a sailboat far out
    o += P(`M-5,248 H690 V480 H-5Z`, "#8fcfd0", 2.4);
    o += A.scatter(18, 7, 0, 680, 262, 326, (x, y, k) => L(`M${n1(x - 12)},${n1(y)} q6,-3 12,0 q6,3 12,0`, k % 2 ? "#b8e2de" : "#74b8bc", 1.6));
    o += G(300, 258, P(`M-12,0 H12 L9,5 H-9Z`, "#a8754e", 1.8) + L(`M0,0 V-24`, O, 1.8) + P(`M1,-22 L13,-3 H1Z`, "#f6ead4", 1.8)) + G(426, 262, P(`M-18,0 H18 L13,7 H-13Z`, "#c9876a", 2) + L(`M0,0 V-34`, O, 2) + P(`M2,-32 L18,-4 H2Z`, "#fdf3e2", 2) + P(`M-2,-26 L-13,-4 H-2Z`, "#f6c3b0", 2));
    o += G(118, 276, P(`M-8,6 Q-8,-10 0,-12 Q8,-10 8,6Z`, "#e0604f", 2) + P(`M-8,-2 H8 V2 H-8Z`, "#fdf3e2", 0) + L(`M0,-12 V-20`, O, 1.8) + Ci(0, -21, 2.4, "#f8d877", 1.2) + L(`M-14,8 q7,-3 14,0 q7,3 14,0`, "#b8e2de", 1.6));
    const rock = (x, y, rx, ry) => El(x, y + 2, rx * 1.4, ry * .6, "none", 0).replace(`fill="none"`, `fill="none" stroke="#e8f4ee" stroke-width="2.4"`) + A.stone(x, y, rx, ry, "#b7a6a8", "#cdbfbf");
    o += rock(40, 314, 16, 10) + rock(66, 320, 9, 6) + rock(430, 300, 12, 7);
    // the headland and its lighthouse (right)
    o += P(`M470,250 Q520,206 600,196 Q650,192 690,196 V330 H452 Q446,290 470,250Z`, "#c9b39a", 2.6) + F(`M480,252 Q520,216 590,206 Q560,232 520,262Z`, "#dccab4");
    o += P(`M486,232 Q540,200 600,194 Q650,190 690,194 V206 Q640,204 600,208 Q540,214 496,240Z`, "#9cc77e", 2.2);
    o += L(`M478,272 Q540,262 600,258 M466,300 Q540,290 690,284 M520,318 Q600,312 690,306`, "#b49c82", 1.8) + A.tuft(500, 244, .8, "#8fb86e", "#a6cc7c") + A.tuft(660, 200, .8, "#8fb86e", "#a6cc7c");
    o += L(`M596,204 L586,224 L562,236 L548,256 L528,270`, O, 6) + L(`M596,204 L586,224 L562,236 L548,256 L528,270`, "#e8d6b8", 3.4) + L(`M650,196 V172 M650,172 h-4`, O, 2.4) + A.bird(650, 166, .9);
    const lx = 610;
    o += P(`M${lx - 24},198 L${lx - 16},96 H${lx + 16} L${lx + 24},198Z`, "#f3ece0", 2.6) + P(`M${lx - 20},154 L${lx - 19},138 H${lx + 19} L${lx + 20},154Z`, "#d9665a", 2.2);
    o += Rc(lx - 22, 86, 44, 10, "#5a6a8a", 2.2, 2) + Rc(lx - 13, 64, 26, 22, "#f6dc8a", 2.2, 2) + L(`M${lx},64 V86`, O, 1.4) + P(`M${lx - 17},64 L${lx},48 L${lx + 17},64Z`, "#d9665a", 2.2) + Ci(lx, 46, 3, "#5a6a8a", 1.6);
    o += Rc(lx - 6, 176, 12, 22, "#8fb39a", 2, 5) + Rc(lx - 5, 116, 10, 12, "#a8d0dc", 1.8, 2);
    // the beach
    o += P(`M-5,338 Q120,326 260,332 Q420,340 540,326 Q620,318 690,322 V480 H-5Z`, "#f3dcae", 2.5);
    o += L(`M-5,344 Q120,332 260,338 Q420,346 540,332 Q620,324 690,328`, "#fdf3e2", 4) + F(`M-5,350 Q120,338 260,344 Q420,352 540,338 Q620,330 690,334 V350 Q600,344 520,352 Q400,362 260,354 Q120,350 -5,362Z`, "#ead0a0");
    // the stone stack on the left, a parasol and a towel
    const st = [[92, 430, 38, 16, "#cbbda6"], [94, 404, 30, 13, "#d9ccb8"], [90, 382, 24, 11, "#bfb098"], [93, 364, 17, 9, "#d9ccb8"], [92, 349, 11, 7, "#cbbda6"]];
    st.forEach(([x, y, rx, ry, f]) => { o += A.stone(x, y, rx, ry, f); });
    o += L(`M190,446 L204,264`, O, 6) + L(`M190,446 L204,264`, "#e6cfa6", 3);
    o += P(`M130,276 Q150,228 206,226 Q262,232 278,282 Q258,268 240,278 Q222,262 204,270 Q186,262 168,276 Q150,266 130,276Z`, "#ea8a72", 2.6) + F(`M206,228 Q236,232 252,252 Q234,250 222,262 Q214,244 206,228Z`, "#f4a98e") + Ci(205, 224, 4, "#f8d877", 1.6);
    o += P(`M12,456 L120,446 L136,474 L22,480Z`, "#6f94d6", 2.4) + P(`M18,458 L116,449 L120,456 L22,465Z`, "#f8d877", 0);
    // a beach ball by the friend's feet, the sandcastle and bucket on the right
    o += Ci(210, 446, 18, "#fdf3e2", 2.4) + F(`M210,428 Q196,446 210,464 Q202,446 210,428Z`, "#e0604f") + F(`M210,428 Q232,436 226,456 Q222,442 210,428Z`, "#6fa8d8") + F(`M196,436 Q190,450 198,460 Q196,448 196,436Z`, "#f8d877") + Ci(210, 446, 18, "none", 2.4) + Ci(210, 446, 3.4, "#f8d877", 1.4);
    const cx = 566;
    o += P(`M${cx - 66},456 L${cx - 60},412 H${cx + 60} L${cx + 66},456Z`, "#e8c88a", 2.6);
    o += P(`M${cx - 54},412 V384 H${cx - 44} V376 H${cx - 34} V384 H${cx - 24} V412Z`, "#e8c88a", 2.4) + P(`M${cx + 24},412 V384 H${cx + 34} V376 H${cx + 44} V384 H${cx + 54} V412Z`, "#e8c88a", 2.4);
    o += P(`M${cx - 22},412 V360 H${cx - 12} V352 H${cx - 2} V360 H${cx + 2} V352 H${cx + 12} V360 H${cx + 22} V412Z`, "#efd49c", 2.4) + P(`M${cx - 8},412 V398 Q${cx},388 ${cx + 8},398 V412Z`, "#c9a56a", 2);
    o += L(`M${cx},352 V326`, O, 2) + P(`M${cx + 1},326 L${cx + 20},332 L${cx + 1},338Z`, "#e0604f", 1.8) + shell(cx - 38, 440, .8, -10) + shell(cx + 30, 444, .7, 20, "#f8d0d9");
    o += G(642, 448, P(`M-14,-26 H14 L10,0 H-10Z`, "#6fa8d8", 2.2) + L(`M-14,-26 Q0,-44 14,-26`, O, 1.8) + P(`M-15,-28 H15 V-22 H-15Z`, "#8fbfe6", 1.8)) + G(612, 464, P(`M0,0 L18,-42`, "none", 0) + L(`M0,0 L20,-44`, O, 4) + L(`M0,0 L20,-44`, "#e0b25a", 2) + P(`M-8,2 Q-2,-12 8,-6 L6,6Z`, "#e0604f", 2), 0);
    o += starfish(470, 466, 1, 14) + shell(30, 400, .9, 30) + shell(280, 470, .7, -20, "#f8d0d9") + starfish(150, 470, .8, -10);
    return o;
  } };

  // ================================================================ 4. summer-pepper: the blimp moored on the hay hills
  S["summer-pepper"] = { svg: () => {
    let o = `<rect width="680" height="480" fill="#d5e8ef"/>`;
    o += A.cloud(600, 60, .85) + A.cloud(470, 140, .5) + A.cloud(40, 70, .55) + A.cloud(640, 180, .4);
    // Pepper's blimp, tethered to its mooring mast on the left
    o += G(118, 150, P(`M-40,-28 L-56,-46 H-40 L-28,-30Z M-40,28 L-56,44 H-40 L-28,30Z`, "#c96a3c", 2.2) + El(0, 0, 76, 36, "#e8954f", 2.8) + F(`M-30,-30 Q20,-40 60,-14 Q20,-28 -30,-30Z`, "#f2b27a") +
      L(`M-62,0 H70`, "#c96a3c", 2.2) + Rc(-22, 30, 48, 18, "#fdf3e2", 2.2, 6) + Ci(-10, 39, 4, "#a8d0dc", 1.4) + Ci(4, 39, 4, "#a8d0dc", 1.4) + Ci(18, 39, 4, "#a8d0dc", 1.4) + P(`M-56,-8 L-80,-24 L-80,24 L-56,8Z`, "#c96a3c", 2.4));
    o += L(`M42,150 Q48,190 54,218`, O, 1.8) + A.bird(430, 150, 1) + A.bird(452, 160, .8) + A.bird(560, 130, .9) + A.bird(300, 170, .7);
    // far hills, golden fields and hedges, the hay cut into rolls
    o += P(`M-5,246 Q90,222 190,236 Q300,250 400,228 Q520,206 690,226 V480 H-5Z`, "#c5dcb6", 2.2);
    for (let i = 0; i < 10; i++) o += A.farTree(230 + i * 46 + (i % 2) * 10, 238 - (i % 3) * 5 - i * 1.2, 8, "#a9cd9a", "#8fb880", 50 + i);
    o += P(`M-5,276 Q120,252 260,266 Q400,280 520,258 Q610,244 690,252 V480 H-5Z`, "#e6cf86", 2.4);
    o += P(`M300,272 Q420,282 520,262 Q610,248 690,256 V300 Q560,300 430,306 Q360,304 300,272Z`, "#c9dc8c", 2.2);
    o += L(`M-5,300 Q130,286 300,296 Q420,306 540,292 Q620,284 690,288`, "#8fb36e", 3) + A.scatter(14, 41, 0, 680, 288, 300, (x, y) => P(A.leafyD(x, y - 4, 10, 8, x), "#8fb36e", 1.6), false);
    o += hayRoll(120, 284, 12) + hayRoll(170, 290, 13) + hayRoll(560, 276, 11) + hayRoll(610, 280, 12) + hayRoll(470, 290, 10);
    // the mooring mast: a short tower with a ladder and a ring on top
    o += P(`M36,346 L46,240 H62 L72,346Z`, "#d9ccb8", 2.6) + F(`M56,242 H62 L72,344 H62Z`, "#c4b6a0") + L(`M50,340 L54,250 M60,340 L58,250`, "#a8754e", 1.6) + L(`M51,330 H59 M51,312 H59 M52,294 H59 M52,276 H59 M53,258 H59`, "#a8754e", 1.6) + Rc(38, 232, 32, 10, "#5a6a8a", 2.2, 3) + Ci(54, 224, 7, "none", 2.6) + Ci(54, 224, 7, "none", 0);
    // the meadow
    o += P(`M-5,340 Q120,322 250,332 Q360,340 470,328 Q580,318 690,326 V480 H-5Z`, "#a9d08c", 2.5);
    o += F(`M-5,348 Q120,330 250,340 Q360,348 470,336 Q580,326 690,334 V340 Q580,334 470,346 Q360,358 250,348 Q120,340 -5,358Z`, "#bcdb9f");
    o += A.fence(-10, 230, 372, 30) + A.fence(450, 600, 368, 30);
    o += A.scatter(18, 61, 0, 680, 344, 372, (x, y) => poppy(x, y, 4.2));
    // the windsock on the right
    o += L(`M594,452 V250`, O, 5) + L(`M594,452 V250`, "#d9ccb8", 2.6) + Ci(594, 248, 4, "#d9ccb8", 2) + P(`M596,256 L652,266 L648,286 L596,284Z`, "#ea8a52", 2.4) + L(`M614,259 L613,285 M634,262 L632,286`, O, 1.6);
    // a picnic hamper with a lid, and the map
    o += G(510, 450, P(`M-36,0 L-32,-38 H32 L36,0Z`, "#c48e58", 2.4) + L(`M-34,-26 H34 M-35,-13 H35`, "#a8743f", 1.4) + L(`M-20,-38 L-18,0 M0,-38 V0 M20,-38 L18,0`, "#a8743f", 1.2) + P(`M-36,-38 H36 L32,-48 H-32Z`, "#d9a46c", 2.2) + L(`M-14,-48 Q0,-64 14,-48`, O, 4.6) + L(`M-14,-48 Q0,-64 14,-48`, "#c48e58", 2.4) + Rc(-6, -40, 12, 6, "#e0604f", 1.6, 2));
    o += G(566, 452, P(`M-22,0 L20,-3 L24,-22 L-18,-19Z`, "#f3e2c6", 2) + L(`M-10,-10 q8,-6 14,0 t10,-2`, "#e0604f", 1.6) + Ci(10, -12, 2.4, "#6fa8d8", 0), -4);
    // poppies, cornflowers and grasses
    for (let i = 0; i < 9; i++) { const x = 6 + i * 24; if (x > 222) continue; const y = 478 - (i % 2) * 10; o += A.stem(`M${x},${y} Q${x + 2},${y - 20} ${x + (i % 3) - 1},${y - 40 - (i % 3) * 6}`, "#7fae5e", 1.8) + poppy(x + (i % 3) - 1, y - 40 - (i % 3) * 6); }
    o += cornflowers(150, 470, 36, 3) + cornflowers(470, 476, 34, 4) + cornflowers(660, 478, 40, 5);
    for (let i = 0; i < 5; i++) { const x = 560 + i * 22, y = 474 - (i % 2) * 8; o += A.stem(`M${x},${y} Q${x - 2},${y - 18} ${x},${y - 34}`, "#7fae5e", 1.8) + poppy(x, y - 34, 6.4); }
    o += A.tuft(216, 476, 1) + A.tuft(456, 478, .9) + A.tuft(90, 470, .8) + A.tuft(610, 476, .8);
    return o;
  } };

  // ================================================================ 5. autumn-camel: the post lane through the woods
  S["autumn-camel"] = { svg: () => {
    let o = `<rect width="680" height="480" fill="#f3e2c8"/>`;
    o += A.cloud(100, 64, .7, "#fbf0e0", "#efdcc4", "#fdf6ea") + A.cloud(590, 60, .75, "#fbf0e0", "#efdcc4", "#fdf6ea") + A.cloud(470, 150, .4, "#fbf0e0", "#efdcc4", "#fdf6ea");
    o += A.bird(250, 140, 1) + A.bird(268, 132, .9) + A.bird(286, 124, .8) + A.bird(232, 132, .9) + A.bird(214, 124, .8);
    // far hills and autumn woods
    o += P(`M-5,244 Q100,216 220,230 Q340,244 450,222 Q570,204 690,222 V480 H-5Z`, "#e2c69c", 2.2);
    const wc = ["#e8a868", "#f0c470", "#dc8a5c", "#c9a060"];
    for (let i = 0; i < 14; i++) o += A.farTree(10 + i * 50 + (i % 2) * 10, 240 - (i % 3) * 4 - Math.sin(i * .8) * 6, 10, wc[i % 4], "#b8764e", 60 + i);
    o += P(`M-5,286 Q140,262 290,278 Q420,290 530,270 Q620,256 690,262 V480 H-5Z`, "#d8c07e", 2.4);
    // the lane, winding down to the front
    o += P(`M396,270 Q414,268 426,272 Q470,318 450,350 Q430,382 470,420 Q500,452 500,490 H200 Q224,430 300,400 Q380,368 388,330 Q394,300 396,270Z`, "#ead6ac", 2.5) + F(`M404,288 Q416,288 420,292 Q446,322 432,346 Q414,376 446,410 Q400,404 330,408 Q390,378 398,340 Q402,312 404,288Z`, "#f1e2c2");
    o += A.stone(452, 330, 9, 5) + A.stone(470, 440, 12, 6) + A.stone(222, 470, 10, 6);
    // a hedgerow along the lane
    o += A.tuft(300, 300, .8, "#b8a05a", "#d4bf7a") + A.tuft(520, 296, .8, "#b8a05a", "#d4bf7a");
    // trees: big ones either side, behind the friend a smaller one
    o += A.tree(70, 330, 96, [[-4, -24, 74, 60], [-50, 10, 34, 28], [44, 8, 36, 28]], T.orange, "#8a5e40", 13);
    o += A.tree(612, 322, 106, [[0, -28, 80, 64], [-52, 8, 36, 28], [50, 8, 34, 26]], T.red, "#8a5e40", 17);
    o += A.tree(470, 296, 60, [[0, -12, 42, 34]], T.gold, "#8a5e40", 19) + A.tree(232, 300, 52, [[0, -10, 36, 30]], T.gold, "#8a5e40", 23);
    // the little brown post office (left)
    o += P(`M86,422 V330 H218 V422Z`, "#d8b48a", 2.6) + P(`M74,334 L152,282 L230,334Z`, "#8a6a5a", 2.6) + L(`M100,322 L152,288 L204,322`, "#76584a", 1.6);
    o += Rc(102, 350, 40, 34, "#fbe2a6", 2.2, 3) + L(`M122,350 V384 M102,367 H142`, O, 1.6) + Rc(162, 352, 38, 70, "#7d5a4a", 2.4, 4) + Ci(192, 390, 2.6, "#e2b44c", 1.2);
    o += Ci(152, 316, 13, "#f6ead4", 2.2) + P(`M144,311 H160 V322 H144Z`, "#fdf3e2", 1.6) + L(`M144,311 L152,317 L160,311`, O, 1.4);
    o += Rc(92, 412, 124, 10, "#c9a57a", 2, 2);
    // the pillar box by the lane
    o += G(232, 452, P(`M-14,0 V-58 Q-14,-72 0,-72 Q14,-72 14,-58 V0Z`, "#d9534b", 2.4) + P(`M-17,-58 H17 V-52 H-17Z`, "#c4463f", 2) + Rc(-8, -46, 16, 4, "#5a3a26", 1.4, 1) + P(`M-18,0 H18 V6 H-18Z`, "#c4463f", 2) + F(`M-9,-66 Q-4,-70 2,-70 Q-6,-64 -8,-56Z`, "#ea7a70"));
    // the signpost and the parcel cart (right)
    o += Rc(646, 330, 8, 120, "#9a6a48", 2.4) + G(650, 346, P(`M-40,-10 H22 L32,0 L22,10 H-40Z`, "#e6cfa6", 2.2) + L(`M-30,0 H14`, "#c9a57a", 2, .8)) + G(650, 370, P(`M30,-9 H-22 L-32,0 L-22,9 H30Z`, "#e6cfa6", 2.2) + L(`M20,0 H-14`, "#c9a57a", 2, .8));
    o += G(556, 444, Rc(-58, -40, 110, 24, "#c9a57a", 2.4, 3) + L(`M52,-30 L84,-50`, O, 5) + L(`M52,-30 L84,-50`, "#a8754e", 2.4) + Ci(-36, -8, 14, "#8a5e40", 2.4) + Ci(-36, -8, 4, "#e2b44c", 1.2) + Ci(32, -8, 14, "#8a5e40", 2.4) + Ci(32, -8, 4, "#e2b44c", 1.2) +
      Rc(-50, -78, 38, 38, "#d9b47e", 2.2, 3) + L(`M-31,-78 V-40 M-50,-59 H-12`, "#e0604f", 1.8) + Rc(-8, -66, 46, 26, "#e8c88a", 2.2, 3) + L(`M15,-66 V-40`, "#e0604f", 1.8) + Rc(-2, -96, 30, 30, "#a8c4a0", 2.2, 3) + L(`M-2,-81 H28 M13,-96 V-66`, "#f8d877", 1.8));
    // the verge: pumpkins, mushrooms, leaf heaps, grasses
    o += P(`M-5,456 Q60,440 120,452 Q180,446 220,462 V480 H-5Z`, "#e0874a", 2.2) + leaves(16, 71, 444, 478, ["#e0874a", "#f2c25a", "#c9604a"]);
    o += A.pumpkin(40, 464, .7) + A.pumpkin(612, 476, .8, "#f2c25a", "#deaa44", "#f8de8e") + mushroom(186, 470, 1) + mushroom(204, 474, .7, "#c98a5a") + mushroom(480, 476, .9);
    o += A.tuft(456, 478, 1, "#b8a05a", "#d4bf7a") + A.tuft(214, 476, .8, "#b8a05a", "#d4bf7a") + A.tuft(670, 470, .9, "#b8a05a", "#d4bf7a");
    o += leaves(26, 81, 100, 420, ["#e0874a", "#f2c25a", "#c9604a", "#eea062"]);
    return o;
  } };
  // ================================================================ 6. autumn-pickle: the dig by the river, among the hoodoos
  // a hoodoo: a tapering rock column with a cap stone and a few strata lines, foot centre x,y
  function hoodoo(x, y, h, w, f = "#e3a477", dk = "#cf8a5c", cap = "#b9876a") {
    let o = P(`M${x - w},${y} Q${x - w * .7},${y - h * .5} ${x - w * .42},${y - h * .72} Q${x - w * .6},${y - h * .86} ${x - w * .34},${y - h} H${x + w * .34} Q${x + w * .56},${y - h * .86} ${x + w * .4},${y - h * .72} Q${x + w * .7},${y - h * .5} ${x + w},${y}Z`, f, 2.6);
    o += F(`M${x + w * .2},${y - h * .98} H${x + w * .34} Q${x + w * .56},${y - h * .86} ${x + w * .4},${y - h * .72} Q${x + w * .7},${y - h * .5} ${x + w},${y} H${x + w * .45} Q${x + w * .4},${y - h * .5} ${x + w * .2},${y - h * .98}Z`, dk);
    for (let k = 1; k < 4; k++) { const yy = y - h * k * .22, ww = w * (1 - k * .16); o += L(`M${n1(x - ww * .8)},${n1(yy)} q${n1(ww * .4)},3 ${n1(ww * .8)},0`, "#c47a50", 1.6); }
    return o + P(`M${x - w * .62},${y - h + 2} Q${x - w * .7},${y - h - 14} ${x},${y - h - 16} Q${x + w * .72},${y - h - 14} ${x + w * .62},${y - h + 2}Z`, cap, 2.4);
  }
  // rabbitbrush: twiggy stems topped with rust and gold tufts, foot x,y
  const sage = (x, y, s, f = "#d9853a") => G(x, y, L(`M0,0 L-10,-16 M0,0 L-2,-20 M0,0 L8,-17 M0,0 L14,-10`, "#8a6a48", 1.8) + [[-10, -18], [-2, -22], [8, -19], [14, -12]].map(([a, b2], i) => P(A.leafyD(a, b2, 6, 4, i + x), i % 2 ? f : "#e8a848", 1.4)).join(""), 0, s);
  const cactus = (x, y, h) => P(`M${x - 8},${y} V${y - h + 8} Q${x - 8},${y - h} ${x},${y - h} Q${x + 8},${y - h} ${x + 8},${y - h + 8} V${y}Z`, "#8fae6e", 2.4) + P(`M${x - 8},${y - h * .45} H${x - 18} Q${x - 24},${y - h * .45} ${x - 24},${y - h * .55} V${y - h * .78} Q${x - 24},${y - h * .84} ${x - 19},${y - h * .84} Q${x - 14},${y - h * .84} ${x - 14},${y - h * .78} V${y - h * .58} H${x - 8}`, "#8fae6e", 2.2) + L(`M${x},${y - h + 6} V${y - 4}`, "#a8c486", 1.6);
  S["autumn-pickle"] = { svg: () => {
    let o = `<rect width="680" height="480" fill="#d6e2ee"/>`;
    o += A.cloud(96, 66, .7, "#fbefe2", "#f0dccb", "#fdf6ea") + A.cloud(600, 58, .75, "#fbefe2", "#f0dccb", "#fdf6ea") + A.cloud(480, 156, .38, "#fbefe2", "#f0dccb", "#fdf6ea");
    o += A.bird(200, 140, 1) + A.bird(218, 130, .8);
    // the far badlands: a mesa with strata, then the hoodoos
    o += P(`M-5,250 L40,214 H150 L172,236 H260 L280,206 H420 L446,232 H520 L548,200 H650 L690,236 V480 H-5Z`, "#e6b48a", 2.4);
    [[40, 150, 226], [280, 420, 220], [548, 650, 214]].forEach(([a, b2, y]) => { o += L(`M${a + 10},${y} H${b2 - 6} M${a + 4},${y + 10} H${b2 + 4} M${a + 30},${y + 20} H${b2 - 20}`, "#d49a6c", 1.6); });
    o += P(`M280,206 H420 L446,232 H520 L548,200 H560 V250 H260 V230Z`, "none", 0) + L(`M300,236 H520 M320,244 H500`, "#d49a6c", 1.6);
    o += hoodoo(64, 292, 120, 26) + hoodoo(112, 300, 84, 20, "#e8ae80", "#d4946a") + hoodoo(600, 296, 132, 28) + hoodoo(650, 300, 90, 20, "#e8ae80", "#d4946a") + hoodoo(540, 290, 66, 16, "#eab890", "#d89c70");
    // the river and its cottonwoods
    o += P(`M-5,300 Q170,286 340,294 Q520,302 690,290 V480 H-5Z`, "#d9bf8e", 2.4);
    o += P(`M-5,320 Q90,300 200,316 Q300,332 420,310 Q540,290 690,312 V336 Q560,316 430,336 Q300,356 190,338 Q90,324 -5,344Z`, "#9cc7cf", 2.4) + A.scatter(12, 91, 0, 680, 320, 332, (x, y, k) => L(`M${n1(x - 10)},${n1(y)} q5,-2 10,0 q5,2 10,0`, k % 2 ? "#c4e2e6" : "#86b6c0", 1.4));
    o += A.tree(170, 312, 62, [[0, -14, 46, 36], [-30, 4, 22, 18]], T.gold, "#9a7a58", 41) + A.tree(500, 306, 70, [[0, -16, 50, 40], [34, 6, 22, 18]], T.gold, "#9a7a58", 43) + A.tree(28, 316, 52, [[0, -10, 38, 30]], T.gold, "#9a7a58", 45);
    // the near ground
    o += P(`M-5,344 Q150,334 300,342 Q470,350 690,336 V480 H-5Z`, "#ecd3a6", 2.5) + F(`M-5,352 Q150,342 300,350 Q470,358 690,344 V350 Q470,366 300,358 Q150,352 -5,362Z`, "#f2deb8");
    // the dig: stakes and rope round a square, a bone coming out of the ground, the tools
    const dg = (x, y) => [x, y];
    const c = [dg(470, 384), dg(640, 378), dg(664, 452), dg(486, 462)];
    o += P(`M${c.map((p) => p.join(",")).join(" L")}Z`, "#dcbb88", 2.2);
    { let sk = ""; for (let i = 0; i < 7; i++) sk += El(522 + i * 13, 432 - i * 2.6, 6, 4.4, "#f6ead4", 1.8, -12);
      for (let i = 0; i < 5; i++) sk += L(`M${548 + i * 12},${424 - i * 2.4} q-6,-14 4,-24`, O, 5) + L(`M${548 + i * 12},${424 - i * 2.4} q-6,-14 4,-24`, "#f6ead4", 2.6);
      sk += P(`M602,416 Q612,400 630,404 Q640,412 632,422 Q620,428 606,424Z`, "#f6ead4", 2) + Ci(622, 412, 2.6, "#c9a070", 0); o += sk; }
    o += El(560, 400, 14, 4, "#c9a070", 0) + El(610, 446, 10, 3, "#c9a070", 0);
    c.forEach(([x, y]) => { o += Rc(x - 3, y - 26, 6, 28, "#9a6a48", 2); });
    o += L(`M${c[0][0]},${c[0][1] - 20} L${c[1][0]},${c[1][1] - 20} L${c[2][0]},${c[2][1] - 20} M${c[0][0]},${c[0][1] - 20} L${c[3][0]},${c[3][1] - 20} L${c[2][0]},${c[2][1] - 20}`, "#e0604f", 2);
    o += G(456, 456, P(`M-20,0 L-24,-24 H24 L20,0Z`, "#8fb8c9", 2.2) + El(0, -24, 24, 6, "#79a3b6", 2) + L(`M-18,-22 L18,-26 M-14,-20 L20,-24`, O, 1, .5), 0, .9);
    o += G(640, 470, L(`M0,0 L26,-30`, O, 5) + L(`M0,0 L26,-30`, "#a8754e", 2.4) + P(`M24,-28 L34,-40 L38,-30 Z`, "#9aa4ae", 2), 0) + G(600, 472, Rc(-12, -6, 24, 6, "#a8754e", 1.8, 2) + P(`M12,-7 h10 v8 h-10Z`, "#f2c25a", 1.8), -10);
    // the wheelbarrow of rocks and a crate (left)
    o += A.barrow(110, 452, 1, A.stone(-16, -26, 12, 9, "#d4a07a") + A.stone(4, -30, 13, 10, "#e3b48a") + A.stone(-2, -22, 9, 7, "#c9906a"));
    o += Rc(14, 400, 52, 40, "#c9a57a", 2.4, 3) + L(`M14,414 H66 M14,428 H66`, "#a8854e", 1.4) + G(40, 400, P(`M0,0 C-10,-6 -10,-18 0,-26 C10,-18 10,-6 0,0Z`, "#d9b47e", 1.8) + L(`M0,-2 V-22 M0,-8 l-5,-4 M0,-14 l5,-4`, "#a8754e", 1.2), -20);
    // sagebrush, pebbles and fallen gold leaves
    o += sage(208, 470, 1) + sage(462, 356, .8, "#c9604a") + sage(250, 362, .8) + sage(150, 352, .7, "#c9604a") + cactus(36, 476, 64) + cactus(668, 360, 40);
    o += A.stone(196, 432, 9, 6, "#e0c49a", "#ecd8b6") + A.stone(442, 410, 8, 5, "#e0c49a", "#ecd8b6") + A.stone(300, 470, 6, 4, "#e0c49a", "#ecd8b6");
    o += G(40, 400, P(`M-26,0 Q-24,-8 -14,-10 Q-12,-24 0,-24 Q12,-24 14,-10 Q24,-8 26,0 Q0,6 -26,0Z`, "#c9a070", 2.2) + P(`M-14,-10 Q0,-6 14,-10 V-6 Q0,-2 -14,-6Z`, "#8a5e40", 0), 0, .9);
    o += leaves(30, 101, 96, 470, ["#f2c25a", "#e0874a", "#c9604a", "#eea062"]);
    return o;
  } };

  // ================================================================ 7. xmas-lion: the pizzeria kitchen on Christmas Eve
  S["xmas-lion"] = { svg: () => {
    let o = `<rect width="680" height="480" fill="#f1dcc4"/>`;
    // wood panelling below, a plate rail, the plank floor
    o += P(`M-5,300 H690 V400 H-5Z`, "#c98f62", 2.4) + Rc(-5, 292, 690, 10, "#b07a50", 2.2);
    for (let x = 30; x < 680; x += 90) o += Rc(x, 314, 64, 70, "none", 1.8, 4).replace('fill="none"', 'fill="#d49c70"');
    o += P(`M-5,400 H690 V480 H-5Z`, "#d9b07e", 2.4);
    [[20, 420, 200], [300, 420, 260], [120, 446, 240], [460, 446, 220], [40, 468, 180], [330, 468, 200]].forEach(([x, y, w]) => { o += L(`M${x},${y} h${w}`, "#c4975e", 2); });
    // the window on the left: a snowy night outside, and a candle on the sill
    o += Rc(28, 110, 150, 150, "#3f5a86", 2.8, 6);
    o += P(`M28,214 Q80,200 120,210 Q150,216 178,206 V260 H28Z`, SNOW, 2.2) + B.pine(70, 232, 50, "#4f7a5a", SNOW, 1.8) + B.pine(140, 226, 40, "#4f7a5a", SNOW, 1.8);
    o += B.stars([[52, 132, 2], [150, 128, 3.4], [100, 150, 1.6], [62, 176, 1.6], [160, 170, 2], [124, 120, 1.6]], "#f6e3a4") + B.flakes(7, 22, 112, 258, (x, y) => x < 32 || x > 174);
    o += L(`M103,110 V260 M28,185 H178`, O, 3.2) + L(`M103,110 V260 M28,185 H178`, "#e6cfa6", 1.6) + Rc(20, 258, 166, 12, "#b07a50", 2.4, 3);
    o += Rc(60, 232, 10, 26, "#fdf3e2", 1.8, 2) + P(`M65,232 q-5,-8 0,-15 q5,7 0,15Z`, "#f6c25a", 1.4) + Rc(140, 238, 10, 20, "#fdf3e2", 1.8, 2) + P(`M145,238 q-4,-7 0,-13 q4,6 0,13Z`, "#f6c25a", 1.4);
    o += B.bulbs([0, 104], [100, 130], [196, 102], 9, ["#e0604f", "#f2c25a", "#7fb06e", "#6fa8d8"]);
    // the hanging pots and pans behind (above the friend), and a flour sack
    o += L(`M226,118 H454`, O, 4) + L(`M226,118 H454`, "#9aa4ae", 2);
    [[256, 26, "#d68a5a"], [302, 20, "#c9805a"], [380, 22, "#d68a5a"], [426, 18, "#c9805a"]].forEach(([x, r, f]) => { o += L(`M${x},118 V${132}`, O, 1.8) + Ci(x, 134, 4, "none", 1.8) + Rc(x - 3, 138, 6, 14, "#7d5a4a", 1.8, 2) + Ci(x, 152 + r, r, f, 2.4) + Ci(x - r * .35, 152 + r * .65, r * .25, "#eaa880", 0); });
    o += G(340, 132, L(`M0,-14 V0`, O, 1.8) + P(A.leafyD(0, 16, 16, 18, 2), "#7aa866", 2) + Ci(-5, 10, 2.4, "#e0604f", 1) + Ci(4, 18, 2.4, "#e0604f", 1) + Ci(-2, 26, 2.4, "#f2c25a", 1));
    // the wreath above the oven, and the brick oven itself (right)
    o += P(`M500,404 V250 Q500,150 590,150 Q680,150 690,230 V404Z`, "#c9705a", 2.8);
    const r = rnd(3); for (let i = 0; i < 26; i++) { const x = 510 + r() * 170, y = 168 + r() * 226; if (y > 300 && x > 530 && x < 660) continue; o += Rc(x, y, 18, 8, "#b25e4a", 1.4, 2); }
    o += P(`M532,404 V320 Q532,276 590,276 Q648,276 648,320 V404Z`, "#e0a070", 2.6) + P(`M546,404 V326 Q546,292 590,292 Q634,292 634,326 V404Z`, "#5a3a2a", 2.4);
    o += Rc(552, 388, 76, 10, "#8a5e40", 1.8, 4) + P(`M560,390 Q562,364 574,352 Q574,370 584,362 Q590,342 600,334 Q604,356 612,360 Q622,350 624,340 Q630,366 620,390Z`, "#f0a248", 2) + P(`M574,390 Q576,374 586,368 Q590,378 598,372 Q604,362 608,358 Q614,376 606,390Z`, "#f8d877", 1.6);
    o += P(`M492,410 H690 V422 H492Z`, "#b07a50", 2.4) + B.wreath(592, 214, 26);
    o += B.bulbs([496, 270], [520, 160], [600, 146], 7, ["#e0604f", "#f2c25a", "#7fb06e", "#6fa8d8"]);
    // the pizza peel and a stack of logs by the oven
    o += El(590, 384, 30, 7, "#e8b868", 2) + El(590, 383, 24, 5, "#e0604f", 0) + Ci(580, 382, 2.4, "#fdf3e2", 0) + Ci(598, 384, 2.4, "#fdf3e2", 0) + Ci(590, 381, 2, "#7fb06e", 0);
    o += L(`M486,404 L500,262`, O, 6) + L(`M486,404 L500,262`, "#d9b47e", 3) + El(502, 246, 20, 24, "#e6c48c", 2.4, 6) + G(502, 246, El(0, 0, 15, 17, "#e8b868", 1.8) + El(0, 0, 11, 13, "#e0604f", 0) + Ci(-4, -4, 2.4, "#fdf3e2", 0) + Ci(4, 4, 2.4, "#fdf3e2", 0) + Ci(3, -6, 2, "#7fb06e", 0), 6);
    o += G(640, 474, [0, 1, 2, 3].map((i) => Rc(-30 + (i % 2) * 3, -14 - i * 14, 60, 14, "#e6cfa6", 2.2, 2) + Ci(-2 + (i % 2) * 3, -7 - i * 14, 3.6, "#e0604f", 1.2)).join(""));
    // the bread table: loaves and the star pizza (left front)
    o += P(`M-5,388 H214 L208,402 H-5Z`, "#b88a5e", 2.4) + Rc(14, 400, 12, 80, "#9a6a48", 2.2) + Rc(184, 400, 12, 80, "#9a6a48", 2.2) + P(`M-5,388 H214 V378 H-5Z`, "#d9aa78", 2.4);



    o += El(46, 368, 34, 14, "#e0a860", 2.4) + L(`M28,362 l8,-6 M42,364 l8,-6 M56,364 l8,-6`, "#c4864a", 2) + El(80, 376, 18, 9, "#d99a58", 2.2);
    // the star pizza and the panettone on the right
    let sp = ""; for (let i = 0; i < 10; i++) { const a = Math.PI / 5 * i - Math.PI / 2, rr = i % 2 ? 20 : 36; sp += (i ? "L" : "M") + n1(Math.cos(a) * rr) + "," + n1(Math.sin(a) * rr * .42); }
    o += G(146, 374, El(0, 2, 44, 12, "#c48e58", 2.2) + P(sp + "Z", "#e8b868", 2.4) + P(sp.replace(/(-?\d+\.?\d*),(-?\d+\.?\d*)/g, (m, a, b2) => `${n1(a * .78)},${n1(b2 * .78)}`) + "Z", "#e0604f", 1.6) + Ci(-8, -2, 3, "#fdf3e2", 1) + Ci(10, 2, 3, "#fdf3e2", 1) + Ci(2, -6, 2.6, "#7fb06e", 1) + Ci(-16, 2, 2.4, "#7fb06e", 1));
    o += G(548, 474, P(`M-40,0 H40 L34,-8 H-34Z`, "#e6cfa6", 2.2) + P(`M-28,-8 V-52 H28 V-8Z`, "#e0604f", 2.4) + L(`M-28,-30 H28`, "#c4463f", 2) +
      P(`M-30,-50 Q-36,-92 0,-96 Q36,-92 30,-50 Q0,-44 -30,-50Z`, "#e8b064", 2.4) + P(`M-30,-56 Q-30,-74 -14,-80 Q-20,-64 -18,-54Z`, "#f2c886", 0) + P(`M-30,-54 Q0,-44 30,-54`, "none", 2.2) +
      [[-14, -66], [6, -80], [16, -62], [-4, -58], [-18, -82]].map(([x, y]) => Ci(x, y, 2.4, "#8a4e32", 0)).join("") + P(`M-6,-94 Q0,-104 6,-94Z`, "#f6ead4", 1.6));
    return o;
  } };

  // ================================================================ 8. xmas-luigi: the Yarn Paws parlour, the tree and the fire
  const yarnBall = (x, y, r, f, dk) => Ci(x, y, r, f, 1.8) + L(`M${n1(x - r * .85)},${n1(y - r * .35)} Q${x},${n1(y - r * 1)} ${n1(x + r * .75)},${n1(y + r * .05)} M${n1(x - r * .9)},${n1(y + r * .1)} Q${n1(x - r * .1)},${n1(y - r * .45)} ${n1(x + r * .85)},${n1(y + r * .45)} M${n1(x - r * .6)},${n1(y + r * .55)} Q${x},${n1(y + r * .05)} ${n1(x + r * .45)},${n1(y + r * .8)} M${n1(x + r * .2)},${n1(y - r * .95)} Q${n1(x - r * .2)},${y} ${n1(x + r * .1)},${n1(y + r * .95)}`, dk, 1.3) + L(`M${n1(x + r * .7)},${n1(y + r * .6)} q${n1(r * .5)},${n1(r * .3)} ${n1(r * .3)},${n1(r * .9)}`, dk, 1.3);
  S["xmas-luigi"] = { svg: () => {
    let o = `<rect width="680" height="480" fill="#e9e2d2"/>`;
    // a plain papered wall with a picture rail, a lower panel, the floorboards
    o += Rc(-5, 150, 690, 8, "#b8a48a", 2) + P(`M-5,310 H690 V398 H-5Z`, "#8fa6b8", 2.4) + Rc(-5, 302, 690, 10, "#7d93a6", 2.2);
    o += P(`M-5,398 H690 V480 H-5Z`, "#c9a07a", 2.4);
    [[10, 420, 200], [320, 420, 240], [140, 446, 260], [470, 446, 200], [30, 468, 220], [380, 468, 240]].forEach(([x, y, w]) => { o += L(`M${x},${y} h${w}`, "#b28a64", 2); });
    // a round rug for the friend to stand on
    o += El(340, 448, 170, 30, "#c96a5a", 2.6) + El(340, 448, 150, 24, "none", 1.8).replace('fill="none"', 'fill="#d9806c"') + El(340, 448, 124, 18, "none", 1.4).replace('fill="none"', 'fill="#c96a5a"');
    // a framed picture of a snowy night behind (above the friend's head)
    o += Rc(286, 100, 108, 74, "#a8754e", 2.6, 4) + Rc(296, 110, 88, 54, "#4f6a96", 2, 2) + P(`M296,148 Q330,138 356,146 Q372,150 384,144 V164 H296Z`, SNOW, 1.8) + B.stars([[312, 122, 2], [362, 120, 3.2], [340, 132, 1.6]], "#f6e3a4") + L(`M340,100 L320,84 L340,74 L360,84Z`, O, 1.6);
    // the tree on the left, trimmed with yarn balls, a star on top, presents underneath
    o += Rc(90, 382, 30, 30, "#c9705a", 2.4, 3) + P(`M86,382 H124 V390 H86Z`, "#b25e4a", 2);
    o += B.pine(105, 390, 260, "#5f8a5a", null, 2.6, false) + P(`M105,124 l6,13 h14 l-11,9 l4,14 l-13,-8 l-13,8 l4,-14 l-11,-9 h14Z`, "#f6d36a", 2.2);
    o += B.bulbs([46, 230], [106, 250], [160, 218], 6, ["#f2c25a"], 2.2, "#c9a43a") + B.bulbs([30, 300], [104, 322], [182, 290], 7, ["#f2c25a"], 2.2, "#c9a43a");
    const yb = [[84, 196, "#e0604f", "#b84b45"], [128, 212, "#6fa8d8", "#4f86b8"], [72, 262, "#f2c25a", "#c99a3a"], [140, 270, "#f2a7a0", "#d98a84"], [104, 284, "#8fc47a", "#6e9a52"], [54, 338, "#6fa8d8", "#4f86b8"], [160, 340, "#e0604f", "#b84b45"], [106, 350, "#c9b3e6", "#a58bd0"]];
    yb.forEach(([x, y, f, dk]) => { o += yarnBall(x, y, 11, f, dk); });
    o += B.gift(24, 392, 46, 36, "#e0604f", "#f6d36a") + B.gift(140, 400, 40, 28, "#6fa8d8", "#fdf3e2") + B.gift(76, 412, 34, 24, "#8fc47a", "#e0604f");
    // the fireplace on the right: a stone surround, a flat fire, the music box and the stockings on the mantel
    o += P(`M486,410 V236 H682 V410Z`, "#d9ccb8", 2.6);
    const r = rnd(11); for (let i = 0; i < 18; i++) { const x = 492 + r() * 180, y = 244 + r() * 160; if (x > 528 && x < 642 && y > 286) continue; o += El(x, y, 12, 6, r() > .5 ? "#cbbda6" : "#e3d8c6", 1.4); }
    o += P(`M528,410 V318 Q528,286 584,286 Q640,286 640,318 V410Z`, "#5a3a2a", 2.6);
    o += Rc(540, 392, 88, 10, "#8a5e40", 1.8, 4) + P(`M552,394 Q554,366 566,354 Q566,372 576,364 Q582,344 592,336 Q596,358 604,362 Q614,350 616,340 Q622,368 612,394Z`, "#f0a248", 2) + P(`M566,394 Q568,378 578,372 Q582,382 590,376 Q596,366 600,362 Q606,380 598,394Z`, "#f8d877", 1.6);
    o += P(`M474,236 H694 V222 H474Z`, "#a8754e", 2.6) + P(`M478,222 H690 V214 H478Z`, "#8a5e40", 2.2);
    o += G(530, 214, Rc(-24, -24, 48, 24, "#8a5e40", 2.2, 3) + P(`M-24,-24 L-20,-46 H20 L24,-24Z`, "#a8754e", 2.2) + Rc(-16, -18, 32, 10, "#e2b44c", 1.6, 2) + L(`M-12,-18 V-8 M-6,-18 V-8 M0,-18 V-8 M6,-18 V-8 M12,-18 V-8`, O, 1.1) + Ci(20, -12, 3, "#e2b44c", 1.4));
    o += Rc(600, 168, 10, 46, "#fdf3e2", 1.8, 2) + P(`M605,168 q-5,-8 0,-15 q5,7 0,15Z`, "#f6c25a", 1.4) + Rc(630, 176, 10, 38, "#fdf3e2", 1.8, 2) + P(`M635,176 q-5,-8 0,-15 q5,7 0,15Z`, "#f6c25a", 1.4);
    o += L(`M478,232 Q520,252 560,236 Q600,252 640,236 Q670,250 690,236`, O, 7) + L(`M478,232 Q520,252 560,236 Q600,252 640,236 Q670,250 690,236`, "#6f9a5e", 4.6);
    const stocking = (x, f, cuff) => G(x, 236, P(`M-10,0 V34 Q-10,46 2,46 H16 Q24,46 24,38 Q24,32 14,32 H8 V0Z`, f, 2.2) + Rc(-13, 0, 24, 10, cuff, 2, 3));
    o += stocking(512, "#e0604f", SNOW) + stocking(560, "#6fa8d8", SNOW) + stocking(608, "#8fc47a", SNOW) + stocking(652, "#f2c25a", SNOW);
    // a basket of yarn and an armchair corner (front)
    o += G(196, 472, P(`M-30,0 L-34,-30 H34 L30,0Z`, "#c48e58", 2.4) + L(`M-32,-20 H32 M-31,-10 H31`, "#a8743f", 1.4) + yarnBall(-14, -36, 11, "#e0604f", "#b84b45") + yarnBall(10, -38, 12, "#6fa8d8", "#4f86b8") + yarnBall(-2, -50, 9, "#f2c25a", "#c99a3a") + L(`M18,-30 Q40,-10 52,4`, "#4f86b8", 1.6));
    o += G(520, 470, Rc(-4, -44, 8, 44, "#8a5e40", 2) + P(`M-22,0 H22 L14,-6 H-14Z`, "#8a5e40", 2) + El(0, -46, 30, 7, "#a8754e", 2.4) + cup(-10, -50, .9) + El(14, -52, 12, 3.4, "#f6ead4", 1.6) + cookie(10, -56, 5) + cookie(18, -55, 4.4, "#c98a4e"));
    return o;
  } };

  // ================================================================ 9. winter-lenteja: the sledging hill behind the tea shop
  S["winter-lenteja"] = { svg: () => {
    let o = `<rect width="680" height="480" fill="#bed2e4"/>`;
    o += A.cloud(96, 62, .7, "#eef2f4", "#dde4ea", "#f6f8f8") + A.cloud(600, 66, .75, "#eef2f4", "#dde4ea", "#f6f8f8") + A.cloud(250, 150, .4, "#eef2f4", "#dde4ea", "#f6f8f8");
    // far snowy hills and blue pines
    o += P(`M-5,248 Q120,220 240,236 Q360,250 470,226 Q580,206 690,222 V480 H-5Z`, "#e6edf2", 2.2);
    for (let i = 0; i < 16; i++) { const x = 8 + i * 44 + (i % 3) * 6; o += B.pine(x, 250 - (i % 2) * 6 - Math.sin(i * .7) * 6, 34 + (i % 3) * 8, "#8fa6b8", "#eef2f4", 1.6, false); }
    // the tea shop far on the left, smoke from its chimney
    o += Rc(40, 230, 90, 52, "#f2dfc0", 2.4) + P(`M40,240 H130 V246 H40Z`, "#e57b6c", 1.8) + G(85, 222, Rc(-14, -8, 28, 14, "#f6ead4", 1.6, 3) + teapot(0, 4, .32, "#e8857a", "#d26f66")) + P(`M30,234 L85,198 L140,234Z`, "#8fa6b8", 2.4) + B.snowEdge(30, 234, 85, 200, 7, 3) + B.snowEdge(85, 200, 140, 234, 7, 3);
    o += Rc(52, 244, 22, 18, "#fbe2a6", 2) + Rc(92, 248, 20, 34, "#c96a5a", 2) + Rc(110, 194, 12, 20, "#a07058", 2) + L(`M116,190 q-6,-10 2,-18 q8,-8 0,-16`, "#eef2f4", 3.4);
    // the big hill on the right, with sledge tracks, and the red sledge at the top
    o += P(`M360,300 Q460,200 560,176 Q630,164 690,170 V480 H360Z`, "#e6edf3", 2.6) + F(`M560,176 Q630,164 690,170 V260 Q640,230 600,200Z`, "#d4e0ea") + F(`M420,270 Q500,206 580,186 Q630,176 690,180 V196 Q630,192 580,204 Q508,224 440,286Z`, "#e4ebf0");
    o += L(`M640,180 Q560,240 500,330 M652,184 Q572,246 514,334`, "#c9d6e0", 2.2);
    o += G(566, 230, El(0, 6, 44, 5, "#c9d6e0", 0) + L(`M-46,0 H34 Q50,0 50,-14`, O, 3.4) + Rc(-40, -20, 72, 16, "#d9534b", 2.4, 4) + L(`M-30,-4 V0 M22,-4 V0`, O, 2.4) + F(`M-34,-18 H24 V-15 H-34Z`, "#ea7a70") + L(`M-40,-14 Q-62,-6 -70,8 Q-80,24 -96,30`, "#8a5e40", 1.8), -24);
    o += B.pine(470, 256, 70, "#4f7a55", SNOW, 2.2) + B.pine(530, 228, 56, "#5f8a5a", SNOW, 2);
    // the near snowfield, a little bridge over the frozen stream
    o += P(`M-5,312 Q150,296 300,306 Q380,312 420,320 Q550,330 690,318 V480 H-5Z`, "#eef2f4", 2.5);
    o += P(`M-5,360 Q60,350 120,356 Q170,362 214,354 L214,372 Q170,380 120,374 Q60,368 -5,378Z`, "#b9d2e2", 2.2) + L(`M20,364 h30 M90,366 h26 M150,368 h30`, "#dceaf2", 2);
    o += G(110, 360, P(`M-50,4 Q0,-22 50,4 V12 Q0,-12 -50,12Z`, "#a8754e", 2.4) + L(`M-46,-2 V-20 M46,-2 V-20 M-24,-12 V-28 M24,-12 V-28 M0,-16 V-32`, O, 2.2) + L(`M-46,-20 Q0,-42 46,-20`, O, 2.6) + B.snowEdge(-50, 2, 50, 2, 3, 5));
    // the snowmen (left) in plain scarves
    const snowman = (x, y, s, sc) => G(x, y, Ci(0, -22, 26, SNOW, 2.6) + Ci(0, -62, 19, SNOW, 2.6) + Ci(0, -92, 14, SNOW, 2.4) + Ci(-5, -94, 1.8, O, 0) + Ci(5, -94, 1.8, O, 0) + P(`M0,-90 L10,-88 L0,-86Z`, "#f0a248", 1.2) +
      P(`M-14,-80 Q0,-74 14,-80 L14,-74 Q0,-68 -14,-74Z`, sc, 2) + P(`M6,-76 L12,-58 L4,-58Z`, sc, 1.8) + Ci(0, -60, 2, O, 0) + Ci(0, -50, 2, O, 0) + L(`M-18,-64 L-36,-80 M18,-64 L36,-78`, "#8a5e40", 2.2) + Rc(-12, -112, 24, 8, "#5a6a8a", 2, 2) + Rc(-8, -126, 16, 16, "#5a6a8a", 2, 2), 0, s);
    o += snowman(70, 452, 1, "#6fa8d8") + snowman(150, 444, .66, "#f2a7a0");
    // the fence with mittens hung up to dry (right front), and a lamp
    o += A.fence(452, 690, 450, 40, "#d6c0a0", "#c2a882", 24);
    o += B.snowEdge(452, 420, 690, 420, 3, 8);
    [[492, "#e0604f"], [540, "#6fa8d8"], [596, "#f2c25a"], [648, "#8fc47a"]].forEach(([x, f], i) => { o += G(x, 424, L(`M-4,-4 V2`, O, 1.4) + P(`M-9,2 Q-10,22 0,26 Q10,24 9,10 L9,2Z`, f, 1.8) + P(`M-9,10 Q-16,10 -15,4 Q-14,0 -9,3Z`, f, 1.6) + Rc(-10, 0, 20, 6, SNOW, 1.4, 2), i % 2 ? 8 : -6); });
    o += B.lamp(196, 456, 132, "#f6d77a", "#4f6688") + B.pine(420, 316, 64, "#5f8a5a", SNOW, 2) + B.pine(640, 340, 90, "#4f7a55", SNOW, 2.2);
    o += G(600, 380, Rc(-40, -24, 80, 8, "#a8754e", 2.2, 2) + Rc(-40, -40, 80, 8, "#a8754e", 2.2, 2) + Rc(-36, -16, 6, 16, "#8a5e40", 2) + Rc(30, -16, 6, 16, "#8a5e40", 2) + B.snowEdge(-40, -40, 40, -40, 4, 4) + B.snowEdge(-40, -24, 40, -24, 4, 4) + G(-20, -24, P(`M-6,0 V-8 H6 V0Z`, "#f2a7a0", 1.6) + Rc(-7, -10, 14, 4, SNOW, 1.2, 2)));
    // footprints and drifts
    for (let i = 0; i < 6; i++) o += El(268 + (i % 2) * 14, 476 - i * 10, 4, 2.4, "#d6e0e8", 0);
    o += [[300, 470, 60, 6], [620, 474, 50, 5], [400, 340, 40, 5]].map((e) => El(e[0], e[1], e[2], e[3], "#e4ebf0", 0)).join("");
    o += B.flakes(77, 60, 0, 480, (x, y) => x > 230 && x < 450 && y > 190);
    return o;
  } };

  // ================================================================ 10. winter-skunky: the bakery snowed in, the Cookie Tin parked outside
  const cookie = (x, y, r, f = "#e0a860", dot = "#7a4e32") => Ci(x, y, r, f, 1.6) + Ci(x - r * .3, y - r * .2, r * .14, dot, 0) + Ci(x + r * .3, y + r * .1, r * .14, dot, 0) + Ci(x, y + r * .4, r * .12, dot, 0);
  S["winter-skunky"] = { svg: () => {
    let o = `<rect width="680" height="480" fill="#d0dfea"/>`;
    o += A.cloud(92, 62, .72, "#eef2f4", "#dde4ea", "#f6f8f8") + A.cloud(598, 58, .7, "#eef2f4", "#dde4ea", "#f6f8f8") + A.cloud(260, 150, .38, "#eef2f4", "#dde4ea", "#f6f8f8");
    o += P(`M-5,250 Q120,226 240,238 Q360,250 470,232 Q580,216 690,228 V480 H-5Z`, "#e6edf2", 2.2);
    for (let i = 0; i < 9; i++) { const x = 10 + i * 46; o += B.pine(x, 256 - (i % 2) * 6, 36 + (i % 3) * 8, "#8fa6b8", "#eef2f4", 1.6, false); }
    // the bakery (right): warm walls, a snowy roof, the chimney smoking, a bay window of biscuits, icicles
    const bx = 418;
    o += P(`M${bx},420 V220 H690 V420Z`, "#f0d7b0", 2.6) + P(`M${bx},360 H690 V420 H${bx}Z`, "#c98f62", 0) + P(`M${bx},220 V420 M${bx},360 H690`, "none", 2.4);
    o += P(`M${bx - 20},226 L${bx + 60},150 H690 V226Z`, "#8a5a4a", 2.6) + B.snowEdge(bx - 20, 226, bx + 60, 152, 12, 3) + B.snowEdge(bx + 60, 152, 690, 152, 12, 6);
    o += Rc(624, 100, 30, 60, "#a07058", 2.4) + Rc(620, 94, 38, 9, SNOW, 2, 3);
    o += L(`M639,92 q-8,-12 2,-22 q10,-10 0,-22 q-8,-10 4,-20`, O, 6.4) + L(`M639,92 q-8,-12 2,-22 q10,-10 0,-22 q-8,-10 4,-20`, "#eef2f4", 3.6);
    o += P(`M${bx},226 H690`, "none", 0);
    for (let i = 0; i < 9; i++) { const x = bx - 14 + i * 9.5 + (i > 4 ? 0 : 0); const y = 226 - i * 8.2; o += i % 2 ? "" : P(`M${x - 2},${y + 10} L${x + 2},${y + 22} L${x + 5},${y + 10}Z`, "#e4f0f6", 1.4); }
    for (let x = bx + 80; x < 680; x += 26) o += P(`M${x - 3},${164} L${x + 1},${178 + (x % 3) * 4} L${x + 4},${164}Z`, "#e4f0f6", 1.4);
    o += P(`M${bx + 20},346 V262 Q${bx + 20},244 ${bx + 40},244 H${bx + 136} Q${bx + 156},244 ${bx + 156},262 V346Z`, "#fbe2a6", 2.6);
    o += L(`M${bx + 20},290 H${bx + 156} M${bx + 20},318 H${bx + 156}`, "#c9a07a", 3) + L(`M${bx + 66},244 V346 M${bx + 110},244 V346`, O, 2);
    [[bx + 34, 284], [bx + 50, 284], [bx + 82, 284], [bx + 96, 284], [bx + 126, 284], [bx + 142, 284], [bx + 40, 312], [bx + 56, 312], [bx + 88, 312], [bx + 124, 312], [bx + 140, 312]].forEach(([x, y], i) => { o += cookie(x, y - 6, 7, i % 3 ? "#e0a860" : "#c98a4e"); });
    o += Rc(bx + 14, 344, 148, 12, "#a8754e", 2.4, 3) + B.snowEdge(bx + 14, 344, bx + 162, 344, 4, 6);
    o += Rc(bx + 188, 262, 64, 158, "#6f9a8a", 2.6, 4) + Rc(bx + 200, 276, 40, 40, "#fbe2a6", 2.2, 20) + B.wreath(bx + 220, 340, 13) + Ci(bx + 240, 352, 3.4, "#e2b44c", 1.6);
    o += G(bx + 220, 232, Ci(0, 0, 22, "#f6ead4", 2.4) + cookie(0, 0, 13, "#e0a860"));
    // cookie tins stacked by the door
    const tin = (x, y, w, h, f, lid) => Rc(x - w / 2, y - h, w, h, f, 2.2, 4) + Rc(x - w / 2 - 3, y - h - 6, w + 6, 8, lid, 2, 3) + Ci(x, y - h / 2, h * .22, "#f6ead4", 1.4);
    o += tin(652, 452, 40, 26, "#6fa8d8", "#4f86b8") + tin(652, 420, 32, 22, "#e0604f", "#c4463f") + tin(612, 456, 30, 20, "#8fc47a", "#6e9a52") + P(`M630,388 Q652,378 674,388`, "none", 0) + B.snowEdge(636, 392, 668, 392, 3, 3);
    // the street of snow
    o += P(`M-5,380 Q160,370 340,376 Q520,382 690,372 V480 H-5Z`, "#eef2f4", 2.5);
    o += L(`M-5,412 Q140,404 300,408`, "#d6e0e8", 6) + L(`M-5,440 Q140,432 300,436`, "#d6e0e8", 6);
    // the Cookie Tin, parked on the left with a hat of snow
    o += G(96, 444, El(4, 4, 92, 8, O, 0).replace("/>", ' opacity=".14"/>') + Ci(-46, 0, 17, "#5a4a46", 2.6) + Ci(-46, 0, 6, "#d4a843", 1.6) + Ci(54, 0, 17, "#5a4a46", 2.6) + Ci(54, 0, 6, "#d4a843", 1.6) +
      P(`M-84,-8 Q-84,-30 -60,-32 H66 Q88,-30 88,-8 Q88,4 74,4 H-70 Q-84,4 -84,-8Z`, "#c4463f", 2.6) + Ci(4, -58, 50, "#d9534b", 2.8) + Ci(4, -58, 50, "none", 2.8) + Ci(4, -58, 42, "none", 2.2).replace('fill="none"', 'fill="none" stroke-dasharray="2 7"') + Ci(4, -58, 26, "#f6ead4", 2.2) + cookie(4, -58, 18, "#e0a860") +
      P(`M-30,-102 Q4,-118 38,-102 L32,-94 Q4,-106 -24,-94Z`, "#cfe4f0", 2.2) + P(`M-40,-96 Q4,-128 48,-96 Q50,-90 44,-90 Q4,-114 -36,-90 Q-42,-90 -40,-96Z`, SNOW, 2.2) + Ci(78, -14, 5, "#f8d877", 1.6) + P(`M-84,-30 Q-74,-40 -58,-34 L-60,-30Z`, SNOW, 1.6), 0, .95);
    o += G(470, 444, L(`M0,0 L6,-46`, O, 5) + L(`M0,0 L6,-46`, "#a8754e", 2.4) + P(`M-10,-2 L10,0 L8,14 Q0,18 -8,12Z`, "#9aa4ae", 2), 8) + El(486, 448, 24, 8, SNOW, 2) + El(478, 442, 14, 6, SNOW, 0) + El(196, 448, 26, 8, SNOW, 2);
    for (let i = 0; i < 7; i++) o += El(470 + i * 20, 466 - i * 11 + (i % 2) * 4, 4, 2.4, "#d6e0e8", 0);
    // a sack of flour, a lamp, a snowy pine at the left edge
    o += B.pine(20, 380, 120, "#4f7a55", SNOW, 2.4);
    o += B.flakes(91, 64, 0, 480, (x, y) => x > 230 && x < 450 && y > 190);
    return o;
  } };
})();
