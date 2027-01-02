/* The tide pool creatures (the reskin of Mole Pop, round 4): twelve friends that peek out of a pool, all in code.
   One hole is 120 wide (viewBox 0 -20 120 170, the same box as the moles'). Every creature stands on one shared waterline,
   the curve WL: what is under it is cut off by the water, and ripples run round the body where it comes out.
   House style: flat fills, the one #7a4e32 outline at one weight, tall eyes with cream rings, one face size. */
window.TIDE_ART = (() => {
  "use strict";
  const O = "#7a4e32", CREAM = "#fff3dc", PUPIL = "#3a241b", BLUSH = "#ff9fae";
  const n = (v) => +(+v).toFixed(2), rad = (a) => a * Math.PI / 180;
  const S = (w = 3) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  let uid = 0;
  // several shapes drawn as one: the outline goes round the whole, never between the parts
  const union = (d, fill, w = 3) => `<g fill="${O}" stroke="${O}" stroke-width="${w * 2}" stroke-linejoin="round">${d.map((p) => `<path d="${p}"/>`).join("")}</g><g fill="${fill}">${d.map((p) => `<path d="${p}"/>`).join("")}</g>`;
  const circ = (x, y, r, ry = r) => `M${n(x - r)} ${n(y)} A${n(r)} ${n(ry)} 0 1 0 ${n(x + r)} ${n(y)} A${n(r)} ${n(ry)} 0 1 0 ${n(x - r)} ${n(y)} Z`;
  // a tapered arm with a round tip: from (cx, cy), a degrees clockwise from straight up, starting r0 out
  const arm = (cx, cy, a, len, w0, w1, r0 = 0) => {
    const c = Math.cos(rad(a)), s = Math.sin(rad(a)), P = (x, y) => `${n(cx + x * c - y * s)} ${n(cy + x * s + y * c)}`, h = w1 / 2;
    return `M${P(-w0 / 2, -r0)} L${P(-h, -len + h)} A${h} ${h} 0 0 1 ${P(h, -len + h)} L${P(w0 / 2, -r0)} Z`;
  };
  const on = (cx, cy, a, d) => [n(cx + Math.sin(rad(a)) * d), n(cy - Math.cos(rad(a)) * d)];
  const dot = ([x, y], r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  // a soft limb: one line drawn twice, outline then colour
  const limb = (d, c, w, band) => `<path d="${d}" fill="none" ${S(w + 6)}/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>` +
    (band ? `<path d="${d}" fill="none" stroke="${band}" stroke-width="${w}" stroke-dasharray="3.4 6.6" stroke-dashoffset="-5"/>` : "");
  const sparkle = (x, y, r) => { const q = r * 0.22; return `<path d="M${x} ${y - r} Q${x + q} ${y - q} ${x + r} ${y} Q${x + q} ${y + q} ${x} ${y + r} Q${x - q} ${y + q} ${x - r} ${y} Q${x - q} ${y - q} ${x} ${y - r} Z" fill="#fff0a8" ${S(2.2)}/>`; };

  // ---------------- the one face ----------------
  // f: "up" (eyes open), "bonk" (happy squeezed eyes and a little o). gap = half the distance between the eyes.
  function face(x, y, f, gap = 11, o = {}) {
    const L = x - gap, R = x + gap, my = y + (o.mouth || 12.5), mw = o.mw || 5.5;
    const eyes = f === "bonk" ? `<path d="M${L - 5.5} ${y + 2.5} Q${L} ${y - 6.5} ${L + 5.5} ${y + 2.5} M${R - 5.5} ${y + 2.5} Q${R} ${y - 6.5} ${R + 5.5} ${y + 2.5}" fill="none" stroke="${PUPIL}" stroke-width="3.2" stroke-linecap="round"/>`
      : [L, R].map((e) => `<ellipse cx="${e}" cy="${y}" rx="6.9" ry="9" fill="${CREAM}" ${S(1.8)}/><ellipse cx="${e}" cy="${y + 0.8}" rx="4.4" ry="6.8" fill="${PUPIL}"/><circle cx="${e + 1.6}" cy="${y - 2.6}" r="1.8" fill="#fff"/>`).join("");
    const cheeks = `<ellipse cx="${L - 7.5}" cy="${y + 11}" rx="5" ry="3.3" fill="${o.blush || BLUSH}"/><ellipse cx="${R + 7.5}" cy="${y + 11}" rx="5" ry="3.3" fill="${o.blush || BLUSH}"/>`;
    const mouth = f === "bonk" ? `<path d="M${x - 6} ${my - 1.5} H${x + 6} C${x + 6} ${my + 7} ${x - 6} ${my + 7} ${x - 6} ${my - 1.5} Z" fill="#c9505c" stroke="${PUPIL}" stroke-width="2.2" stroke-linejoin="round"/>`
      : `<path d="M${x - mw} ${my - 1} Q${x} ${my + 5.2} ${x + mw} ${my - 1}" fill="none" stroke="${PUPIL}" stroke-width="2.8" stroke-linecap="round"/>`;
    return cheeks + eyes + mouth;
  }

  // ---------------- the creatures: { w: half width at the water, art(f), over(f): what rests on the rim } ----------------
  const star5 = (f) => {
    const C = [60, 78], A = [0, 72, 144, 216, 288];
    return union([...A.map((a) => arm(...C, a, 50, 35, 17)), circ(...C, 21)], "#a866b4") +
      A.map((a) => `<path d="${arm(...C, a, 43, 17, 6, 12)}" fill="#c48bcd"/>`).join("") +
      A.map((a) => [26, 33.5, 40].map((d, i) => dot(on(...C, a, d), 2.6 - i * 0.5, CREAM)).join("")).join("") + `<path d="${circ(60, 82, 22, 18)}" fill="#c48bcd"/>` + face(60, 76, f, 10.5);
  };
  const urchin = (f) => {
    const C = [60, 86]; let sp = "";
    for (let i = -8; i <= 8; i++) { const a = i * 13.2; sp += `<path d="${arm(...C, a, 52 - (Math.abs(i) % 2) * 5, 9.5, 6, 30)}" fill="${i % 2 ? "#4c49a3" : "#7f7fd6"}" ${S(2.6)}/>`; }
    return sp + `<path d="${circ(...C, 35)}" fill="#5d5bbb" ${S(3)}/><path d="${circ(60, 89, 26, 20)}" fill="#8d8de0"/>` +
      [[-20, 59.5], [-10, 56], [0, 55], [10, 56], [20, 59.5], [-14, 64], [0, 62.5], [14, 64]].map(([x, y]) => dot([60 + x, y], 1.9, CREAM)).join("") + face(60, 84, f, 11);
  };
  const CLAW = "M-10 6 C-15 -6 -10 -20 1 -24 C-3 -17 -2 -12 2 -8 C4 -13 8 -17 13 -17 C17 -7 14 5 7 11 C1 15 -7 13 -10 6 Z";
  const claw = (x, y, rot, k, c, tip, flip) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${flip ? -k : k} ${k})"><path d="${CLAW}" fill="${c}" ${S(3 / k)}/><path d="M-5 -14 C-4 -18 -2 -20 0 -21 M9 -12 C10 -14 11 -15 12 -15" fill="none" stroke="${tip}" stroke-width="3.4" stroke-linecap="round"/><path d="M-4 3 C-5 -1 -4 -5 -3 -7" fill="none" stroke="${tip}" stroke-width="3" stroke-linecap="round" opacity=".6"/></g>`;
  const crab = (f) => limb("M30 104 C20 106 14 100 15 90", "#c34b62", 7) + limb("M90 104 C100 106 106 100 105 90", "#c34b62", 7) +
    union(["M20 106 C18 82 36 70 60 70 C84 70 102 82 100 106 C98 124 86 130 60 130 C34 130 22 124 20 106 Z", circ(47, 74, 11.5), circ(73, 74, 11.5)], "#d4596d") +
    `<path d="M29 97 C31 87 37 82 43 80 M91 97 C89 87 83 82 77 80" fill="none" stroke="#ea8792" stroke-width="3.6" stroke-linecap="round"/><path d="${circ(60, 97, 25, 14)}" fill="#ee97a0"/>` +
    [[31, 106], [38, 112], [89, 106], [82, 112]].map((p) => dot(p, 1.9, "#a93c52")).join("") +
    face(60, 76, f, 13, { mouth: 19, blush: "#ffc0c6" }) + claw(14, 76, -6, 1.02, "#d4596d", "#f7c3c4", false) + claw(106, 76, 6, 1.02, "#d4596d", "#f7c3c4", true);
  const octoArm = (m) => `<g${m ? ` transform="translate(120 0) scale(-1 1)"` : ""}>${limb("M37 113 C31 102 18 102 12 112 C8 119 9 127 15 129 C20 130 23 126 20 122", "#e8694a", 8.5)}${[[27, 107.5], [18.5, 108], [12.8, 114.5]].map((p) => dot(p, 1.9, "#ffd2b8")).join("")}</g>`;
  const octopus = (f) => `<path d="M30 130 C36 112 40 104 35 92 C20 70 30 28 60 28 C90 28 100 70 85 92 C80 104 84 112 90 130 Z" fill="#e8694a" ${S(3)}/><path d="${circ(60, 90, 23, 16)}" fill="#f59478"/>` +
    [[47, 44, 2.6], [60, 39, 2.2], [72, 46, 2.6], [41, 56, 2], [55, 53, 2], [79, 59, 2], [66, 58, 1.8]].map(([x, y, r]) => dot([x, y], r, "#ffc0a3")).join("") + face(60, 82, f, 11);
  const hermit = (f) => `<path d="M40 128 C36 86 62 48 108 30 C116 62 116 104 104 128 Z" fill="#6fb0a8" ${S(3)}/><path d="M54 74 C74 72 96 82 112 98 M70 54 C86 52 102 58 113 68 M88 40 C96 39 104 42 111 46" fill="none" ${S(2.6)}/>` +
    `<path d="M62 64 C78 61 96 68 109 80 M80 47 C90 45 101 49 110 55" fill="none" stroke="#a5d6cd" stroke-width="4" stroke-linecap="round"/>` +
    `<path d="${circ(50, 103, 32, 31)}" fill="#fbe6cf" ${S(3)}/>` + limb("M36 70 C34 62 30 57 25 55", "#f08a4b", 2.6) + limb("M58 69 C59 60 62 55 67 52", "#f08a4b", 2.6) +
    limb("M30 112 C24 112 18 108 16 102", "#f08a4b", 7) + `<path d="M24 130 C22 88 32 70 48 70 C64 70 74 88 72 130 Z" fill="#f08a4b" ${S(3)}/><path d="${circ(48, 97, 19, 14)}" fill="#ffb47e"/>` +
    face(48, 88, f, 10.5) + claw(15, 90, -14, 0.92, "#f08a4b", "#ffd6b0", false);
  const sculpin = (f) => { const c = "#bd8350", d = "#8f5733", fin = "#f2b877", ray = "#c27a45", id = "tu" + (++uid), b = "M20 130 C0 118 0 92 16 82 C30 72 52 72 68 77 C82 81 92 78 101 68 L110 82 C106 100 98 116 88 130 Z";
    return `<path d="M98 76 C98 62 100 50 107 44 C113 40 118 45 117 51 C124 50 128 57 124 63 C130 66 130 74 124 77 C126 84 120 90 113 88 C106 87 101 84 98 76 Z" fill="${fin}" ${S(3)}/><path d="M106 70 L111 53 M109 74 L120 64 M110 79 L120 80" fill="none" stroke="${ray}" stroke-width="2.8" stroke-linecap="round"/>` +
      `<path d="M38 82 C36 66 40 54 47 54 C51 54 53 57 54 60 C56 55 62 54 65 61 C68 58 74 59 76 65 C80 63 86 67 87 73 C88 78 86 84 82 88 Z" fill="${fin}" ${S(3)}/><path d="M47 72 V62 M58 72 L59 64 M69 75 L71 68" fill="none" stroke="${ray}" stroke-width="2.8" stroke-linecap="round"/>` +
      `<clipPath id="${id}"><path d="${b}"/></clipPath><path d="${b}" fill="${c}"/><g clip-path="url(#${id})"><path d="M16 134 C12 120 26 114 42 114 C60 114 70 120 72 134 Z" fill="#fbe8c8"/></g>` + [[70, 86, 4.4], [81, 91, 3.4], [93, 85, 4], [95, 97, 3], [31, 79.5, 2.6], [41, 77.5, 3]].map(([x, y, r]) => dot([x, y], r, d)).join("") + `<path d="${b}" fill="none" ${S(3)}/>` +
      `<path d="M62 108 C62 96 72 90 80 94 C85 88 94 92 93 99 C100 99 102 107 97 111 C99 118 91 123 86 119 C78 123 65 119 62 108 Z" fill="${fin}" ${S(3)}/><path d="M71 106 L82 100 M72 109 L90 106 M73 112 L86 114" fill="none" stroke="${ray}" stroke-width="2.8" stroke-linecap="round"/>` +
      face(37, 91, f, 14, { mouth: 14, mw: 10 }); };
  const shrimp = (f) => { const c = "#ffcdb0", r = "#d8573f", id = "ts" + (++uid), b = "M15 130 C9 104 8 72 28 56 C48 40 84 42 98 66 C106 80 106 92 102 103 L88 100 C88 92 82 88 76 92 C71 98 70 114 72 130 Z";
    return [62, 92, 122].map((a) => `<path d="${arm(94, 101, a, 31, 7, 14)}" fill="${r}" ${S(3)}/>`).join("") +
      `<clipPath id="${id}"><path d="${b}"/></clipPath><path d="${b}" fill="${c}"/><g clip-path="url(#${id})"><path d="M62 38 Q70 62 70 96 M80 42 Q82 66 76 96 M100 56 Q94 78 78 96 M110 84 Q98 90 86 98" fill="none" stroke="${r}" stroke-width="6.5"/><path d="M10 120 Q42 110 76 120" fill="none" stroke="${r}" stroke-width="6"/></g><path d="${b}" fill="none" ${S(3)}/>` +
      `<path d="M24 61 C20 50 15 42 9 36 C20 38 34 42 46 48 Z" fill="${r}" ${S(3)}/>` + limb("M40 50 C48 22 78 16 104 34", r, 2.8) + limb("M33 52 C30 30 46 14 66 12", r, 2.8) + `<path d="${circ(40, 90, 22, 15)}" fill="#ffe3cf"/>` + face(40, 82, f, 11); };
  const anemone = (f) => {
    const t = (a, l, x, y, c) => `<path d="${arm(x, y, a, l, 11, 11)}" fill="${c}" ${S(3)}/>` + (() => { const p = on(x, y, a, l - 5.5); return `<circle cx="${p[0]}" cy="${p[1]}" r="3.6" fill="#e6f7b8"/>`; })();
    return [-34, -17, 0, 17, 34].map((a) => t(a, 34, 60 + a * 0.45, 66, "#8fd07c")).join("") + [-66, 66, -44, 44, -25, 25, -8, 8].map((a) => t(a, 27, 60 + a * 0.4, 72, "#a9e08c")).join("") +
      `<path d="M28 130 C34 112 34 92 33 78 C34 66 86 66 87 78 C86 92 86 112 92 130 Z" fill="#5fae64" ${S(3)}/><path d="${circ(60, 97, 22, 16)}" fill="#8ccb83"/>` +
      [[39, 82], [38.5, 92], [37, 102], [81, 82], [81.5, 92], [83, 102]].map((p) => dot(p, 2, "#cdeeb0")).join("") + face(60, 90, f, 11);
  };
  const sunstar = (f) => {
    const C = [60, 80], N = 13, A = Array.from({ length: N }, (_, i) => i * 360 / N);
    return union([...A.map((a) => arm(...C, a, 53, 16, 10, 14)), circ(...C, 28)], "#f79a3e") + A.map((a) => `<path d="${arm(...C, a, 48, 5, 4, 27)}" fill="#ffc071"/>` + dot(on(...C, a, 35), 1.7, CREAM) + dot(on(...C, a, 43), 1.5, CREAM)).join("") +
      `<path d="${circ(60, 82, 26, 22)}" fill="#ffc884"/>` + face(60, 78, f, 11);
  };
  const brittle = (f) => { const c = "#4f95bf", b = "#dcedf0";
    return limb("M60 66 C52 54 68 46 60 35 C55 28 60 20 67 21", c, 8, b) + limb("M42 82 C30 84 30 66 18 68 C8 70 10 56 3 55", c, 8, b) + limb("M78 82 C90 84 90 66 102 68 C112 70 110 56 117 55", c, 8, b) +
      limb("M46 102 C34 98 28 108 20 110 C14 112 12 120 10 130", c, 8, b) + limb("M74 102 C86 98 92 108 100 110 C106 112 108 120 110 130", c, 8, b) +
      `<path d="M60 54 C67 54 70 63 77 67 C85 71 94 73 93 81 C92 88 84 93 82 100 C80 108 80 116 73 117 C67 118 64 113 60 113 C56 113 53 118 47 117 C40 116 40 108 38 100 C36 93 28 88 27 81 C26 73 35 71 43 67 C50 63 53 54 60 54 Z" fill="${c}" ${S(3)}/><path d="${circ(60, 91, 21, 15)}" fill="#a5d3e4"/>` + dot([60, 63], 2.4, b) + dot([36, 80], 2.2, b) + dot([84, 80], 2.2, b) + face(60, 84, f, 10.5); };
  const fish = (f) => { const c = "#ffc52e", d = "#f09a1a", r = "#ffe08a";
    return `<path d="M84 78 C88 62 92 46 104 38 C114 34 118 44 112 56 C122 58 126 68 117 74 C106 82 96 92 88 98 Z" fill="${d}" ${S(3)}/><path d="M96 74 L106 49 M98 80 L114 66" fill="none" stroke="${r}" stroke-width="3" stroke-linecap="round"/>` +
      `<path d="M28 62 C30 38 44 26 58 28 C74 30 84 42 88 62 Z" fill="${d}" ${S(3)}/><path d="M46 50 L44 41 M58 48 L59 37 M70 51 L75 43" fill="none" stroke="${r}" stroke-width="3" stroke-linecap="round"/>` +
      `<path d="M26 130 C8 116 4 92 14 74 C24 56 42 48 58 49 C80 51 96 68 97 90 C98 108 90 122 80 130 Z" fill="${c}" ${S(3)}/><path d="M24 128 C20 116 30 109 44 109 C58 109 68 116 66 128 Z" fill="#ffe59a"/>` +
      `<path d="M36 60 Q46 55 56 57" fill="none" stroke="#ffe79a" stroke-width="3.4" stroke-linecap="round"/><path d="M68 98 C74 84 88 76 95 82 C101 87 99 92 95 94 C101 98 98 105 92 105 C93 111 86 114 81 111 C75 110 70 106 68 98 Z" fill="${d}" ${S(3)}/><path d="M78 97 L88 89 M80 101 L90 100" fill="none" stroke="${r}" stroke-width="3" stroke-linecap="round"/>` +
      face(42, 82, f, 12.5, { mouth: 14, blush: "#ff9a6a" }) + sparkle(10, 44, 10) + sparkle(92, 18, 7); };
  const clam = () => {
    const A = [-72, -48, -24, 0, 24, 48, 72];
    return union([...A.map((a) => arm(60, 98, a, 60 - Math.abs(a) * 0.1, 22, 25)), "M14 92 L60 60 L106 92 V104 H14 Z"], "#f3a3a6") + `<path d="M19 100 C22 68 40 52 60 52 C80 52 98 68 101 100 Z" fill="#fff1e4"/>` +
      [-50, -25, 0, 25, 50].map((a) => { const p = on(60, 104, a, 34), q = on(60, 104, a, 47); return `<path d="M${p[0]} ${p[1]} L${q[0]} ${q[1]}" stroke="#f6c9c4" stroke-width="3.4" stroke-linecap="round"/>`; }).join("") +
      `<path d="M9 100 C26 92 94 92 111 100 C109 118 98 130 88 134 H32 C22 130 11 118 9 100 Z" fill="#f3a3a6" ${S(3)}/><path d="M17 102 C34 97 86 97 103 102 C92 108 28 108 17 102 Z" fill="#ffdcd2"/><path d="M34 112 L38 124 M52 113 L53 126 M68 113 L67 126 M86 112 L82 124" stroke="#dd8288" stroke-width="3" stroke-linecap="round"/>` +
      `<circle cx="60" cy="84" r="18" fill="#fffaf0" ${S(3)}/><path d="M70 95 A15 15 0 0 1 50 95.6 A19 19 0 0 0 70 95 Z" fill="#d9dcef"/><ellipse cx="53.5" cy="76.5" rx="4.6" ry="3.2" transform="rotate(-38 53.5 76.5)" fill="#fff"/>`;
  };
  const LIST = {
    star: { dy: 5, name: "Ochre sea star", w: 37, art: star5 }, urchin: { dy: 7, name: "Purple sea urchin", w: 32, art: urchin }, crab: { name: "Red rock crab", w: 38, art: crab },
    octopus: { name: "Giant Pacific octopus", w: 27, art: octopus, over: () => octoArm(0) + octoArm(1) }, hermit: { name: "Hermit crab", w: 38, art: hermit }, sculpin: { s: 0.87, name: "Tidepool sculpin", w: 40, art: sculpin },
    shrimp: { s: 0.92, name: "Coon-stripe shrimp", w: 36, art: shrimp }, anemone: { name: "Giant green anemone", w: 30, art: anemone }, sunstar: { dy: 5, name: "Sunflower star", w: 34, art: sunstar },
    brittle: { s: 0.92, name: "Brittle star", w: 32, art: brittle }, fish: { s: 0.92, name: "Gold garibaldi", w: 38, art: fish }, clam: { name: "Pearl clam", w: 40, art: clam },
  };

  // ---------------- the pool ----------------
  // Water at y 119; the waterline a creature is cut at is the front half of an ellipse, so the cut curves with the water.
  const WL = "M-40 -70 H160 V116 H112 A52 10.5 0 0 1 8 116 H-40 Z";
  const ROCK = "#d9b598", LT = "#ecd2b8", DK = "#bd967b", WATER = "#8ed3e6", DEEP = "#5fb3cf", FOAM = "#eefbfd";
  const stone = (x, y, r, k = 1) => `<path d="M${n(x - r)} ${y} C${n(x - r * 1.1)} ${n(y - r * 0.9 * k)} ${n(x - r * 0.3)} ${n(y - r * 1.2 * k)} ${n(x + r * 0.25)} ${n(y - r * 1.05 * k)} C${n(x + r)} ${n(y - r * 0.9 * k)} ${n(x + r * 1.2)} ${n(y - r * 0.2)} ${n(x + r)} ${y} C${n(x + r * 0.5)} ${n(y + r * 0.32)} ${n(x - r * 0.5)} ${n(y + r * 0.32)} ${n(x - r)} ${y} Z" fill="${ROCK}" ${S(2.6)}/><path d="M${n(x - r * 0.6)} ${n(y - r * 0.55 * k)} Q${n(x - r * 0.2)} ${n(y - r * 0.85 * k)} ${n(x + r * 0.25)} ${n(y - r * 0.75 * k)}" fill="none" stroke="${LT}" stroke-width="2.8" stroke-linecap="round"/>`;
  const weed = (x, y, k, c = "#5fae74") => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-9 0 C-12 -8 -11 -14 -14 -20 C-7 -17 -5 -10 -4 -5 C-4 -14 -2 -22 1 -27 C5 -20 4 -12 3 -5 C6 -11 9 -14 14 -16 C12 -9 11 -4 8 0 Z" fill="${c}" ${S(2.6 / k)}/></g>`;
  const mussel = (x, y, r) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M-9 1 C-7 -6 4 -7 10 -1 C7 5 -4 6 -9 1 Z" fill="#4f5688" ${S(2.4)}/><path d="M-4 -1.5 Q1 -3.5 5 -1.6" fill="none" stroke="#8d95c6" stroke-width="2" stroke-linecap="round"/></g>`;
  const BACK = `<ellipse cx="60" cy="139" rx="63" ry="10" fill="#d9b981"/><path d="M-1 122 C-4 110 8 102 20 102 C26 95 40 94 48 97 C58 92 72 92 80 97 C92 94 104 98 106 104 C118 106 124 114 121 124 C119 138 96 146 60 146 C24 146 1 138 -1 122 Z" fill="${ROCK}" ${S(3)}/><path d="M9 112 C20 103 38 100 58 100 C80 100 99 103 111 111" fill="none" stroke="${LT}" stroke-width="5" stroke-linecap="round"/>`;
  const POOL = `<ellipse cx="60" cy="119" rx="51" ry="15.5" fill="${WATER}" ${S(2.8)}/><path d="M11 115 C20 105 100 105 109 115 C96 110 24 110 11 115 Z" fill="${DEEP}"/>`;
  const LIP = `<path d="M-1 121 C2 126 6 126 9 119 A51 15.5 0 0 0 111 119 C114 126 118 126 121 121 C122 138 98 146 60 146 C22 146 -2 138 -1 121 Z" fill="${ROCK}" ${S(3)}/><path d="M16 133 C30 140 46 141.5 62 141.5" fill="none" stroke="${LT}" stroke-width="4" stroke-linecap="round"/><path d="M78 141 C90 140 101 137 108 133" fill="none" stroke="${DK}" stroke-width="3.4" stroke-linecap="round"/>`;
  const DECO = [[weed(6, 112, 0.72) + stone(88, 103, 9), stone(101, 141, 9, 0.8) + mussel(20, 140, 14)], [weed(112, 110, 0.72, "#e0879a") + stone(28, 104, 10), mussel(98, 141, -12) + mussel(106, 136, 10)], [stone(98, 105, 11) + weed(18, 106, 0.6), stone(18, 140, 10, 0.8)]];
  // where the body meets the water: the line, then ripples round it. Still while the creature moves.
  const arc = (w, ry, y = 116) => `M${n(60 - w)} ${n(y + ry * Math.sqrt(Math.max(0, 1 - (w / 52) ** 2)))} Q60 ${n(y + ry * 1.22)} ${n(60 + w)} ${n(y + ry * Math.sqrt(Math.max(0, 1 - (w / 52) ** 2)))}`;
  const ripple = (id) => { const L = LIST[id]; if (!L) return ""; const w = Math.min(44, L.w + 5), y = 120;
    return `<path d="M${60 - w} ${y} C${60 - w + 4} ${y + 8.4} ${60 + w - 4} ${y + 8.4} ${60 + w} ${y}" fill="none" stroke="${FOAM}" stroke-width="3.6" stroke-linecap="round"/>`; };
  function hole(id, f = "up", { deco = 0, k = 1, down = 122 } = {}) {
    const u = "tw" + (++uid), L = LIST[id], [d1, d2] = DECO[deco % DECO.length], tr = `transform="translate(0 ${n(down * (1 - k))})"`;
    return `<defs><clipPath id="${u}"><path d="${WL}"/></clipPath></defs>${BACK}${d1}${POOL}${L ? `<g clip-path="url(#${u})"><g ${tr}><g${L.s || L.dy ? ` transform="translate(${n(60 - 60 * (L.s || 1))} ${n(119 - 119 * (L.s || 1) + (L.dy || 0))}) scale(${L.s || 1})"` : ""}>${L.art(f)}</g></g></g>${k > 0.1 ? ripple(id) : ""}` : `<path d="M38 121 Q50 125 62 121 M70 117 Q77 120 84 117" fill="none" stroke="${FOAM}" stroke-width="3" stroke-linecap="round"/>`}${LIP}${d2}${L && L.over && k > 0.85 ? L.over(f) : ""}`;
  }
  return { LIST, hole, BACK, POOL, LIP, DECO, WL, ripple, stone, weed, mussel, S, O };
})();
