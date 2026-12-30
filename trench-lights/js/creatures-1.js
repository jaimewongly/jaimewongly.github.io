/* Trench Lights deep-sea friends, group 1: sharks and big fish. The drawings only: each one's name, fact, tier, zone and size are
 * in creatures.js (LIST). Read docs/playbooks/sea-creatures.md first. Each drawing: its own natural box [w, h], nose
 * to the left, the kit's helpers (window.MUSEUM_DEEP.kit). A creature not drawn yet is simply not shown anywhere. */
(function () {
  "use strict";
  const DEEP = window.MUSEUM_DEEP; if (!DEEP) return;
  const { INK, CREAM, n, P, D, Ln, C, Co, eye, cheek, smile, clip, scales, body, fan, pec, gill, glow, limb, dots, teeth, smooth } = DEEP.kit;

  // ---- this group's own helpers ----
  // a long body along a gently waving spine (the head stays level): returns its outline and at(u), a point u along it
  function ribbon(o) {
    const still = o.still == null ? .14 : o.still, keep = o.keep == null ? .35 : o.keep, end = o.end == null ? .12 : o.end;
    const mid = (x) => { const u = (x - o.x0) / o.L, r = Math.min(1, Math.max(0, (u - still) / .3)), s = r * r * (3 - 2 * r); return o.y0 + (o.amp || 0) * Math.sin((u - still) * Math.PI * (o.waves || 1.5)) * s; };
    const half = (x) => { const d = Math.max(0, x - o.x0), f = Math.min(1, .5 + .5 * Math.sqrt(d / (o.head || 12))), t = Math.max(0, (d - o.L * keep) / (o.L * (1 - keep))); return o.H * f * (1 - (1 - end) * Math.pow(t, o.pow || 1.2)) * (1 + (o.bulge || 0) * Math.exp(-Math.pow((d - (o.bc || 18)) / (o.bw || 16), 2))); };
    const at = (u) => { const x = o.x0 + u * o.L, s = mid(x + .5) - mid(x - .5), nm = Math.hypot(1, s), h = half(x), y = mid(x);
      return { x, y, h, top: [x + h * s / nm, y - h / nm], bot: [x - h * s / nm, y + h / nm], ang: n(Math.atan(s) * 180 / Math.PI) }; };
    const top = [], bot = [], N = o.N || 36;
    for (let i = 0; i <= N; i++) { const a = at(i / N); top.push(a.top); bot.push(a.bot); }
    const x1 = o.x0 + o.L, tip = [x1 + (o.tip || 3), mid(x1)], nose = [o.x0 - (o.nose || 5), mid(o.x0) + (o.noseDy || 0)];
    const d = smooth([nose].concat(top.slice(1), [tip], bot.slice(1).reverse()), true);
    return { d, at, mid, half, top, bot, tip };
  }
  // a fin placed on a ribbon: drawn in its own frame (x along the body, y away from it), at a point on the back or belly
  const onR = (a, side, inner) => { const [x, y] = side < 0 ? a.top : a.bot; return `<g transform="translate(${n(x)} ${n(y)}) rotate(${a.ang})">${inner}</g>`; };
  // a smooth shark fin (sharks have no rays): an outlined shape and one soft line along it
  const sfin = (d, fill, line, rib, w = 2.6) => `${P(d, fill, w)}${line ? Ln(line, rib, 1.5) : ""}`;
  // the cast eye with a thin rim of the animal's own eyeshine (green, gold) round it
  const rimEye = (x, y, k, col) => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(2.5 * k + 1.3)}" ry="${n(3.7 * k + 1.3)}" fill="${col}"/>${eye(x, y, k)}`;
  // shark gill slits: short soft arcs
  const slits = (xs, y0, y1, col, w = 1.8) => Ln(xs.map((x) => `M${n(x)},${n(y0)} C${n(x + 2.2)},${n(y0 + (y1 - y0) * .35)} ${n(x + 2.2)},${n(y0 + (y1 - y0) * .7)} ${n(x - .6)},${n(y1)}`).join(" "), col, w);
  // a long low fin of rays along a ribbon's back (side -1) or belly (side 1), from u0 to u1, h tall (h may taper)
  function ridge(R, side, u0, u1, h0, h1, fill, rib, k = 24, every = 2) {
    const base = [], out = [];
    for (let i = 0; i <= k; i++) { const u = u0 + (u1 - u0) * i / k, a = R.at(u), [x, y] = side < 0 ? a.top : a.bot, hh = h0 + (h1 - h0) * i / k, s = (R.mid(a.x + .5) - R.mid(a.x - .5)), nm = Math.hypot(1, s);
      base.push([x, y + side * -.6]); out.push([x - side * hh * s / nm, y + side * hh / nm]); }
    const d = smooth(base.concat(out.slice().reverse()), false) + "Z";
    let rays = ""; base.forEach(([x, y], i) => { if (i % every || !i || i === k) return; const [ox, oy] = out[i]; rays += `M${n(x)},${n(y)} L${n(x + (ox - x) * .82)},${n(y + (oy - y) * .82)} `; });
    return `${P(d, fill, 2.4)}${Ln(rays, rib, 1.3)}`;
  }

  // a band that follows a ribbon, between fractions f0 and f1 of its depth (0 the back, 1 the belly), to clip inside it
  const bandR = (R, f0, f1, u0 = -.05, u1 = 1.05, k = 30) => { const p = (u, f) => { const a = R.at(Math.max(0, Math.min(1, u))), x = a.top[0] + (a.bot[0] - a.top[0]) * f + (u < 0 ? u * R.at(0).h * 20 : u > 1 ? (u - 1) * 60 : 0); return [x, a.top[1] + (a.bot[1] - a.top[1]) * f]; };
    const A = [], B = []; for (let i = 0; i <= k; i++) { const u = u0 + (u1 - u0) * i / k; A.push(p(u, f0)); B.push(p(u, f1)); } return smooth(A.concat(B.reverse()), true); };

  // ---- the frilled shark: a long eel-like shark, six frilly gill collars, its mouth right at the tip, fins far back ----
  function frilledshark(mini) {
    const BD = "#a08883", DK = "#86706d", LT = "#ddcbbf", FR = "#f2a3a0", RIB = "#6e5752";
    const x0 = 16, y0 = mini ? 44 : 40, R = ribbon(mini ? { x0, y0, L: 98, H: 15, amp: 11, waves: 1.25, still: .3, keep: .34, end: .22, head: 4, tip: 3, nose: 2, noseDy: 1, bulge: .22, bc: 16, bw: 18 }
      : { x0, y0, L: 236, H: 15, amp: 5, waves: 1.7, still: .2, keep: .4, end: .18, head: 4, tip: 3, nose: 2, noseDy: 1, bulge: .22, bc: 16, bw: 18 });
    const a0 = R.at(.72), a1 = R.at(.8), a2 = R.at(.9), a3 = R.at(1);
    // its tail fin: long and low, the back line running straight on, a broad lobe underneath
    const tail = smooth([a1.top, [a2.top[0], a2.top[1] - 2.2], [a3.x + (mini ? 16 : 24), a3.y - 1], [a3.x + 4, a3.y + (mini ? 9 : 11)], [a2.bot[0] - 4, a2.bot[1] + (mini ? 11 : 13)], [a0.bot[0], a0.bot[1] - 1]], false) + "Z";
    const k = mini ? .9 : 1.1;
    // six frilly gill collars: a slit, then a pink ruffled edge; the first wraps right round under the throat
    let frills = "";
    for (let i = 0; i < 6; i++) { const x = x0 + 22 + i * 5.4, yt = y0 - 14 + i * .5, yb = y0 + (i ? 14 : 18.5), w = 2.2, bow = (y) => 1.8 * Math.sin((y - yt) / (yb - yt) * Math.PI);
      let d = `M${n(x)},${n(yt)} C${n(x + 1.8)},${n(yt + 7)} ${n(x + 1.8)},${n(yb - 7)} ${n(x)},${n(yb)} L${n(x + w)},${n(yb)}`;
      const m = Math.max(3, Math.round((yb - yt) / 4.6)), st = (yb - yt) / m; for (let j = 0; j < m; j++) { const ya = yb - j * st, yc = ya - st; d += ` Q${n(x + w + 2.6 + bow(ya - st / 2))},${n(ya - st / 2)} ${n(x + w + bow(yc))},${n(yc)}`; }
      frills += `<path d="${d}Z" fill="${FR}" stroke="${RIB}" stroke-width="1.3" stroke-linejoin="round"/>`; }
    return `${sfin(tail, BD, `M${n(a1.x + 8)},${n(a1.y + 1)} L${n(a3.x + (mini ? 10 : 16))},${n(a3.y)} M${n(a2.x)},${n(a2.y + 2)} L${n(a3.x)},${n(a3.y + 7)}`, RIB)}
      ${onR(R.at(.6), 1, sfin(`M0,-1 C3,${7 * k} ${10 * k},${11 * k} ${18 * k},${10 * k} C${15 * k},${6 * k} ${15 * k},${3 * k} ${17 * k},-1Z`, BD))}
      ${onR(R.at(.7), -1, sfin(`M0,1 C${4 * k},-${8 * k} ${12 * k},-${12 * k} ${20 * k},-${11 * k} C${18 * k},-${6 * k} ${20 * k},-${2 * k} ${24 * k},1Z`, BD, `M${5 * k},-1 L${15 * k},-${8 * k}`, RIB))}
      ${onR(R.at(.72), 1, sfin(`M0,-1 C${4 * k},${7 * k} ${12 * k},${10 * k} ${20 * k},${8 * k} C${17 * k},${5 * k} ${17 * k},${2 * k} ${19 * k},-1Z`, BD))}
      ${body(R.d, BD, `${D(bandR(R, -.6, .36), DK)}${D(bandR(R, .7, 1.6), LT)}${frills}`)}
      ${sfin(`M${x0 + 54},${y0 + 10} C${x0 + 56},${y0 + 20} ${x0 + 62},${y0 + 25} ${x0 + 71},${y0 + 25} C${x0 + 68},${y0 + 19} ${x0 + 67},${y0 + 13} ${x0 + 68},${y0 + 8}Z`, BD, `M${x0 + 58},${y0 + 12} L${x0 + 66},${y0 + 21}`, RIB, 2.4)}
      ${teeth([x0 - 1, y0 + 5.6], [x0 + 11, y0 + 7.6], 3, 2, 1)}${Ln(`M${x0 - 4},${y0 + 4} C${x0 + 2},${y0 + 7.5} ${x0 + 10},${y0 + 8} ${x0 + 16},${y0 + 6}`, INK, 2.2)}
      ${eye(x0 + 7, y0 - 4.5, mini ? 1.4 : 1.25)}${cheek(x0 + 15.5, y0 + 1.5, 3.4)}`;
  }

  // ---- the goblin shark: soft pink, a long flat blade of a nose over a tucked-in jaw, little rounded fins, a long tail ----
  function goblinshark() {
    const PK = "#eaa3a3", DK = "#d27f88", LT = "#f8d3cb", FIN = "#e29698", RIB = "#c27378";
    const B = "M3,37 C9,33 26,32 40,32 C52,26 66,23 86,24 C112,25 134,33 152,40 L152,50 C134,58 112,66 86,66 C68,66 56,62 48,56 C42,51 32,46 18,43.5 C10,42.5 3,41 3,37Z";
    let pores = ""; [[10, 36], [16, 35.5], [22, 35.5], [14, 39], [20, 39], [27, 37.5], [33, 36]].forEach(([x, y]) => { pores += C(x, y, .9, "#c9787e"); });
    return `${sfin("M148,40 C162,35 180,32 196,33 C192,38 182,43 170,47 C162,50 154,51 147,49Z", FIN, "M152,44 L190,35", RIB)}
      ${sfin("M86,26 C90,17 98,14 106,16 C104,21 106,26 110,28Z", FIN, "M92,24 L102,18", RIB, 2.4)}${sfin("M118,31 C122,24 129,21 135,22 C133,27 134,31 137,34Z", FIN, "", RIB, 2.4)}
      ${sfin("M100,63 C104,72 112,76 121,74 C117,69 117,65 119,61Z", FIN, "M106,66 L115,72", RIB, 2.4)}${sfin("M128,58 C132,65 139,68 146,66 C142,62 143,58 145,55Z", FIN, "", RIB, 2.4)}
      ${body(B, PK, `${D("M0,0 H200 V33 C150,30 100,26 40,30 L0,34Z", DK)}${D("M0,48 C30,52 60,64 100,62 C130,60 150,52 200,46 V90 H0Z", LT)}${pores}`)}
      ${slits([56, 60.5, 65, 69.5, 74], 37, 56, "#c27378")}
      ${P("M30,46.5 C38,48.5 46,52 52,56.5 C46,58.5 38,56.5 32,52 C30,50 29.5,48 30,46.5Z", "#f2b8b4", 2.2)}
      ${teeth([33, 48], [49, 54.5], 4, 2.6, 1)}
      ${sfin("M62,58 C64,68 71,74 80,75 C78,69 77,63 76,58Z", FIN, "M66,61 L75,71", RIB, 2.4)}
      ${eye(42, 37.5, 1.05)}${cheek(47, 46, 3.2)}`;
  }

  // ---- the megamouth: a big soft head, a huge friendly mouth with a pale lip, long fins and a big tail ----
  function megamouth() {
    const BD = "#9a8f9e", DK = "#7f7488", LT = "#ebe2d6", FIN = "#8f8496", RIB = "#6e6378";
    const B = "M8,48 C6,30 22,19 46,19 C80,19 120,31 150,43 L150,53 C120,63 82,73 50,73 C24,73 8,64 8,48Z";
    const M = "M9,49 C20,53 38,54 56,50 C52,60 38,67 22,65 C13,63 8,56 9,49Z";
    return `${sfin("M146,44 C158,34 172,20 186,9 C188,24 182,38 170,48 C176,54 179,60 181,67 C168,65 156,59 146,53Z", FIN, "M152,46 C164,36 174,26 182,16 M154,51 C164,55 172,59 178,63", RIB)}
      ${sfin("M80,25 C86,12 96,6 105,8 C102,16 104,24 110,30Z", FIN, "M88,23 C92,16 97,12 101,11", RIB)}${sfin("M126,37 C128,31 132,29 137,30 C135,33 136,37 139,40Z", FIN, "", RIB, 2.4)}
      ${sfin("M112,64 C116,72 122,75 129,73 C125,69 125,65 127,61Z", FIN, "", RIB, 2.4)}${sfin("M133,58 C136,63 141,65 146,63 C143,60 143,57 145,55Z", FIN, "", RIB, 2.2)}
      ${body(B, BD, `${D("M0,0 H160 V30 C120,26 80,22 0,32Z", DK)}${D("M0,58 C40,66 100,66 160,50 V90 H0Z", LT)}${C(62, 30, 1.6, "#b0a6b4")}${C(74, 28, 1.3, "#b0a6b4")}${C(88, 32, 1.5, "#b0a6b4")}${C(100, 30, 1.2, "#b0a6b4")}`)}
      ${slits([66, 70.5, 75, 79.5, 84], 36, 60, RIB)}
      ${P(M, "#b85f74", 2.6)}${clip(M, D("M6,58 C20,60 40,60 60,54 V70 H6Z", "#e98a9a"))}
      <path d="${M}" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      ${Ln("M10,47 C22,51.5 40,52 57,48", "#eef2f4", 2.6)}
      ${sfin("M64,61 C66,75 74,85 87,90 C89,80 83,68 77,61Z", FIN, "M69,64 C72,72 77,79 83,84", RIB)}
      ${eye(38, 39, 1.1)}${cheek(56, 44.5, 3.6)}`;
  }

  // ---- the velvet belly lanternshark: a little brown shark with a dark belly lit by rows of lights, spined fins, big green eyes ----
  function lanternshark() {
    const BR = "#9c7e64", DK = "#7f6552", BL = "#4a3c58", FIN = "#977c66", RIB = "#735a48", LG = "#a6ecff";
    const B = "M5,32 C5,22 14,17 27,17 C52,17 80,22 100,27 L100,35 C80,40 52,46 27,46 C14,46 5,42 5,32Z";
    const lights = [[29, 42.6], [37, 42.9], [45, 42.9], [53, 42.4], [61, 41.5], [69, 40.4], [77, 39.2], [85, 37.9], [93, 36.6], [60, 37.6], [68, 36.6], [76, 35.6], [84, 34.6], [104, 37.6], [111, 39.6]];
    return `${sfin("M98,27 C106,22 116,15 127,10 C127,19 123,26 118,30 C121,34 123,38 121,43 C112,41 104,37 98,35Z", FIN, "M103,30 L121,17", RIB)}${clip("M98,27 C106,22 116,15 127,10 C127,19 123,26 118,30 C121,34 123,38 121,43 C112,41 104,37 98,35Z", D("M96,35 C106,36 114,38 124,40 V48 H96Z", BL))}
      ${sfin("M41,18.5 C43,12 47,10 51,10 C50,14 51,17 54,19Z", FIN, "", RIB, 2.2)}${Ln("M41,18 L43.6,11", "#efe2cc", 1.4)}
      ${sfin("M72,22 C75,12 81,8 87,8 C85,13 86,19 89,24.5Z", FIN, "M78,19 L84,12", RIB, 2.2)}${Ln("M72.2,21.5 L75.6,11", "#efe2cc", 1.4)}
      ${sfin("M68,41 C71,47 76,49.5 81,48.5 C79,45 79,42 80,39Z", BL, "", RIB, 2.2)}
      ${body(B, BR, `${D("M0,0 H110 V24 C80,22 40,20 0,24Z", DK)}${D("M0,35.5 C30,39.5 70,39 110,31 V54 H0Z", BL)}${D("M56,37 C64,32 74,31 86,32.5 C76,35.5 66,38 56,39Z", BL)}`)}
      ${slits([22, 24.6, 27.2, 29.8, 32.4], 25, 37, RIB, 1.5)}
      ${lights.map(([x, y]) => glow(x, y, 1.15, LG, "#eaffff")).join("")}
      ${sfin("M33,39 C35,47 40,51 46,51.5 C44,47 43,43 44,39Z", FIN, "", RIB, 2.2)}
      ${rimEye(16, 28, 1.1, "#8fdc8e")}${cheek(21.5, 35, 2.8)}${Ln("M7.5,36.5 C9.6,38.4 12.6,38.4 14.6,36.8", INK, 1.8)}`;
  }

  // ---- the sixgill shark: a big shark with a broad, flat, rounded head, six gill slits, one dorsal fin far back, green eyes ----
  function sixgill() {
    const SL = "#8592a6", DK = "#65728a", LT = "#dde2e8", FIN = "#7b889c", RIB = "#56637a";
    const B = "M4,47 C4,38 12,31 30,29 C46,27 64,26 84,28 C112,31 132,36 148,41 L148,50 C122,58 86,66 50,67 C30,68 12,64 6,56 C4,53 4,50 4,47Z";
    let spots = ""; [[58, 33], [72, 31], [86, 34], [100, 33], [112, 37], [66, 39], [94, 40], [126, 41], [80, 42], [138, 43]].forEach(([x, y], i) => { spots += C(x, y, i % 2 ? 1.2 : 1.6, "#56637a"); });
    return `${sfin("M146,41 C162,36 178,28 193,18 C195,28 189,38 179,45 C181,49 181,53 179,57 C167,55 157,53 146,50Z", FIN, "M152,44 C164,38 176,32 187,25", RIB)}
      ${sfin("M118,37 C122,26 130,22 138,23 C136,28 138,33 141,38Z", FIN, "M124,33 L134,26", RIB, 2.4)}
      ${sfin("M102,61 C106,69 113,73 120,71 C116,67 116,63 118,59Z", FIN, "", RIB, 2.4)}${sfin("M128,56 C132,62 138,64 144,62 C140,59 141,56 143,53Z", FIN, "", RIB, 2.2)}
      ${body(B, SL, `${D("M0,0 H160 V36 C120,33 70,31 0,40Z", DK)}${D("M0,57 C40,63 100,62 160,47 V90 H0Z", LT)}${spots}`)}
      ${slits([44, 49.5, 55, 60.5, 66, 71.5], 34, 59, RIB, 2)}
      ${sfin("M52,62 C54,74 62,80 72,82 C72,74 68,66 64,62Z", FIN, "M57,65 L67,77", RIB, 2.4)}
      ${rimEye(24, 40, 1.15, "#7fe08a")}${cheek(32, 49, 3.4)}${Ln("M10,57 C16,60 24,60.5 30,58.5", INK, 2)}`;
  }

  // ---- the spotted ratfish: a big head with green eyes and buck teeth, wing fins, a spined dorsal and a long thin tail ----
  function ratfish() {
    const BZ = "#c8a184", DK = "#a8826a", LT = "#efe3d6", FIN = "#b8988c", RIB = "#8e6e62", WG = "#a8a2b8";
    const B = "M8,44 C6,32 16,24 30,24 C46,24 60,30 76,36 C96,42 122,46 156,48 C122,50 96,54 76,58 C60,62 44,64 30,64 C16,64 8,56 8,44Z";
    let spots = ""; [[44, 32], [56, 36], [68, 38], [62, 44], [80, 42], [92, 44], [104, 46], [48, 42], [74, 49], [36, 30], [116, 47]].forEach(([x, y], i) => { spots += C(x, y, i % 3 ? 1.6 : 2.1, CREAM); });
    return `${P("M72,37 C78,30 86,30 94,33 C108,38 124,43 142,46 L132,47 C114,45 96,43 80,41Z", FIN, 2.2)}${Ln("M80,37 L80,40 M90,36 L89,41 M102,39 L101,43 M114,42 L113,45", RIB, 1.2)}
      ${fan([44, 26], [62, 31], [[46, 14], [50, 6], [58, 9], [66, 20]], FIN, RIB, { dip: -.15 })}${limb("M43,27 C44,18 46,10 48.5,3.5", CREAM, 1.4)}
      ${P("M78,57 C82,63 88,66 95,65 C92,61 92,58 94,55Z", FIN, 2.2)}
      ${body(B, BZ, `${D("M0,0 H160 V36 C120,34 70,26 0,32Z", DK)}${D("M0,52 C30,62 80,60 160,49 V90 H0Z", LT)}${spots}${Ln("M14,40 C22,44 30,40 40,44 C52,49 70,46 90,48 C110,49 130,48 150,48", "#8e6e62", 1.4)}`)}
      ${fan([36, 52], [50, 52], [[44, 66], [56, 76], [72, 80], [80, 76], [66, 62]], WG, "#857f98", { dip: -.1, band: "#c2bed0" })}
      ${P("M12.5,52.5 h3.4 v4.6 c0,.8 -3.4,.8 -3.4,0Z", CREAM, 1.4)}${P("M16.2,52.5 h3.4 v4.6 c0,.8 -3.4,.8 -3.4,0Z", CREAM, 1.4)}
      ${Ln("M9,51.5 C13,53.5 19,53.5 23,51.5", INK, 2)}
      ${rimEye(27, 38, 1.5, "#8fe3a6")}${cheek(36, 48, 3.4)}`;
  }

  // ---- the ocean sunfish: a tall round disc, mostly head, with a tall fin above and below and a frilly round stub of a tail ----
  function sunfish() {
    const SV = "#a9b8c8", DK = "#8b9cb2", LT = "#dfe6ee", FIN = "#97a8bd", RIB = "#6f819c", SP = "#c8d4e0";
    const B = "M12,76 C12,52 30,38 58,38 C84,38 102,52 104,76 C102,100 84,114 58,114 C30,114 12,100 12,76Z";
    let blot = ""; [[46, 58, 4], [66, 52, 3.2], [82, 64, 3.6], [56, 74, 2.6], [76, 84, 3.4], [92, 78, 2.6], [64, 96, 3], [44, 92, 2.4], [86, 98, 2.4]].forEach(([x, y, r]) => { blot += `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${n(r * .75)}" fill="${SP}"/>`; });
    return `${sfin("M68,44 C72,26 82,12 98,4 C101,18 99,34 94,48Z", FIN, "M76,40 C80,28 86,18 94,10", RIB)}
      ${sfin("M68,108 C72,126 82,140 98,148 C101,134 99,118 94,104Z", FIN, "M76,112 C80,124 86,134 94,142", RIB)}
      ${fan([100, 48], [100, 104], [[108, 44], [115, 52], [120, 62], [122, 72], [122, 82], [119, 92], [114, 101], [107, 109]], FIN, RIB, { band: "#b4c2d2", dip: -.35, tail: 1 })}
      ${body(B, SV, `${D("M0,30 H120 V58 C80,52 40,52 0,60Z", DK)}${D("M0,96 C30,106 80,106 120,92 V130 H0Z", LT)}${blot}${Ln("M30,52 C34,60 34,70 30,78 M36,96 C40,100 46,102 52,102", "#93a4ba", 1.5)}`)}
      ${pec(52, 70, "#b8c6d6", RIB, .8)}
      ${Co(13.5, 80, 4, "#e2929a", 2.4)}${C(13.5, 80, 1.7, "#a85c6c")}
      ${eye(31, 66, 1.65)}${cheek(39, 80, 4)}`;
  }

  // ---- the opah: a tall round fish with a pointed snout, blue above and rosy below with cream spots, bright red sickle fins ----
  function opah() {
    const BL = "#8aa0cc", DK = "#6f86b8", RS = "#eca2a6", RD = "#e0524a", R2 = "#f08a7a", RIB = "#b53a36";
    const B = "M7,60 C11,44 24,28 46,22 C70,16 96,26 108,46 C114,56 114,64 110,72 C100,92 80,102 58,100 C34,98 16,84 10,70 C8,66 6,63 7,60Z";
    let spots = ""; [[48, 32, 2.4], [62, 28, 2], [76, 30, 2.6], [90, 38, 2.2], [56, 42, 1.8], [70, 40, 2.4], [84, 48, 2], [98, 52, 2.2], [44, 48, 1.6], [102, 64, 1.8], [76, 58, 2], [62, 54, 1.6], [90, 66, 2], [74, 74, 1.6], [56, 70, 1.6], [96, 78, 1.6], [84, 84, 1.4]].forEach(([x, y, r]) => { spots += C(x, y, r, CREAM); });
    return `${fan([108, 56], [108, 68], [[120, 42], [131, 25], [136, 30], [128, 50], [124, 62], [128, 74], [136, 94], [131, 99], [120, 82]], RD, RIB, { band: R2, dip: .05, tail: 1 })}
      ${fan([36, 26], [104, 46], [[46, 8], [56, 1], [62, 8], [72, 18], [84, 26], [96, 34], [106, 42]], RD, RIB, { band: R2, dip: .1 })}
      ${fan([64, 99], [104, 80], [[68, 108], [82, 106], [94, 98], [106, 88]], RD, RIB, { band: R2 })}
      ${body(B, BL, `${D("M0,10 H120 V40 C80,32 40,34 0,44Z", DK)}${D("M0,70 C30,80 80,82 120,66 V120 H0Z", RS)}${spots}`)}
      ${Ln("M40,36 C46,50 46,70 40,86", "#5c73a6", 1.8)}
      ${P("M50,88 C56,97 66,105 82,110 C76,100 66,92 58,86Z", RD, 2.4)}${Ln("M55,90 C61,96 67,101 74,105", RIB, 1.3)}
      ${P("M45,59 C51,51 61,45 77,40 C69,48 59,56 49,64 C46,63 44,61 45,59Z", RD, 2.4)}${D("M48,59 C54,53 61,48 70,44 C63,50 56,56 49,61Z", R2)}${Ln("M49,60 C55,54 62,49 71,44.5", RIB, 1.2)}
      ${smile(13, 66, 4.6)}
      ${rimEye(28, 53, 1.4, "#f2bf48")}${cheek(34, 66, 3.8)}`;
  }

  // ---- the wolf eel: a long spotted body with one long fin all down its back, and a big round friendly face with full lips ----
  function wolfeel(mini) {
    const GR = "#a59c8a", DK = "#878070", LT = "#ddd4c0", FIN = "#9a917f", RIB = "#7f7666", SP = "#5c5447", SR = "#cdc4ae";
    const x0 = 20, y0 = 46, R = ribbon(mini ? { x0, y0, L: 100, H: 15, amp: 10, waves: 1.1, still: .28, keep: .2, end: .1, pow: .95, head: 8, tip: 2, nose: 9, noseDy: 3, bulge: .7, bc: 14, bw: 20 }
      : { x0, y0, L: 236, H: 15, amp: 6, waves: 1.7, still: .14, keep: .14, end: .08, pow: .9, head: 8, tip: 2, nose: 9, noseDy: 3, bulge: .7, bc: 14, bw: 20 });
    let spots = ""; for (let u = mini ? .26 : .17; u < .9; u += mini ? .12 : .055) { const a = R.at(u), r = Math.max(1.4, a.h * .3);
      spots += `<circle cx="${n(a.x)}" cy="${n(a.y - a.h * .36)}" r="${n(r)}" fill="${SR}" stroke="${SP}" stroke-width="1.6"/>`;
      if (u < .8) { const b = R.at(u + (mini ? .06 : .027)); spots += `<circle cx="${n(b.x)}" cy="${n(b.y + b.h * .3)}" r="${n(Math.max(1.2, b.h * .24))}" fill="${SR}" stroke="${SP}" stroke-width="1.4"/>`; } }
    const lips = `M${x0 - 10},${y0 + 4} C${x0 - 7},${y0 - 1} ${x0 + 2},${y0} ${x0 + 9},${y0 + 4} C${x0 + 14},${y0 + 6} ${x0 + 19},${y0 + 8} ${x0 + 22},${y0 + 9} C${x0 + 16},${y0 + 14} ${x0 + 4},${y0 + 17} ${x0 - 4},${y0 + 15} C${x0 - 9},${y0 + 13} ${x0 - 11},${y0 + 8} ${x0 - 10},${y0 + 4}Z`;
    return `${ridge(R, -1, .12, 1, 7, 4.5, FIN, RIB, mini ? 18 : 36, 3)}${ridge(R, 1, .42, 1, 6, 4.5, FIN, RIB, mini ? 12 : 24, 3)}
      ${body(R.d, GR, `${D(bandR(R, -.6, .3), DK)}${D(bandR(R, .78, 1.6), LT)}${spots}${C(x0 + 16, y0 - 19, 2.6, SR)}${C(x0 + 27, y0 - 16, 2, SR)}${C(x0 + 7, y0 - 15, 1.7, SR)}${C(x0 + 34, y0 - 12, 1.6, SR)}${Ln(`M${x0 + 1},${y0 - 14} C${x0 + 6},${y0 - 17} ${x0 + 12},${y0 - 17} ${x0 + 16},${y0 - 14}`, DK, 2.2)}`)}
      ${pec(x0 + 36, y0 + 6, LT, RIB, 1.15)}
      ${P(lips, "#e8a99c", 2.4)}${Ln(`M${x0 - 9},${y0 + 7.5} C${x0 - 1},${y0 + 9} ${x0 + 10},${y0 + 10} ${x0 + 21},${y0 + 9.4}`, INK, 1.8)}
      ${eye(x0 + 9, y0 - 8, mini ? 1.6 : 1.5)}${cheek(x0 + 24, y0 + 1, 4.4)}`;
  }

  // ---- the spiny lumpsucker: a tiny round green ball of a fish, all over little cone bumps, with a sucker disc underneath ----
  function lumpsucker() {
    const GN = "#a9c96a", DK = "#8cb055", LT = "#dbe8a8", FIN = "#bcd682", RIB = "#6f9440", BU = "#cfe392";
    const B = "M12,40 C12,22 24,12 40,12 C56,12 66,24 66,38 C66,54 54,64 38,64 C22,64 12,56 12,40Z";
    const cone = (x, y, s = 1, ang = 0, w = 1.1, stroke = RIB) => `<path d="M${n(x - 2.6 * s)},${n(y + 1.4 * s)} Q${n(x - .6 * s)},${n(y - 3.8 * s)} ${n(x)},${n(y - 3.8 * s)} Q${n(x + .6 * s)},${n(y - 3.8 * s)} ${n(x + 2.6 * s)},${n(y + 1.4 * s)}Z" fill="${BU}" stroke="${stroke}" stroke-width="${w}" stroke-linejoin="round" transform="rotate(${ang} ${n(x)} ${n(y)})"/>`;
    let bumps = ""; [[30, 21], [42, 18], [54, 23], [24, 29], [36, 27], [48, 29], [59, 33], [42, 37], [54, 41], [60, 49], [48, 51], [34, 53], [22, 50], [30, 43]].forEach(([x, y]) => { bumps += cone(x, y); });
    let rim = ""; [[-130, 26], [-108, 27], [-88, 27.5], [-68, 27], [-48, 26.5], [-28, 26]].forEach(([deg, r]) => { const a = deg * Math.PI / 180; rim += cone(39 + Math.cos(a) * r, 38 + Math.sin(a) * r, 1.15, deg + 90, 2, INK); });
    return `${fan([64, 33], [64, 45], [[72, 28], [77, 32], [79, 39], [77, 46], [72, 50]], FIN, RIB, { dip: -.25, tail: 1 })}
      ${fan([44, 13], [56, 17], [[46, 6], [51, 4], [57, 9]], FIN, RIB, { dip: -.2 })}
      ${rim}
      ${body(B, GN, `${D("M0,0 H80 V26 C60,22 30,22 0,28Z", DK)}${D("M0,50 C20,58 50,58 80,46 V80 H0Z", LT)}${bumps}`)}
      <ellipse cx="37" cy="62.5" rx="9.5" ry="3.2" fill="#e8efbc" stroke="${INK}" stroke-width="2"/>${Ln("M30.5,62.5 H43.5", "#b8c886", 1.2)}
      ${pec(40, 42, FIN, RIB, .9)}
      ${eye(24, 35, 1.2)}${cheek(27, 45, 3.2)}${smile(16, 45, 3.8)}`;
  }

  // ---- the pancake batfish: a flat round pancake of a fish (seen a little from above), a knob of a nose, walking on its fin-arms ----
  function batfish() {
    const TOP = "#e2a66e", RIM = "#c4865a", LT = "#f2cfa2", FIN = "#eebf8c", RIB = "#a86a40", FR = "#c98a56";
    const DISC = "M6,30 C6,20 22,13 42,13 C62,13 78,20 78,30 C78,40 62,47 42,47 C22,47 6,40 6,30Z";
    const TOPS = "M6,27 C6,18 22,11 42,11 C62,11 78,18 78,27 C78,36 62,42 42,42 C22,42 6,36 6,27Z";
    const arm = (x, y, ex, ey, fx, fy, col) => `${limb(`M${x},${y} C${(x + ex) / 2},${y + 2} ${ex},${ey - 3} ${ex},${ey}`, col, 3.6)}${fan([ex - 2, ey], [ex + 2, ey], [[fx - 6, fy], [fx - 2, fy + 2], [fx + 3, fy + 2], [fx + 7, fy]], FIN, RIB, { dip: -.2 })}`;
    let freck = ""; [[30, 22, 1.7], [42, 18, 1.4], [54, 21, 1.7], [64, 25, 1.4], [36, 30, 1.3], [50, 30, 1.6], [62, 33, 1.2], [44, 36, 1.2], [26, 31, 1.1]].forEach(([x, y, r]) => { freck += C(x, y, r, FR); });
    let rim = ""; for (let i = 0; i < 11; i++) { const t = Math.PI * (.12 + .76 * i / 10), x = 42 - Math.cos(t) * 35, y = 30 + Math.sin(t) * 15.6; rim += C(x, y, 1, "#f6dcb8"); }
    return `${arm(66, 36, 72, 48, 74, 52, RIM)}
      ${fan([76, 25], [76, 32], [[90, 20], [99, 20], [104, 27], [104, 31], [99, 38], [90, 37]], FIN, RIB, { band: LT, dip: -.25, tail: 1 })}${P("M72,24 C80,25 84,26 90,27 L90,31 C84,32 80,33 72,34Z", TOP, 2.4)}
      ${P(DISC, RIM)}${rim}
      ${body(TOPS, TOP, `${D("M0,0 H90 V16 C70,12 30,12 0,18Z", "#eab27c")}${freck}`)}
      ${arm(24, 40, 18, 49, 16, 53, "#d39a6a")}${arm(48, 44, 52, 50, 54, 53, "#d39a6a")}
      ${P("M8,24.5 C4.5,22 1,23.5 1.6,26.6 C2.2,28.6 5,29.2 7.6,28.4Z", LT, 2)}
      ${Ln("M5.5,33.5 C8,36 12,36.4 15,34.8", INK, 2)}
      ${eye(17, 25.5, 1.05)}${cheek(21, 32, 3)}`;
  }

  // ---- the tripod fish: a slim, pearly fish standing on three long fin stilts, its feeler fins reaching forward over its nose ----
  function tripodfish() {
    const BD = "#b6abc6", DK = "#978bab", LT = "#e8e2ef", FIN = "#c6bcd4", RIB = "#7a6c90", ST = "#eee3d2";
    const B = "M10,40 C10,32 18,28 30,28 C52,28 80,32 104,36 L104,43 C80,48 52,52 30,52 C18,52 10,48 10,40Z";
    const toe = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="3.6" ry="2" fill="${ST}" stroke="${INK}" stroke-width="1.6"/>`;
    return `${limb("M106,42 C116,52 126,70 131,90", ST, 2.8)}${toe(132, 91)}
      ${fan([102, 36], [102, 43], [[110, 28], [117, 26], [120, 32], [117, 38], [112, 44]], FIN, RIB, { dip: -.2, tail: 1 })}
      ${fan([44, 29], [62, 31], [[46, 18], [52, 15], [59, 18], [64, 25]], FIN, RIB, { dip: -.2 })}
      ${fan([66, 46], [84, 43], [[68, 53], [76, 55], [84, 51]], FIN, RIB, { dip: -.2 })}
      ${limb("M50,50 C50,66 47,80 42,90", ST, 2.8)}${toe(41, 91)}${limb("M56,50 C59,66 62,80 64,90", ST, 2.8)}${toe(65, 91)}
      ${body(B, BD, `${D("M0,20 H120 V34 C80,32 40,30 0,36Z", DK)}${D("M0,44 C30,52 80,50 120,40 V60 H0Z", LT)}${scales(40, 100, 34, 46, RIB, 3.2)}`)}
      ${gill(32, 31, 49, RIB)}
      ${limb("M35,37 C31,27 20,21 3,22", ST, 1.4)}${limb("M37,36 C34,22 22,13 5,11", ST, 1.4)}
      ${P("M33,40 C37,35 44,35 46,39 C44,43 37,44 33,40Z", FIN, 2)}
      ${eye(21, 37, 1)}${cheek(24, 44, 3)}${smile(14, 44.5, 3.6)}`;
  }

  // ---- the grenadier (rattail): a big head with big eyes and a snout over its mouth, a tall front fin, a long thin rat's tail ----
  function grenadier() {
    const BD = "#b09a86", DK = "#94806e", LT = "#e8ddcd", FIN = "#c2ad98", RIB = "#7c6656";
    const B = "M1,35 C4,25 18,18 36,18 C50,18 62,24 72,30 C96,38 124,42 150,44 C124,46 96,50 72,52 C60,56 48,60 36,60 C24,60 15,56 11,49 C8,44 4,40 1,35Z";
    // the long low fins along the tail: a row of rays, the rim dipping between them
    const tailFin = (x0, x1, y0, y1, h0, h1, dir) => { const m = 9, base = [], out = []; for (let i = 0; i <= m; i++) { const u = i / m, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u, h = h0 + (h1 - h0) * u; base.push([x, y]); out.push([x, y + dir * h]); }
      let d = `M${n(base[0][0])},${n(base[0][1])} L${n(out[0][0])},${n(out[0][1])}`; for (let i = 1; i <= m; i++) { const a = out[i - 1], b = out[i]; d += ` Q${n((a[0] + b[0]) / 2)},${n((a[1] + b[1]) / 2 - dir * 1.6)} ${n(b[0])},${n(b[1])}`; }
      let rays = ""; for (let i = 1; i < m; i++) rays += `M${n(base[i][0])},${n(base[i][1])} L${n(out[i][0])},${n(out[i][1] - dir * 1)} `;
      return `${P(d + ` L${n(x1)},${n(y1)}Z`, FIN, 1.7)}${Ln(rays, RIB, 1.1)}`; };
    return `${tailFin(66, 144, 30.5, 43, 4.2, 1.4, -1)}${tailFin(60, 144, 54.5, 45.2, 5, 1.4, 1)}
      ${fan([36, 19], [48, 21], [[36, 6], [40, 3], [46, 6], [52, 14]], FIN, RIB, { dip: -.15 })}${Ln("M35,19.5 L36.5,5", CREAM, 1.6)}
      ${body(B, BD, `${D("M0,0 H160 V30 C110,34 60,24 0,28Z", DK)}${D("M0,48 C30,58 80,54 160,45 V90 H0Z", LT)}${scales(44, 124, 28, 52, RIB, 3)}`)}
      ${gill(44, 26, 56, RIB)}
      ${P("M38,57 C40,62 44,64 48,63 C46,61 46,59 47,57Z", FIN, 2)}
      ${limb("M18,55 C18,58 19,60 20.5,62", FIN, 1.3)}
      ${pec(46, 40, "#d8c8b4", RIB, .95)}
      ${Ln("M11,49.5 C14,52.5 19,53 23,51.5", INK, 2)}
      ${eye(26, 34, 1.75)}${cheek(34, 45, 3.6)}`;
  }

  DEEP.add({
    frilledshark: { box: [284, 74], art: () => frilledshark(false), mini: { box: [140, 94], art: () => frilledshark(true) } },
    goblinshark: { box: [198, 80], art: goblinshark },
    megamouth: { box: [190, 92], art: megamouth },
    lanternshark: { box: [130, 56], art: lanternshark },
    sixgill: { box: [196, 84], art: sixgill },
    ratfish: { box: [158, 82], art: ratfish },
    sunfish: { box: [126, 152], art: sunfish },
    opah: { box: [138, 112], art: opah },
    wolfeel: { box: [266, 84], art: () => wolfeel(false), mini: { box: [134, 90], art: () => wolfeel(true) } },
    lumpsucker: { box: [82, 70], art: lumpsucker },
    batfish: { box: [110, 58], art: batfish },
    tripodfish: { box: [140, 96], art: tripodfish },
    grenadier: { box: [154, 66], art: grenadier },
  });
})();
