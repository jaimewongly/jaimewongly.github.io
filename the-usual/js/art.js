// The tea shop's drawings, all in code: tins, cups, the kettle, the scoop, steam and the small icons.
// Flat fills, the one brown outline, round joins. No ids anywhere, so any number of copies can share a page.
// The star, heart and flower are the shared house-icon shapes; the leaf is Tile Garden's.
// Colours: the "tea merchant" palette both tea games share (navy, soft burgundy, antique gold, bottle green, old rose,
// cinnamon), with gold label rims and a gold line on each lid. The kettle is always yellow.
window.ART = (() => {
  "use strict";
  const O = "#7a4e32";
  const LID = { blue: "#2f4479", coral: "#ae4650", butter: "#ebc452", green: "#3f7758", pink: "#e6adb0", cocoa: "#b88a56" };
  const GOLD = "#e0b040", BRASS = "#e0b040", BRASS2 = "#b98528", LEAF = "#5f9160", STAR = "#ebc452", HEART = "#c8505c";
  const BODY = "#f9efd9", LABEL = "#fff8e8";
  const star5 = (cx, cy, r, ri = r * 0.48) => { let d = ""; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? ri : r; d += (i ? "L" : "M") + (cx + q * Math.cos(a)).toFixed(2) + " " + (cy + q * Math.sin(a)).toFixed(2); } return d + "Z"; };
  // the leaf both tea games share (the Tile Garden style leaf, as the sister game draws it)
  const leaf = (x, y, rot, sc) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${sc})"><path d="M-6,4.5 C-7,-4 0,-7.5 6.5,-6.5 C7.5,1 3,6.5 -6,4.5 Z" fill="${LEAF}" stroke="${O}" stroke-width="${(1.5 / sc).toFixed(2)}"/><path d="M-4,3 L4,-4" stroke="${O}" stroke-width="${(1.1 / sc).toFixed(2)}" stroke-linecap="round" opacity=".55"/></g>`;
  // the label pictures, drawn about a centre of 0,0 and no wider than 20
  const MOTIF = {
    leaf: () => leaf(0, 0.4, 0, 1.55),
    twin: () => leaf(-4.4, 2.6, -38, 1.02) + leaf(4.6, -1.6, 14, 1.02),
    flower: () => [0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-5.2" rx="3.1" ry="4.1" fill="#fffaf3" stroke="${O}" stroke-width="1.3" transform="rotate(${a})"/>`).join("") + `<circle r="2.9" fill="${STAR}" stroke="${O}" stroke-width="1.3"/>`,   // the house flower
    dot: () => `<circle r="6.6" fill="${LID.coral}" stroke="${O}" stroke-width="1.6"/>`,
    star: () => `<path d="${star5(0, 0.6, 9.6)}" fill="${STAR}" stroke="${O}" stroke-width="1.5"/>`,
    heart: () => `<path transform="translate(-10.8 -11.2) scale(.9)" d="M12 20.2C6 16.4 3.4 13.4 3.4 10a4.3 4.3 0 0 1 8.6-1.4A4.3 4.3 0 0 1 20.6 10c0 3.4-2.6 6.4-8.6 10.2Z" fill="${HEART}" stroke="${O}" stroke-width="1.7"/>`,
  };
  const scallop = (() => { const R = 14.6, r = 6.1, p = []; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; p.push([(R * Math.cos(a)).toFixed(2), (R * Math.sin(a)).toFixed(2)]); } return "M" + p[0].join(" ") + p.slice(1).concat([p[0]]).map((q) => `A${r} ${r} 0 0 1 ${q.join(" ")}`).join("") + "Z"; })();
  const LABELS = {
    round: `<circle r="16.5" fill="${GOLD}" stroke="${O}" stroke-width="2"/><circle r="13.4" fill="${LABEL}"/>`,
    square: `<rect x="-15.5" y="-15.5" width="31" height="31" rx="3.5" fill="${GOLD}" stroke="${O}" stroke-width="2"/><rect x="-12.4" y="-12.4" width="24.8" height="24.8" rx="2" fill="${LABEL}"/>`,   // crisp corners, so it never reads as round
    scallop: `<path d="${scallop}" fill="${GOLD}" stroke="${O}" stroke-width="2"/><path d="${scallop}" fill="${LABEL}" transform="scale(.82)"/>`,
  };
  // one tin, standing on 0,0 (x from -30.5 to 30.5, the lid's top at -71). Each part has a class, for the hint wiggle
  // and the lid pop: t-lid, t-band, t-label, t-motif, t-bow.
  function tinParts(t) {
    const lid = LID[t.lid] || LID.blue, band = LID[t.band] || lid;
    return `<g stroke-linejoin="round" stroke-linecap="round">` +
      `<rect x="-28" y="-58" width="56" height="58" rx="8" fill="${BODY}"/>` +
      `<g class="t-band"><rect x="-27" y="-13.5" width="54" height="7.5" fill="${band}"/></g>` +
      `<rect x="-28" y="-58" width="56" height="58" rx="8" fill="none" stroke="${O}" stroke-width="2.4"/>` +
      `<g transform="translate(0 -33)"><g class="t-label">${LABELS[t.shape] || LABELS.round}</g><g class="t-motif">${(MOTIF[t.motif] || MOTIF.leaf)()}</g></g>` +
      `<g class="t-lid"><rect x="-30.5" y="-71" width="61" height="16" rx="6" fill="${lid}" stroke="${O}" stroke-width="2.4"/><path d="M-24,-59.6 H24" stroke="${t.lid === "butter" ? "#fffaf3" : GOLD}" stroke-width="2" fill="none"/>` +
      (t.bow ? `<g class="t-bow" stroke="${O}" stroke-width="1.5" fill="#fffaf3"><path d="M0,-57.6 L-8.2,-62.2 V-53Z"/><path d="M0,-57.6 L8.2,-62.2 V-53Z"/><circle cx="0" cy="-57.6" r="2.4"/></g>` : "") + `</g></g>`;
  }
  const TIN_BOX = "-34 -76 68 78";
  const tin = (t, cls) => `<svg class="tin${cls ? " " + cls : ""}" viewBox="${TIN_BOX}" aria-hidden="true">${tinParts(t)}</svg>`;
  // two tins side by side in one picture, for "one for me, one for a friend"
  const tinPair = (a, b) => `<svg class="tin pair" viewBox="-70 -76 140 78" aria-hidden="true"><g class="pair-a" transform="translate(-35 0)">${tinParts(a)}</g><g class="pair-b" transform="translate(35 0)">${tinParts(b)}</g></svg>`;

  const mix = (hex, to, k) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const a = p(hex), b = p(to); return "#" + a.map((v, i) => Math.round(v + (b[i] - v) * k).toString(16).padStart(2, "0")).join(""); };

  // Rosie's cup shape, seen a little from above so the tea shows. c-liq is the tea, c-leaf the scooped heap.
  // Stands on 0,0 (the saucer); the rim is at y -27.
  // Every cup is cream with an antique-gold band and a thin brass line. kind "rosie" is Rosie's own (a soft-burgundy
  // band), "blank" the pale one for an empty page of the book.
  function cup(kind, treat) {
    const band = kind === "rosie" ? LID.coral : kind === "blank" ? "#e6dccb" : "#ebc452", line = kind === "blank" ? "#d9cbb2" : BRASS2;
    return `<svg class="cup" viewBox="-30 -40 60 46" aria-hidden="true"><g stroke="${O}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">` +
      `<ellipse cx="0" cy="0" rx="25" ry="4.6" fill="#fff8e8"/><path d="M-17,1.6 C-8,3.6 8,3.6 17,1.6" fill="none" stroke="${line}" stroke-width="1.3"/>` +
      `<path d="M17,-19 c9,-2 12,10 -3,13" fill="none" stroke-width="6"/><path d="M17,-19 c9,-2 12,10 -3,13" fill="none" stroke="${kind === "blank" ? "#fff8e8" : "#ebc452"}" stroke-width="2.4"/>` +
      `<path d="M-18,-27 H18 C18,-9 11,-1 0,-1 C-11,-1 -18,-9 -18,-27Z" fill="#fff8e8"/>` +
      `<path class="c-band" d="M-16.6,-17.4 C-6,-14.6 6,-14.6 16.6,-17.4" fill="none" stroke="${band}" stroke-width="3.6"/>` +
      `<path d="M-15.4,-12.8 C-5.6,-10.2 5.6,-10.2 15.4,-12.8" fill="none" stroke="${line}" stroke-width="1.2"/>` +
      `<ellipse cx="0" cy="-27" rx="18" ry="6.2" fill="#fff8e8"/>` +
      `<ellipse class="c-liq" cx="0" cy="-26.6" rx="15.4" ry="4.6" fill="#fffdf8" stroke="none"/>` +
      `<path class="c-leaf" d="M-7,-25 C-6,-31 6,-31 7,-25 Z" fill="#5f8a4e" stroke-width="1.4"/>` +
      `</g>` + (treat && window.TRUF ? `<g class="c-treat" transform="translate(-36 -19.5) scale(.37)">${window.TRUF.inner(treat, false)}</g>` : "") + `</svg>`;
  }
  // Jaime's brass dragon kettle (drawn from her photo; the same one stands in the sister game): a squat brass ball on a
  // ring foot, a slim arched handle, an S-curve neck and a friendly dragon head. Stands on 0,0, x from -45 to 26, top at -50.
  function dragonPot(b = BRASS, d = BRASS2) {
    const st = (w) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
    const tube = (pth, w, c = b, o = 3.2) => `<path d="${pth}" fill="none" stroke="${O}" stroke-width="${w + o}" stroke-linecap="round" stroke-linejoin="round"/><path d="${pth}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
    return `<g class="d-handle">${tube("M-12.4,-38.6 q-3.4,-.4 -3.8,-3.4 M24.4,-38.6 q3.4,-.4 3.8,-3.4", 1, b, 2.2)}${tube("M-7.5,-25 C-8,-30 -13,-32 -12,-38 C-10.6,-45 -2,-47 6,-47 C14,-47 22.6,-45 24,-38 C25,-32 20,-30 19.5,-25", 1.5, b, 2.7)}</g>` +
      `<g class="d-neck">` + tube("M-8,-7 C-19,-6 -19,-17 -27,-21", 5, b, 3.6) +
      `<path d="M-16.5,-12.6 Q-16.7,-9.7 -19.3,-9.8 M-20,-17.4 Q-20.2,-14.4 -22.9,-14.6" fill="none" stroke="${d}" stroke-width="1.5" stroke-linecap="round"/></g>` +
      `<rect x="-5" y="-3.6" width="22" height="3.6" rx="1.5" fill="${d}" ${st(1.8)}/>` +
      `<path d="M-6,-3 C-15,-10 -12,-27 6,-27 C24,-27 27,-10 18,-3 Z" fill="${b}" ${st(2.2)}/>` +
      `<path d="M-10.8,-10.6 C-1,-7.4 13,-7.4 22.8,-10.6" fill="none" stroke="${d}" stroke-width="2.2" stroke-linecap="round"/>` +
      `<path d="M-6.5,-15.6 q2.5,3 5,.6 q2.5,2.6 5,.4 q2.5,2.4 5,0 q2.5,2.2 5,-.4 q2.5,2.4 5,-.6" fill="none" stroke="${d}" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<rect x="-4.5" y="-29.4" width="21" height="3.8" rx="1.8" fill="${d}" ${st(1.7)}/>` +
      `<path d="M6,-29.8 V-31" ${st(3.4)}/><circle cx="6" cy="-33" r="2.5" fill="${b}" ${st(1.6)}/>` +
      `<circle cx="-7.5" cy="-25" r="2.3" fill="${d}" ${st(1.5)}/><circle cx="19.5" cy="-25" r="2.3" fill="${d}" ${st(1.5)}/>` +
      `<g class="d-head" transform="translate(-1 2.4)">` +
      `<path d="M-25,-27.4 q4,-.6 3.6,2.6 q2.4,1.2 .2,3.4 q-1.2,1.6 -4.2,.4 Z" fill="${d}" ${st(1.3)}/>` +
      `<path d="M-30.6,-18.6 q-.4,3.4 -3.4,3.8 q1.6,-1.4 .8,-3.6 Z" fill="${d}" ${st(1.2)}/>` +
      `<path d="M-30.5,-28 C-28.5,-32.6 -23.6,-34.4 -19.6,-32.6 C-22.4,-32 -24.6,-30.4 -25.6,-27.4 Z" fill="${b}" ${st(1.4)}/>` +
      `<path d="M-39.6,-23.6 L-33,-22.6 L-38.2,-20.6 Z" fill="#c9715a"/>` +
      `<path d="M-24,-22.4 C-24,-27.4 -27.5,-29.4 -31.5,-28.2 C-34.5,-27.3 -37,-27.6 -41,-27.4 C-42.9,-26.2 -42.1,-24.2 -40.5,-23.8 L-33,-22.8 L-38.4,-20.8 C-39.4,-19.8 -38.4,-18.5 -36.9,-18.7 L-28,-19 C-25.5,-19.1 -24,-20.3 -24,-22.4 Z" fill="${b}" ${st(1.9)}/>` +
      `<ellipse cx="-27.6" cy="-21.8" rx="1.9" ry="1.2" fill="#ffb0c0"/>` +
      `<path d="M-41.4,-25.4 c-2.4,.6 -3.6,-1 -2.6,-2.8 M-40,-27.4 c-1.2,-2 .2,-3.6 2,-3" fill="none" ${st(1.1)}/>` +
      `<circle cx="-30.6" cy="-24.8" r="1.6" fill="${O}"/><circle cx="-31.1" cy="-25.3" r=".55" fill="#fffaf3"/><circle cx="-39.6" cy="-25.9" r=".6" fill="${O}"/></g>`;
  }
  // The grandfather clock (the art lead's walnut moon-dial, the same one as in Spot of Tea): a walnut case, an
  // antique-gold bezel on a cream dial, and a brass pendulum behind the glass door. Stands on 0,0, 40 wide, 166 tall.
  // .gc-hour and .gc-min turn about the dial's centre (0, -127); .gc-pend swings from its own 0,0.
  function clock() {
    const c = "#b9794a", t = "#dba673", S = (w) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
    const R = (x, y, w, h, f, rx = 2, sw = 2) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" ${S(sw)}/>`;
    return `<svg class="clock-art" viewBox="-22 -168 44 171" aria-hidden="true">` +
      R(-19, -5, 38, 5, t, 2, 1.8) + R(-17, -26, 34, 22, c) + R(-12, -21, 24, 12, "none", 1.5, 1.4) +
      R(-13, -104, 26, 79, c) + `<rect x="-9" y="-98" width="18" height="66" rx="9" fill="#f3ead0" ${S(1.7)}/>` +
      `<g transform="translate(0 -96)"><g class="gc-pend"><path d="M0,0 V40" stroke="${BRASS2}" stroke-width="1.5" stroke-linecap="round"/><circle cx="0" cy="43" r="4.8" fill="${GOLD}" ${S(1.5)}/></g></g>` +
      R(-16, -108, 32, 5.5, t, 2, 1.8) +
      `<path d="M-17,-153 C-17,-166 17,-166 17,-153 Z" fill="${c}" ${S(2)}/><circle cx="0" cy="-157.4" r="3.6" fill="${GOLD}" ${S(1.2)}/><circle cx="1.8" cy="-158.4" r="2.9" fill="${c}"/>` +
      R(-18, -154, 36, 47, c) +
      `<circle cx="0" cy="-127" r="13.6" fill="${GOLD}" ${S(1.9)}/><circle cx="0" cy="-127" r="11.2" fill="#fffaf3" ${S(1.1)}/>` +
      [0, 90, 180, 270].map((a) => `<path d="M0,-10 v1.8" transform="translate(0 -127) rotate(${a})" ${S(1.2)}/>`).join("") +
      `<path class="gc-min" d="M0,-127 V-135.9" ${S(1.6)}/><path class="gc-hour" d="M0,-127 V-133.4" ${S(2.2)}/><circle cx="0" cy="-127" r="1.6" fill="${O}"/></svg>`;
  }
  // The two-tier truffle stand (the art lead's, Jaime's pick): an antique-gold foot, stem and ring, two cream plates
  // with a gold rim line, and three real Sweet Sleuth chocolates, each in a .tr group (the top one is last).
  function stand() {
    const T = window.TRUF, S = (w) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
    const tr = (kind, cx, base, k) => T ? `<g class="tr" transform="translate(${(cx - 30 * k).toFixed(1)} ${(base - 47 * k).toFixed(1)}) scale(${k})">${T.inner(kind, false)}</g>` : "";
    const plate = (w, y) => `<rect x="${-w / 2}" y="${y}" width="${w}" height="5.5" rx="2.7" fill="#fbf1dc" ${S(2)}/><path d="M${-w / 2 + 4},${y + 3.6} H${w / 2 - 4}" stroke="${GOLD}" stroke-width="1.5" stroke-linecap="round"/>`;
    return `<svg class="stand-art" viewBox="-30 -80 60 81" aria-hidden="true">` +
      `<rect x="-12" y="-4" width="24" height="4" rx="2" fill="${GOLD}" ${S(1.8)}/><path d="M-3.5,-4 C-3.5,-7 -6,-8 -6,-10 H6 C6,-8 3.5,-7 3.5,-4 Z" fill="${GOLD}" ${S(1.8)}/>` +
      `<path d="M0,-12 V-70" ${S(5)}/><path d="M0,-12 V-70" stroke="${GOLD}" stroke-width="2" stroke-linecap="round"/>` +
      `<circle cx="0" cy="-74.4" r="3.6" fill="none" ${S(4.6)}/><circle cx="0" cy="-74.4" r="3.6" fill="none" stroke="${GOLD}" stroke-width="1.8"/>` +
      tr("rose", -14, -13.5, 0.6) + tr("cherry", 14, -13.5, 0.6) + plate(58, -15) + `<g class="top">` + tr("caramel", 0, -45, 0.56) + `</g>` + plate(36, -46.5) + `</svg>`;
  }
  const dragon = () => `<svg viewBox="-47 -53 75 54" aria-hidden="true">${dragonPot()}</svg>`;
  // a puff ring from the dragon's snout
  const ringPuff = () => `<svg class="ring-puff" viewBox="-10 -10 20 20" aria-hidden="true"><ellipse rx="5" ry="7" fill="none" stroke="${O}" stroke-width="4.2"/><ellipse rx="5" ry="7" fill="none" stroke="#fffaf3" stroke-width="2"/></svg>`;
  // The friend's standing rug: a little Persian rug seen flat. Soft-burgundy field, a gold and navy border, a gold
  // medallion with a green heart, corner flowers, and a cream fringe at each end. 160 x 44.
  function rug() {
    const f = LID.coral, bd = LID.blue, gd = LID.butter, m = "#f7ecd2", S = (w) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
    const loz = (x, w, h, fill, sw = 1.3) => `<path d="M${x - w},-13 L${x},${-13 - h} L${x + w},-13 L${x},${-13 + h} Z" fill="${fill}" ${S(sw)}/>`;
    let fr = ""; for (let y = -23.5; y < -1; y += 3.6) fr += `M-76.4,${y} H-72 M72,${y} H76.4 `;
    const fan = (x, y, sx, sy) => `<path d="M${x},${y} h${7 * sx} a7,6 0 0 ${sx * sy > 0 ? 1 : 0} ${-7 * sx},${6 * sy} Z" fill="${gd}" ${S(1.1)}/>`;
    return `<svg class="rug-art" viewBox="-78 -28 156 30" preserveAspectRatio="none" aria-hidden="true">` +
      `<path d="${fr}" stroke="${O}" stroke-width="2.6" stroke-linecap="round"/><path d="${fr}" stroke="#fffaf3" stroke-width="1.1" stroke-linecap="round"/>` +
      `<rect x="-72" y="-26" width="144" height="26" rx="2.5" fill="${bd}" ${S(2.2)}/>` +
      `<rect x="-67.6" y="-21.8" width="135.2" height="17.6" rx="1.5" fill="${f}" stroke="${gd}" stroke-width="1.6"/>` +
      fan(-66.6, -20.8, 1, 1) + fan(66.6, -20.8, -1, 1) + fan(-66.6, -5.2, 1, -1) + fan(66.6, -5.2, -1, -1) +
      loz(-33, 5, 3.4, m, 1.1) + loz(33, 5, 3.4, m, 1.1) + `<path d="M-27,-13 H-21 M21,-13 H27" stroke="${gd}" stroke-width="1.5" stroke-linecap="round"/>` +
      loz(0, 19, 7.4, gd, 1.4) + loz(0, 11.5, 4.4, bd, 1.1) + `<circle cx="0" cy="-13" r="1.7" fill="${m}"/></svg>`;
  }
  // the sleepy butter kettle: stands on its mat at 0,0, spout to the left
  function kettle() {
    return `<svg class="kettle-art" viewBox="-56 -92 104 96" aria-hidden="true"><g stroke="${O}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">` +
      `<rect class="k-mat" x="-36" y="-5" width="70" height="8" rx="3" fill="#a86c42" stroke-width="2"/>` +
      `<g class="k-body">` +
      `<path d="M-29,-28 C-41,-32 -47,-42 -51,-51 L-42,-56 C-38,-47 -32,-42 -25,-40 Z" fill="#e2b445"/>` +
      `<path d="M-20,-54 C-22,-88 20,-88 18,-54" fill="none" stroke-width="10"/><path d="M-20,-54 C-22,-88 20,-88 18,-54" fill="none" stroke="#b9794a" stroke-width="5"/>` +
      `<path d="M-33,-5 C-41,-38 -24,-60 -1,-60 C22,-60 39,-38 31,-5 Z" fill="#f5cf60"/>` +
      `<ellipse cx="-1" cy="-58" rx="17" ry="5.5" fill="#f5cf60"/><circle cx="-1" cy="-67" r="5.5" fill="#ae4650"/>` +
      `<g fill="none" stroke-width="2.2"><path d="M-16,-33 q4,-5 8,0 M6,-33 q4,-5 8,0 M-5,-26 q4,4 8,0"/></g>` +
      `<g stroke="none" fill="#ffb0c0"><ellipse cx="-20" cy="-25" rx="6" ry="4"/><ellipse cx="18" cy="-25" rx="6" ry="4"/></g>` +
      `</g></g></svg>`;
  }
  // a house steam curl: a cream tube with the brown outline
  const steam = () => `<svg class="steam" viewBox="0 0 16 26" aria-hidden="true"><path d="M8,24 C2,19 13,14 8,9 C5,6 7,3 9,2" fill="none" stroke="${O}" stroke-width="5.4" stroke-linecap="round"/><path d="M8,24 C2,19 13,14 8,9 C5,6 7,3 9,2" fill="none" stroke="#fffdf8" stroke-width="2.6" stroke-linecap="round"/></svg>`;
  // the wooden scoop with a little heap of leaves
  const spoon = (leafCol) => `<svg class="spoon" viewBox="-22 -14 44 28" aria-hidden="true"><g stroke="${O}" stroke-linejoin="round" stroke-linecap="round"><path d="M-2,2 L18,-8" stroke-width="6"/><path d="M-2,2 L18,-8" stroke="#c99468" stroke-width="2.6"/><path d="M-18,0 C-18,10 2,10 2,0 Z" fill="#c99468" stroke-width="1.8"/><path d="M-15,0 C-13,-8 -3,-8 -1,0 Z" fill="${leafCol || "#5f8a4e"}" stroke-width="1.5"/></g></svg>`;
  // small pictures that drift up at closing time (the label pictures)
  const mote = (m) => `<svg class="mote" viewBox="-13 -13 26 26" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">${(MOTIF[m] || MOTIF.leaf)()}</g></svg>`;
  // a tiny cup for the "cups served" row: state is "todo", "now" or "done"
  function pip(state) {
    const fill = state === "done" ? "#a7c48c" : state === "now" ? "#ecc24e" : "#fffaf3", line = state === "todo" ? "#d6c08f" : O;
    return `<svg class="pip ${state}" viewBox="0 0 18 18" aria-hidden="true"><g stroke="${line}" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"><path d="M13.2,7.2 c3.4,-.6 3.6,4 -.8,4.2" fill="none"/><path d="M3,5 H13.4 C13.4,11.2 11.4,14 8.2,14 C5,14 3,11.2 3,5Z" fill="${fill}"/><path d="M2.4,16 H14" fill="none"/></g></svg>`;
  }
  // the three brew steps, drawn small
  const STEP = {
    scoop: `<svg viewBox="0 0 24 24" aria-hidden="true"><g stroke="${O}" stroke-linejoin="round" stroke-linecap="round"><path d="M12,13 L20,7" stroke-width="4.6"/><path d="M12,13 L20,7" stroke="#c99468" stroke-width="1.8"/><path d="M3.4,12 C3.4,19 13.4,19 13.4,12 Z" fill="#c99468" stroke-width="1.6"/><path d="M5.4,12 C6.4,7.6 10.4,7.6 11.4,12 Z" fill="#7fa567" stroke-width="1.4"/></g></svg>`,
    pour: `<svg viewBox="0 0 24 24" aria-hidden="true"><g stroke="${O}" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.6"><path d="M8,5 C8,2.6 16,2.6 16.6,5 L18.4,11 H6.6Z" fill="#f5cf60" transform="rotate(-22 12 8)"/><path d="M6.4,10.4 l-3.4,2.4" transform="rotate(-22 12 8)"/><path d="M6,14.6 c-2.2,3 -2.2,6 0,6 c2.2,0 2.2,-3 0,-6Z" fill="#8fb8ea" stroke-width="1.4"/><path d="M12.4,17 c-1.5,2.1 -1.5,4.2 0,4.2 c1.5,0 1.5,-2.1 0,-4.2Z" fill="#8fb8ea" stroke-width="1.3"/></g></svg>`,
    steep: `<svg viewBox="0 0 24 24" aria-hidden="true"><g stroke="${O}" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.6"><path d="M5,11.4 H19 C19,18 16.2,20.6 12,20.6 C7.8,20.6 5,18 5,11.4Z" fill="#fffdf8"/><path d="M9.4,8.4 c-2.2,-2.2 2.2,-3 0,-5.4 M14.6,8.4 c-2.2,-2.2 2.2,-3 0,-5.4" fill="none" stroke-width="1.5"/></g></svg>`,
  };
  // the shop door, for "back to the shop front"
  const door = () => `<svg viewBox="0 0 24 24" aria-hidden="true"><g stroke="${O}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><path d="M5.4,21 V5.6 C5.4,3.8 18.6,3.8 18.6,5.6 V21 Z" fill="#3f7758"/><path d="M8.4,11 V7.6 C8.4,6.6 15.6,6.6 15.6,7.6 V11 Z" fill="#fffdf8" stroke-width="1.3"/><circle cx="15.4" cy="14.6" r="1.1" fill="#ebc452" stroke-width="1.2"/><path d="M3,21 H21" fill="none"/></g></svg>`;
  const book = () => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6.2 C9.6 4.6 6 4.4 2.6 5 V19 C6 18.4 9.6 18.6 12 20.2 C14.4 18.6 18 18.4 21.4 19 V5 C18 4.4 14.4 4.6 12 6.2 Z" fill="#fffaf3" stroke="${O}" stroke-width="1.7" stroke-linejoin="round"/><path d="M12 6.2 V20.2" stroke="${O}" stroke-width="1.4"/><path d="M5 9.4 H9.4 M5 12.4 H9.4 M14.4 9.4 H19 M14.4 12.4 H19 M14.4 15.4 H17.4" stroke="#c99468" stroke-width="1.5" stroke-linecap="round"/></svg>`;
  // quiet things for an empty shelf board when only six tins are out: a sprig in a pot, two stacked cups, the regulars' book
  const DECO = {
    plant: `<path d="M0,-22 C-2,-36 -12,-40 -16,-38 C-15,-30 -9,-24 0,-22 Z M0,-22 C2,-40 12,-46 17,-43 C16,-33 10,-25 0,-22 Z M0,-22 C-1,-34 1,-44 0,-50" fill="#8db47a" stroke="${O}" stroke-width="1.8"/><path d="M-13,-24 H13 L10,-2 C10,-0.6 9,0 8,0 H-8 C-9,0 -10,-0.6 -10,-2 Z" fill="#c9764f" stroke="${O}" stroke-width="2"/><path d="M-12.2,-17 H12.2" stroke="${O}" stroke-width="1.6" fill="none"/>`,
    cups: `<path d="M12,-12 c7,-1 7,8 -1,8" fill="none" stroke="${O}" stroke-width="2"/><path d="M-14,-16 H14 C14,-6 9,0 0,0 C-9,0 -14,-6 -14,-16 Z" fill="#fffdf8" stroke="${O}" stroke-width="2"/><path d="M-13,-10 C-5,-8 5,-8 13,-10" fill="none" stroke="#ebc452" stroke-width="2.6"/><path d="M11,-27 c7,-1 7,8 -1,8" fill="none" stroke="${O}" stroke-width="2"/><path d="M-13,-31 H13 C13,-22 9,-17 0,-17 C-9,-17 -13,-22 -13,-31 Z" fill="#fffdf8" stroke="${O}" stroke-width="2"/><path d="M-12,-25.4 C-5,-23.6 5,-23.6 12,-25.4" fill="none" stroke="#ebc452" stroke-width="2.6"/>`,
    book: `<rect x="-20" y="-12" width="40" height="12" rx="3" fill="#ae4650" stroke="${O}" stroke-width="2"/><path d="M-16,-9 H17 V-3 H-16 Z" fill="#fffdf8" stroke="${O}" stroke-width="1.3"/><rect x="-17" y="-23" width="36" height="11" rx="3" fill="#3f7758" stroke="${O}" stroke-width="2"/><path d="M-13,-20 H16 V-15 H-13 Z" fill="#fffdf8" stroke="${O}" stroke-width="1.3"/>`,
  };
  const deco = (name) => `<svg class="deco" viewBox="-34 -76 68 78" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">${DECO[name] || ""}</g></svg>`;
  // the tab icon: a blue-lidded tin
  const favicon = () => "data:image/svg+xml;charset=utf-8," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${TIN_BOX}">${tinParts({ lid: "blue", band: "blue", shape: "round", motif: "leaf", bow: 0 })}</svg>`);

  return { O, LID, dragon, ringPuff, rug, clock, stand, tin, tinPair, tinParts, TIN_BOX, cup, kettle, steam, spoon, mote, pip, STEP, door, book, deco, favicon, mix };
})();
