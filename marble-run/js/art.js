/* Marble Machine: the drawings (see README.md).
 *
 * A travelling show wagon's marble machine: brass parts on a dark calm board in a painted wagon, in a meadow, and
 * the player's own marbles. Flat fills, one #7a4e32 outline, no gradients and no shine streaks (a marble keeps its one
 * small highlight dot). Every machine part is drawn in a 88 x 92 box around (0, 0), the way a marble comes in from
 * the left or the top; game.js mirrors it for parts that face the other way and scales it to the board's cells.
 * Side doors sit at y = +10 (the marble's centre), top and bottom doors at x = 0.
 */
window.MR_ART = (() => {
  "use strict";
  const O = "#7a4e32", CREAM = "#fffaf3";
  const C = {
    board: "#563f68", boardLine: "#6a5080", wall: "#2f2140", wallLow: "#281b37",
    brass: "#ecc163", brassD: "#bf9440", brassL: "#f8e0a0",
    red: "#e0566a", redD: "#bd3f53", ruby: "#c9364f", rose: "#f4a7b3", cream: CREAM, caramel: "#f2b84b", caramelD: "#d4972d",
    glass: "#eef6f7", glassD: "#d6e8ea", wrap: "#f6e2c8", wrapD: "#d9b98f", socket: "#6a5078", socketLine: "#f7d2da",
  };
  const f1 = (n) => Math.round(n * 10) / 10;
  const PY = 10;   // the height of a side door (the marble's centre)
  const R = (x, y, w, h, fill, rx = 3, sw = 2.2, more = "") => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${rx}" fill="${fill}" stroke="${O}" stroke-width="${sw}" ${more}/>`;
  const Ci = (x, y, r, fill, sw = 2.2, more = "") => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" fill="${fill}" stroke="${O}" stroke-width="${sw}" ${more}/>`;
  const P = (d, fill, sw = 2.2, more = "") => `<path d="${d}" fill="${fill}" stroke="${O}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round" ${more}/>`;
  const L = (d, col = O, sw = 1.5) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`;
  // a pipe: the outline stroke under the fill stroke
  const pipe = (d, fill, w) => `<path d="${d}" fill="none" stroke="${O}" stroke-width="${w + 4.4}" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${fill}" stroke-width="${w}" stroke-linejoin="round"/>`;
  function quad(p0, c, p1, n = 5) { const o = []; for (let i = 1; i <= n; i++) { const t = i / n, u = 1 - t; o.push([u * u * p0[0] + 2 * u * t * c[0] + t * t * p1[0], u * u * p0[1] + 2 * u * t * c[1] + t * t * p1[1]]); } return o; }

  // ---------------------------------------------------------------- marbles (the jar collection)
  const MARBLES = [
    { id: "ruby", name: "Cherry Red", at: 0 },
    { id: "blueeye", name: "Blue Cat\u2019s\u2011Eye", at: 3 },
    { id: "jupiter", name: "Little Jupiter", at: 6 },
    { id: "greeneye", name: "Green Cat\u2019s\u2011Eye", at: 9 },
    { id: "mint", name: "Peppermint Swirl", at: 12 },
    { id: "earth", name: "Tiny Earth", at: 15 },
    { id: "sunset", name: "Sunset Bands", at: 18 },
    { id: "ringed", name: "Ringed Planet", at: 21 },
    { id: "galaxy", name: "Starry Night", at: 24 },
  ];
  // the show's plain glass marbles: every machine streams these, mixed with the special marbles in the player's jar,
  // so the stream is always colourful (Jaime, 2026-12-31)
  const GLASS = { "g-blue": ["#5b9bd5", "#4680b8"], "g-green": ["#6cc17a", "#4fa25e"], "g-sun": ["#f5c84c", "#dba92e"], "g-pink": ["#f08cb0", "#d66d93"], "g-plum": ["#a98ad8", "#8a6bbc"], "g-orange": ["#f39a5b", "#d97d3e"] };
  // the sorting colours: [the marble, the darker shade its jar lid wears]
  const COLS = { pink: ["#f08cb0", "#c9577f"], blue: ["#5b9bd5", "#2f6aa3"], sun: ["#f5c84c", "#c99516"], green: ["#6cc17a", "#3f8c4d"], plum: ["#a98ad8", "#6e4fa3"], orange: ["#f39a5b", "#c2652a"] };
  // the swirl-ribbon glass look (Jaime's pick 2026-12-31, "variant 1, swirl ribbon"): a flat fill, a pale and a deeper
  // ribbon as S-curves turned with the marble's spin, a lighter glass rim, the house outline and one cream dot, no gleam.
  // The palette is a touch richer: blue deeper so blue and purple part. Purple is a saturated violet (2026-12-31, the
  // show wagon) so it stands off the dark plum board; its jar lid is a deeper violet.
  const PAL = { pink: "#f27aa8", blue: "#3f86d6", sun: "#f8cf3a", green: "#4fb56a", plum: "#8a5cf0", orange: "#f0893e" };
  COLS.plum[1] = "#5a36c2";
  Object.keys(PAL).forEach((k) => { COLS[k][0] = PAL[k]; GLASS["g-" + k][0] = PAL[k]; });
  const SWIRL = { ruby: "#d8413f" }; Object.keys(PAL).forEach((k) => { SWIRL["g-" + k] = PAL[k]; });
  const mixC = (a, b, t) => { const p = (x) => [1, 3, 5].map((i) => parseInt(x.slice(i, i + 2), 16)); const x = p(a), y = p(b); return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, "0")).join(""); };
  let mid = 0;
  function marble(skin, spin = 0, r = 10) {
    const id = "mc" + (++mid), k = r / 9;
    if (SWIRL[skin]) {
      const c = SWIRL[skin], dk = mixC(c, "#4a2a55", 0.34), lt = mixC(c, CREAM, 0.55);
      return `<g transform="scale(${f1(k * 100) / 100})"><circle r="9" fill="${c}"/><clipPath id="${id}"><circle r="8.4"/></clipPath><g clip-path="url(#${id})"><g transform="rotate(${f1(spin)})">` +
        `<path d="M-10 4Q-5 -6 0 0Q5 6 10 -4L10 0Q5 10 0 3Q-5 -3 -10 8Z" fill="${lt}"/><path d="M-10 -3Q-5 -11 0 -5Q4 -1 10 -9L10 -6Q4 3 -1 -2Q-5 -7 -10 0Z" fill="${dk}"/></g></g>` +
        `<circle r="7.6" fill="none" stroke="${lt}" stroke-width="1.4" opacity=".85"/><circle r="9" fill="none" stroke="${O}" stroke-width="1.9"/><circle cx="-3.2" cy="-3.6" r="2.1" fill="${CREAM}"/></g>`;
    }
    let fill = "#e0574b", pat = "";
    if (GLASS[skin]) { fill = GLASS[skin][0]; pat = `<path d="M9 -2A9 9 0 0 1 -2 9A11 11 0 0 0 9 -2Z" fill="${GLASS[skin][1]}"/>`; }
    switch (skin) {
      case "blueeye": fill = "#dceff6"; pat = `<path d="M-10 1Q-4 -6 0 0Q4 6 10 -1Q4 4 0 1Q-5 -4 -10 1Z" fill="#3f7fc0"/><path d="M-6 -1Q-2 -3 0 0Q2 3 6 1" fill="none" stroke="#8cc3ec" stroke-width="1.4" stroke-linecap="round"/>`; break;
      case "greeneye": fill = "#e5f4df"; pat = `<path d="M-1 -10Q6 -4 0 0Q-6 4 1 10Q-4 4 -1 0Q4 -5 -1 -10Z" fill="#4f9a5e"/><path d="M-2 -6Q2 -3 0 0Q-2 3 2 6" fill="none" stroke="#f3d56a" stroke-width="1.4" stroke-linecap="round"/>`; break;
      case "jupiter": fill = "#f6d9b0"; pat = `<path d="M-10 -4Q0 -1 10 -5V-1Q0 3 -10 0Z" fill="#d98b5a"/><path d="M-10 3Q0 6 10 2V5Q0 9 -10 6Z" fill="#e8b07c"/><path d="M-10 -8Q0 -6 10 -9V-7Q0 -4 -10 -6Z" fill="#e8b07c"/><ellipse cx="3.5" cy="3.4" rx="2.4" ry="1.4" fill="#c4583f"/>`; break;
      case "mint": fill = "#fffaf6"; pat = [0, 120, 240].map((a) => `<path transform="rotate(${a})" d="M0 0Q6 -2 7 -8Q10 -3 6 2Q3 4 0 0Z" fill="#ef6f86"/>`).join(""); break;
      case "earth": fill = "#6fa8dc"; pat = `<path d="M-6 -7Q-1 -9 1 -5Q-1 -2 -5 -2Q-8 -3 -6 -7Z M2 1Q7 -1 8 4Q5 8 1 6Q0 3 2 1Z M-8 3Q-5 2 -4 5Q-6 7 -8 6Z" fill="#7cc46a"/>`; break;
      case "sunset": fill = "#ffd46a"; pat = `<path d="M-10 0Q0 -3 10 0V4Q0 1 -10 4Z" fill="#f39a5b"/><path d="M-10 4Q0 1 10 4V10H-10Z" fill="#e9738a"/>`; break;
      case "ringed": fill = "#c9b4ea"; pat = `<path d="M-11 2Q0 -6 11 -3L11 0Q0 -3 -11 5Z" fill="#f3d56a"/><circle cx="-3" cy="-4" r="1.6" fill="#ab92d6"/><circle cx="3" cy="5" r="1.2" fill="#ab92d6"/>`; break;
      case "galaxy": fill = "#3d4a7a"; pat = `<path d="M0 0Q5 -1 6 -5Q8 1 2 3Q-4 4 -6 -1Q-4 3 0 0Z" fill="#8d9ad6"/><circle cx="-5" cy="-5" r="1" fill="#fff"/><circle cx="5" cy="5" r="1.1" fill="#fff6c0"/><circle cx="-2" cy="6" r=".8" fill="#fff"/><circle cx="6" cy="-1" r=".7" fill="#fff"/>`; break;
    }
    const inner = pat ? `<clipPath id="${id}"><circle r="8.6"/></clipPath><g clip-path="url(#${id})"><g transform="rotate(${f1(spin)})">${pat}</g></g>` : "";
    return `<g transform="scale(${f1(k * 100) / 100})"><circle r="9" fill="${fill}"/>${inner}<circle r="9" fill="none" stroke="${O}" stroke-width="1.9"/><circle cx="-3.2" cy="-3.6" r="2.2" fill="#fff" opacity=".92"/></g>`;
  }
  // the little marble jar (the menu button and the jar sheet's header)
  function jar(skins) {
    const pos = [[-9, 12], [3, 13], [14, 10], [-4, 2], [9, 1], [-12, -4], [2, -8]];
    let m = "";
    skins.slice(0, pos.length).forEach((s, i) => { m += `<g transform="translate(${pos[i][0]} ${pos[i][1]})">${marble(s, i * 40, 6)}</g>`; });
    const body = "M-18 -16H18V16Q18 23 11 23H-11Q-18 23 -18 16Z";
    return `<g>${P(body, C.glass)}${m}${P(body, "none")}${R(-21, -24, 42, 9, C.red, 4)}${[-12, -4, 4, 12].map((x) => Ci(x, -19.5, 1.6, CREAM, 0)).join("")}</g>`;
  }

  // ---------------------------------------------------------------- little sweets
  const wrapped = (x, y, c, cd) => P(`M${x - 8} ${y}L${x - 15} ${y - 5}V${y + 5}Z`, c, 1.8) + P(`M${x + 8} ${y}L${x + 15} ${y - 5}V${y + 5}Z`, c, 1.8) +
    `<ellipse cx="${x}" cy="${y}" rx="9" ry="6.5" fill="${c}" stroke="${O}" stroke-width="2"/><path d="M${x + 2} ${y - 5}Q${x + 7} ${y} ${x + 3} ${y + 5}" stroke="${cd}" stroke-width="2.4" fill="none"/>`;
  // a plain brass rail held by small ruby clamps (2026-12-31: replaces the candy-cane rails; no stripes)
  const clamp = ([x, y]) => `<rect x="${f1(x - 3.5)}" y="${f1(y - 7.5)}" width="7" height="15" rx="2.5" fill="${C.ruby}" stroke="${O}" stroke-width="1.8"/>` + `<circle cx="${f1(x)}" cy="${f1(y)}" r="1.5" fill="${C.brassL}"/>`;
  // the rail runs on the marbles' line (y = PY), so it meets the pipe ends of the parts beside it exactly
  const rail = (d, clamps = [], w = 10) => `<path d="${d}" fill="none" stroke="${O}" stroke-width="${w + 4.4}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${C.brass}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>` + clamps.map(clamp).join("");
  const stick = (d) => `<path d="${d}" stroke="${O}" stroke-width="6.4" stroke-linecap="round" fill="none"/><path d="${d}" stroke="${CREAM}" stroke-width="3" stroke-linecap="round" fill="none"/>`;
  const leg = (d) => `<path d="${d}" stroke="${O}" stroke-width="6" stroke-linecap="round" fill="none"/><path d="${d}" stroke="${C.brassD}" stroke-width="2.6" stroke-linecap="round" fill="none"/>`;
  const collar = (x, y, vert) => (vert ? R(x - 11.5, y - 3.5, 23, 7, C.brassL, 2, 2) : R(x - 3.5, y - 11.5, 7, 23, C.brassL, 2, 2));

  // ---------------------------------------------------------------- the machine parts
  // Each takes the way in (W or N) and out (E or S) and returns { svg, route }: route is the marble's path through it.
  const PARTS = {
    // the brass horn every marble pours out of (out to the right): a wide bell mouth heaped with marbles, a neck and a
    // bend into the machine (the show wagon, 2026-12-31: replaces the big sweet jar)
    hop() {
      let s = pipe("M0 -8V0Q0 10 10 10H46", C.brass, 18) + collar(30, 10) + L("M16 4V16", C.brassD, 1.5);
      s += P("M-34 -34Q-14 -28 -9 -6H9Q14 -28 34 -34Z", C.brass, 2.6) + `<path d="M18 -31Q11 -24 8 -8H4Q7 -24 14 -31Z" fill="${C.brassD}"/>` + R(-11, -10, 22, 7, C.brassL, 2, 2);
      s += `<ellipse cx="0" cy="-34" rx="35" ry="8" fill="${C.brassL}" stroke="${O}" stroke-width="2.6"/><ellipse cx="0" cy="-34" rx="28" ry="5" fill="#8a5a2e" stroke="${O}" stroke-width="1.8"/>`;
      return { svg: s, route: [[0, -22], [0, 0], ...quad([0, 0], [0, PY], [10, PY], 4), [44, PY]] };
    },
    // a brass rail on legs: the marble rolls along the top (left to right)
    cane() {
      let s = leg("M-26 15V40M26 15V40") + R(-33, 38, 14, 6, C.brassL, 2, 1.8) + R(19, 38, 14, 6, C.brassL, 2, 1.8);
      s += rail("M-48 10H48", [[-26, 10], [26, 10]]);
      return { svg: s, route: [[-44, PY], [46, PY]] };
    },
    // a hanging swirl lollipop the marbles brush past, then a sweet-wrapper funnel down (left in, down out)
    lolly() {
      let s = stick("M0 -46V-16");
      s += Ci(0, -17, 20, C.rose, 2.4) + `<path d="M0 -17m-4 0a4 4 0 1 1 4 4a9 9 0 1 1 -9 -9a13 13 0 1 1 13 13" fill="none" stroke="${CREAM}" stroke-width="4.4" stroke-linecap="round"/>` + Ci(0, -17, 20, "none", 2.4);
      s += rail("M-48 10H-15", [[-32, 10]]);
      s += pipe("M0 32V48", C.brass, 16) + P("M-17 16H17L7 34H-7Z", C.wrap) + `<path d="M8 17H15L6 32H2Z" fill="${C.wrapD}"/>` + P("M-17 16H17L7 34H-7Z", "none") + L("M-10 22H10", C.wrapD, 1.4);
      return { svg: s, route: [[-44, PY], [-14, PY], [-4, 18], [0, 30], [0, 46]] };
    },
    // a glass tube straight down (top in, bottom out), with brass collars
    stick() {
      let s = `<rect x="-12" y="-46" width="24" height="92" fill="${C.glass}"/><rect x="4" y="-46" width="8" height="92" fill="${C.glassD}"/>` + L("M-12 -46V46M12 -46V46", O, 2.2);
      s += collar(0, -36, true) + collar(0, 0, true) + collar(0, 36, true);
      return { svg: s, route: [[0, -46], [0, 46]] };
    },
    // a brass elbow pipe (top in, out to the side), with a little valve wheel
    elbow() {
      let s = pipe("M0 -48V-2Q0 10 12 10H48", C.brass, 19) + L("M-5 -46V-4Q-5 4 2 6", C.brassD, 3);
      s += collar(0, -34, true) + collar(32, 10);
      s += L("M-12 -16H-20", O, 2.2) + Ci(-24, -16, 8, C.red, 2.2) + L("M-24 -22V-10M-30 -16H-18", CREAM, 1.8) + Ci(-24, -16, 2.2, C.brassL, 1.4);
      return { svg: s, route: [[0, -46], [0, -2], ...quad([0, -2], [0, PY], [12, PY], 4), [44, PY]] };
    },
    // GAP: the gumball machine. Top in; out left, down or right. Its crank handle points where the marbles go.
    gum(inS, outS) {
      // a proper gumball machine (glow-up 2026-12-31): a round glass globe under a brass cap with a ball finial beside
      // the inlet, coloured gumballs inside, a shapely cherry pedestal with a brass coin plate, and a chunky crank whose
      // handle points the way the marbles come out
      const side = outS === "E", sk = Array.isArray(skins) && skins.length ? skins : ["g-pink", "g-blue", "g-sun", "g-green", "ruby", "g-plum", "g-orange", "g-sun", "g-pink", "g-green"];
      let s = side ? pipe("M14 10H48", C.brass, 18) + collar(36, 10) : pipe("M0 30V48", C.brass, 18) + collar(0, 41, true);
      s += pipe("M0 -48V-38", C.brass, 14);
      const gid = "gg" + (++mid);
      s += `<clipPath id="${gid}"><circle cx="0" cy="-12" r="21.5"/></clipPath>` + Ci(0, -12, 23, C.glass, 2.6);
      s += `<g clip-path="url(#${gid})">` + [[-12, 4, COLS.pink[0]], [0, 6, COLS.blue[0]], [12, 4, COLS.sun[0]], [-17, -6, COLS.green[0]], [-6, -4, C.red], [6, -5, COLS.plum[0]], [17, -7, COLS.orange[0]], [-11, -15, COLS.sun[0]], [1, -16, COLS.pink[0]], [12, -17, COLS.green[0]]].map(([x, y, c]) => Ci(x, y, 5.6, c, 1.5)).join("") + `</g>`;
      s += `<path d="M13 -28A21 21 0 0 1 20 -14" fill="none" stroke="${C.glassD}" stroke-width="3" stroke-linecap="round"/>` + Ci(0, -12, 23, "none", 2.6);
      s += P("M-15 -31Q-15 -40 0 -40Q15 -40 15 -31Z", C.brass, 2.4) + R(-17, -33, 34, 5, C.brassL, 2.5, 2) + Ci(13, -42, 3.6, C.brassL, 1.8);
      s += P("M-14 9Q-14 6 -11 6H11Q14 6 14 9L20 30Q21 34 17 34H-17Q-21 34 -20 30Z", C.red, 2.4) + `<path d="M8 8L12 8L17 31L12 31Z" fill="${C.redD}"/>`;
      s += R(-8, 10, 16, 7.5, C.brassL, 2.5, 1.7) + `<rect x="-4.5" y="12.6" width="9" height="2.4" rx="1.2" fill="${O}"/>` + [-11, 11].map((x) => Ci(x, 25, 1.9, CREAM, 0)).join("");
      s += P("M-14 9Q-14 6 -11 6H11Q14 6 14 9L20 30Q21 34 17 34H-17Q-21 34 -20 30Z", "none", 2.4) + R(-22, 31, 44, 6, C.brassD, 3, 2);
      s += `<g class="crank" transform="translate(0 24) rotate(${side ? 0 : 90})">${R(0, -3.2, 16, 6.4, CREAM, 3, 2)}${Ci(17, 0, 5, C.cream, 2)}</g>` + Ci(0, 24, 6.2, C.brass, 2.2) + Ci(0, 24, 2, O, 0);
      return { svg: s, route: side ? [[0, -46], [0, -34], [-6, -24], [4, -12], [-2, 2], [12, PY], [44, PY]] : [[0, -46], [0, -34], [-6, -24], [4, -12], [-2, 2], [0, 46]] };
    },
    // a sorter drum (top in): marbles of its colour roll out the side (right, before mirroring), every other colour
    // drops straight through. The drum's big window and its side spout show the colour; the bottom spout is plain brass.
    sorter(inS, outS, colour) {
      const col = COLS[colour] || COLS.pink, down = outS === "S";
      let s = pipe("M0 -48V-26", C.brass, 15) + pipe("M0 22V48", C.brass, 16) + collar(0, 40, true);
      s += pipe("M18 10H48", col[0], 16) + collar(38, 10);
      s += Ci(0, -2, 27, C.brass, 2.6) + `<path d="M-19 -21A27 27 0 0 1 19 -21" fill="none" stroke="${C.brassL}" stroke-width="3"/>`;
      [0, 60, 120, 180, 240, 300].forEach((a) => { const t = (a * Math.PI) / 180; s += Ci(f1(22 * Math.cos(t)), f1(-2 + 22 * Math.sin(t)), 1.8, C.brassD, 0); });
      s += Ci(0, -2, 16.5, col[0], 2.4) + Ci(0, -2, 9.5, CREAM, 2) + Ci(0, -2, 5, col[1], 1.6);
      // the diverter flap: a solid brass flap on a clear pivot
      s += P("M25 -7L39 -13Q43 -12 42 -8L28 2Z", C.brass, 2.2) + L("M29 -4L39 -9", C.brassD, 1.4) + Ci(27, -3, 3, C.brassD, 1.6) + Ci(27, -3, 1.1, O, 0);
      return { svg: s, route: down ? [[0, -46], [0, -28], [-3, -12], [0, 4], [0, 46]] : [[0, -46], [0, -28], [4, -10], [14, PY], [44, PY]] };
    },
    // GAP: the caramel chute with its tipping kettle. Side in; across, or down through the gate.
    trough(inS, outS) {
      const drop = outS === "S", x1 = drop ? 14 : 48;
      let s = leg(`M-30 26V44M${drop ? -4 : 30} 26V44`);
      if (drop) s += pipe("M0 22V48", C.brass, 16);
      s += `<path d="M-8 -14Q-6 -4 -8 4" stroke="${O}" stroke-width="7.4" fill="none" stroke-linecap="round"/><path d="M-8 -14Q-6 -4 -8 4" stroke="${C.caramel}" stroke-width="3.6" fill="none" stroke-linecap="round"/>`;
      s += `<g class="kettle" transform="rotate(-24 -20 -28)">${P("M-40 -40H0V-24Q0 -12 -12 -12H-28Q-40 -12 -40 -24Z", C.brass)}<rect x="-38" y="-38" width="36" height="5" fill="${C.brassD}"/>${P("M0 -34L10 -38L10 -33L0 -28Z", C.brass, 2)}${R(-44, -44, 48, 6, C.brassL, 3, 2.2)}${L("M-36 -22H-6", C.brassD, 1.5)}</g>`;
      s += `<path d="M-48 0V24H${x1}V0" fill="${C.brass}" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>`;
      s += `<path d="M-47 13Q-30 11 -16 14Q0 17 ${x1 - 1} 13V23H-47Z" fill="${C.caramel}"/>` + L("M-40 16Q-30 14 -20 16", C.caramelD, 1.6);
      s += `<path d="M-48 0V24H${x1}V0" fill="none" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>` + L(`M-48 4H${x1}`, C.brassD, 1.4);
      if (drop) s += `<rect x="-9" y="13" width="18" height="12" fill="${C.board}"/>` + R(14, -12, 5, 36, CREAM, 2, 2) + P("M19 -12H32L28 -6L32 0H19Z", C.red, 2);
      else s += P("M16 24Q16 33 19 33Q22 33 22 24", C.caramel, 1.8);
      return { svg: s, route: drop ? [[-44, PY], [-6, PY], [0, 18], [0, 46]] : [[-44, PY], [46, PY]] };
    },
  };
  // a part facing any way: parts are drawn coming in from the left or the top; the others are mirrored
  function part(kind, inS, outS, extra) {
    let mir = false, i = inS, o = outS;
    if (kind === "sorter") { mir = extra.side === "W"; if (o === "W") o = "E"; }
    else if (i === "E" || (i === "N" && o === "W")) { mir = true; i = i === "E" ? "W" : i; o = o === "W" ? "E" : o; }
    const p = PARTS[kind](i, o, extra && extra.colour);
    return { svg: mir ? `<g transform="scale(-1 1)">${p.svg}</g>` : p.svg, route: mir ? p.route.map(([x, y]) => [-x, y]) : p.route };
  }
  // where the marbles heap up in the horn's mouth (for the hopper's own drawing, before mirroring)
  const HEAP = [[-20, -36], [-7, -37], [6, -37], [19, -36], [-13, -45], [0, -46], [13, -45]];

  // ---------------------------------------------------------------- the travelling show wagon (2026-12-31)
  // The machine is built into the open side of a painted fairground wagon (Jaime's pick, "Cream & cherry"): an ivory
  // painted body (no wood grain) with thin gold pinstripe panels and gold scrollwork at the corners, a cherry awning
  // with cream and cherry scallops, a row of small warm marquee bulbs, a brass-and-glass carnival lamp at each corner
  // (not paper), strings of little pennants, a painted name plate, and two big spoked wheels. The board inside is a dark
  // calm plum so every marble colour stands out. The meadow at dusk around it is the page's backdrop (game.js).
  const W = {
    body: "#f6e6cc", bodyD: "#efd9b8", trim: "#c8424f", gold: "#e2b65c", goldD: "#c4973f", board: "#3d2b4f", boardLine: "#4d3a61",
    socket: "#4a3760", socketLine: "#f3d2da", band: "#c8424f", scA: "#c8424f", scB: "#fff4e0", wheel: "#c8424f", hub: "#f6e6cc",
    shadow: "#241830", lamp: "#ffe3a0", bulb: "#ffe9b0", flags: ["#c8424f", "#e2b65c", "#fff4e0"],
    sky: ["#a996cf", "#cdb8df", "#f4cdb6"], far: "#b3a3cc", tent: "#c6b1d3", grass: ["#a2c277", "#8daf62"], tuft: "#6f974d", star: "#fff3c8",
  };
  C.board = W.board; C.boardLine = W.boardLine; C.socket = W.socket; C.socketLine = W.socketLine;
  function wheel(x, y, r) {
    let s = "";
    for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4 + 0.2; s += `M${f1(x)} ${f1(y)}L${f1(x + Math.cos(a) * (r - 6))} ${f1(y + Math.sin(a) * (r - 6))}`; }
    return Ci(x, y, r, W.wheel, 3) + Ci(x, y, r - 6, W.hub, 2) + `<path d="${s}" stroke="${O}" stroke-width="4.4" stroke-linecap="round"/><path d="${s}" stroke="${W.gold}" stroke-width="1.8" stroke-linecap="round"/>` + Ci(x, y, 8, C.brass, 2.4) + Ci(x, y, 2.4, O, 0);
  }
  // a small carnival lamp: a brass cap and base around a round glass globe with a warm light (no paper)
  function lamp(x, y) {
    return L(`M${x} ${y}V${y + 7}`, O, 2.4) + P(`M${x - 6} ${y + 12}L${x - 3} ${y + 7}H${x + 3}L${x + 6} ${y + 12}Z`, C.brass, 2) +
      Ci(x, y + 20, 8.5, W.lamp, 2.2) + Ci(x, y + 20, 3.4, "#fff6d6", 0) + R(x - 5.5, y + 27, 11, 5, C.brassD, 2, 2) + Ci(x, y + 35, 2, C.brass, 1.6);
  }
  // the same lamp standing on a short brass post (its base at y)
  function standLamp(x, y) {
    return R(x - 7, y - 4, 14, 5, C.brassD, 2, 2) + R(x - 2.5, y - 12, 5, 9, C.brass, 2, 1.8) + R(x - 6, y - 16, 12, 5, C.brassD, 2, 2) +
      Ci(x, y - 25, 9, W.lamp, 2.2) + Ci(x, y - 25, 3.6, "#fff6d6", 0) + P(`M${x - 7} ${y - 32}L${x - 3} ${y - 37}H${x + 3}L${x + 7} ${y - 32}Z`, C.brass, 2) + Ci(x, y - 39, 2.2, C.brass, 1.6);
  }
  // gold scrollwork: a flat curl with a leaf, drawn for the top-left corner and mirrored (sx, sy = 1 or -1)
  function scroll(x, y, sx, sy, k = 1) {
    const d = "M0 0C12 0 20 7 20 16C20 23 14 27 9 24C5 22 6 15 11 15M0 0C0 12 7 20 16 20", inner = "M5 3C12 4 16 9 16 15M3 5C4 12 8 16 14 17";
    return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${sx * k} ${sy * k})"><path d="${d}" fill="none" stroke="${O}" stroke-width="5" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${W.gold}" stroke-width="2.6" stroke-linecap="round"/>` +
      `<path d="${inner}" fill="none" stroke="${O}" stroke-width="3.4" stroke-linecap="round"/><path d="${inner}" fill="none" stroke="${W.gold}" stroke-width="1.5" stroke-linecap="round"/>` + P("M1 1Q9 2 10 8Q3 8 1 1Z", W.gold, 1.6) + `</g>`;
  }
  // a string of little pennants from a to b, sagging
  function flags(a, b, n, sag) {
    const c = [(a[0] + b[0]) / 2 + sag[0], (a[1] + b[1]) / 2 + sag[1]], pt = (t) => [(1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0], (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1]];
    let s = L(`M${f1(a[0])} ${f1(a[1])}Q${f1(c[0])} ${f1(c[1])} ${f1(b[0])} ${f1(b[1])}`, O, 1.6);
    for (let k = 1; k <= n; k++) {
      const p = pt((k - 0.2) / (n + 0.6)), q = pt((k + 0.45) / (n + 0.6)), dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, fl = ny < 0 ? -1 : 1;
      s += P(`M${f1(p[0])} ${f1(p[1])}L${f1(q[0])} ${f1(q[1])}L${f1((p[0] + q[0]) / 2 + nx * fl * 13)} ${f1((p[1] + q[1]) / 2 + ny * fl * 13)}Z`, W.flags[k % 3], 1.6);
    }
    return s;
  }
  // grass tufts and tiny flowers in the meadow around a wheel
  function tufts(x, y) {
    let s = "";
    [[-46, 1], [42, 0], [56, 2]].forEach(([dx, dy], k) => { const X = x + dx, Y = y + dy; s += P(`M${X - 10} ${Y}Q${X - 9} ${Y - 9} ${X - 7} ${Y - 14}Q${X - 4} ${Y - 7} ${X - 2} ${Y - 5}Q${X - 1} ${Y - 13} ${X + 1} ${Y - 19}Q${X + 3} ${Y - 10} ${X + 4} ${Y - 6}Q${X + 6} ${Y - 11} ${X + 9} ${Y - 14}Q${X + 9} ${Y - 7} ${X + 10} ${Y}Z`, W.tuft, 1.6); if (k % 2) s += L(`M${X + 13} ${Y}V${Y - 13}`, "#5e8a4f", 1.6) + [0, 72, 144, 216, 288].map((a) => Ci(X + 13 + 3.4 * Math.cos(a * Math.PI / 180), Y - 15 + 3.4 * Math.sin(a * Math.PI / 180), 2.6, CREAM, 1.2)).join("") + Ci(X + 13, Y - 15, 2, "#f2b84b", 1); });
    return s;
  }
  // the wagon around the board (w wide); the board's dark panel runs down behind the jars to the sill
  const BASE = 22;   // the painted panel below the sill, where the name plate sits
  const GROUND = 52;   // from the wagon's bottom down to the ground the wheels stand on
  function wagon(w, H, sill) {
    let s = "";
    // full wheels standing on the ground (the dirt track is the page's backdrop), each on a flat shadow
    const bot = H + BASE, wr = 28, gy = bot + GROUND, wy = gy - wr;
    [w * 0.2, w * 0.8].forEach((x) => { s += `<ellipse cx="${f1(x)}" cy="${gy}" rx="${wr + 8}" ry="5" fill="${W.tuft}"/>` + R(x - 5, bot - 8, 10, wy - bot + 8, C.brassD, 3, 2) + wheel(x, wy, wr) + tufts(x, gy); });
    s += `<rect x="-6" y="-1" width="${w + 12}" height="${bot + 6}" rx="18" fill="${W.shadow}" opacity=".35"/>` + R(-6, -6, w + 12, bot + 6, W.body, 18, 3);
    s += `<rect x="0" y="0" width="${w}" height="${bot - 6}" rx="13" fill="none" stroke="${W.gold}" stroke-width="1.8"/>`;
    s += R(11, 11, w - 22, sill - 11, W.board, 12, 2.4) + `<rect x="17" y="17" width="${w - 34}" height="${sill - 23}" rx="8" fill="none" stroke="${W.boardLine}" stroke-width="1.6"/>`;
    // the lower panel: two painted side panels with gold pinstripes, and the name plate in the middle
    const py = sill + 6, ph = bot - sill - 14, nw = Math.min(190, w * 0.46), nx = w / 2 - nw / 2, side = nx - 30;
    // each side panel: a painted motif of three marbles on a little brass rail
    [20, w - 20 - side].forEach((x, q) => {
      const cx = x + side / 2, ry = py + ph - 5;
      s += R(x, py, side, ph, W.bodyD, 5, 1.8) + `<rect x="${f1(x + 4)}" y="${f1(py + 4)}" width="${f1(side - 8)}" height="${f1(ph - 8)}" rx="3" fill="none" stroke="${W.gold}" stroke-width="1.4"/>`;
      s += `<path d="M${f1(cx - 30)} ${f1(ry)}H${f1(cx + 30)}" stroke="${O}" stroke-width="5" stroke-linecap="round"/><path d="M${f1(cx - 30)} ${f1(ry)}H${f1(cx + 30)}" stroke="${C.brass}" stroke-width="2.4" stroke-linecap="round"/>`;
      (q ? ["g-sun", "g-blue", "g-pink"] : ["g-pink", "g-green", "g-plum"]).forEach((sk, i) => { s += `<g transform="translate(${f1(cx + (i - 1) * 17)} ${f1(ry - 7.5)})">${marble(sk, i * 60, 7.2)}</g>`; });
    });
    s += R(nx, py - 2, nw, ph + 4, W.gold, 7, 2.2) + R(nx + 4, py + 2, nw - 8, ph - 4, "#fff4e0", 5, 1.6) +
      `<text x="${w / 2}" y="${f1(py + ph / 2 + 6.5)}" text-anchor="middle" font-family="Fredoka, sans-serif" font-size="18" font-weight="600" fill="${W.trim}">The Marble Show</text>`;
    s += scroll(-1, bot - 5, 1, -1, 1.25) + scroll(w + 1, bot - 5, -1, -1, 1.25) + scroll(nx - 4, py + ph / 2 - 7, -1, 1, 0.8) + scroll(nx + nw + 4, py + ph / 2 - 7, 1, 1, 0.8);
    // the awning: a band with marquee bulbs, a row of scallops over the top of the board, a lamp at each corner and a
    // string of pennants down each side
    const x0 = -16, x1 = w + 16, m = Math.round((x1 - x0) / 38), sw = (x1 - x0) / m;
    // a peaked cornice over the band with a gold trim line, a turned brass finial at the peak, a carnival lamp
    // standing on each end, and a string of pennants from the finial down to each lamp
    const pk = w / 2;
    s += P(`M${x0} -30Q${x0} -46 ${x0 + 14} -47L${pk - 46} -50Q${pk} -72 ${pk + 46} -50L${x1 - 14} -47Q${x1} -46 ${x1} -30Z`, W.band, 3) +
      L(`M${x0 + 8} -40Q${x0 + 9} -42 ${x0 + 16} -42L${pk - 44} -45Q${pk} -64 ${pk + 44} -45L${x1 - 16} -42Q${x1 - 9} -42 ${x1 - 8} -40`, W.gold, 2);
    const fin = [pk, -76];
    s += flags([x0 + 10, -70], fin, 6, [0, 14]) + flags([x1 - 10, -70], fin, 6, [0, 14]);
    s += R(pk - 9, -64, 18, 6, C.brassD, 2.5, 2) + `<ellipse cx="${pk}" cy="-69" rx="6.5" ry="5" fill="${C.brass}" stroke="${O}" stroke-width="2"/>` + R(pk - 2.5, -79, 5, 8, C.brass, 2, 1.8) + Ci(pk, -84, 5.5, C.brass, 2.2);
    s += standLamp(x0 + 10, -46) + standLamp(x1 - 10, -46);
    s += R(x0, -38, x1 - x0, 26, W.band, 9, 3);
    for (let k = 0; k < m; k++) s += `<path d="M${f1(x0 + k * sw)} -14a${f1(sw / 2)} ${f1(sw / 2.2)} 0 0 0 ${f1(sw)} 0Z" fill="${k % 2 ? W.scB : W.scA}" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/>`;
    // twelve warm marquee bulbs, each on a flat pale halo
    for (let k = 0; k < 12; k++) { const bx = x0 + 16 + (k * (x1 - x0 - 32)) / 11; s += `<ellipse cx="${f1(bx)}" cy="-25" rx="9" ry="7.5" fill="#fff4e0" opacity=".55"/>` + Ci(bx, -25, 4.8, W.bulb, 1.8); }
    return s;
  }
  // the red pennant on the title sign
  const pennant = () => L("M-7 11V-10", O, 2.6) + P("M-6 -10L10 -5L-6 1Z", "#e0566a", 2.2) + Ci(-7, -11, 2.2, C.brass, 1.4);

  // ---------------------------------------------------------------- the board, the gap sockets, the jars
  function frame(w, h) {
    return `<rect x="2" y="5" width="${w - 4}" height="${h - 4}" rx="20" fill="#1a1126"/>` + R(2, 2, w - 4, h - 4, C.brass, 20, 3) +
      `<rect x="${w - 22}" y="6" width="12" height="${h - 12}" rx="6" fill="${C.brassD}" opacity=".45"/>` +
      R(11, 11, w - 22, h - 22, C.board, 13, 2.4) + `<rect x="17" y="17" width="${w - 34}" height="${h - 34}" rx="9" fill="none" stroke="${C.boardLine}" stroke-width="1.6"/>` +
      [[7, 7], [w - 7, 7], [7, h - 7], [w - 7, h - 7]].map(([x, y]) => Ci(x, y, 2.6, C.brassD, 1.2)).join("");
  }
  // a gap: the plate the turnable part sits on (glow = the one where the marbles get stuck)
  function socket(x, y, u, glow) {
    const h = u / 2 - 3;
    let s = "";
    if (glow) s += `<rect class="glow" x="${f1(x - h - 6)}" y="${f1(y - h - 6)}" width="${f1(2 * h + 12)}" height="${f1(2 * h + 12)}" rx="20" fill="none" stroke="#ffd27a" stroke-width="10" opacity=".4"/><rect class="glow" x="${f1(x - h - 4)}" y="${f1(y - h - 4)}" width="${f1(2 * h + 8)}" height="${f1(2 * h + 8)}" rx="18" fill="none" stroke="#ffd27a" stroke-width="3.4"/>`;
    // a slightly lighter plum plate with a thin brass rim and a rivet in each corner (2026-12-31: replaces the dashes)
    s += `<rect x="${f1(x - h)}" y="${f1(y - h)}" width="${f1(2 * h)}" height="${f1(2 * h)}" rx="15" fill="${C.socket}" stroke="${O}" stroke-width="3.6"/><rect x="${f1(x - h)}" y="${f1(y - h)}" width="${f1(2 * h)}" height="${f1(2 * h)}" rx="15" fill="none" stroke="${C.brass}" stroke-width="1.6"/>`;
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => { s += Ci(x + a * (h - 8), y + b * (h - 8), 2.4, C.brassD, 1.2); });
    return s;
  }
  // the little turn badge on a gap's corner
  const badge = (x, y) => `<g transform="translate(${f1(x)} ${f1(y)})">${Ci(0, 0, 10, CREAM, 2.2)}<path d="M-4.8 1.7A5.2 5.2 0 1 1 1 5.2" fill="none" stroke="${O}" stroke-width="2.1" stroke-linecap="round"/><path d="M-7.3 -1.2L-4.8 2.7L-1.5 0" fill="none" stroke="${O}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></g>`;
  // glass: a flat shaded side (the right, inside the outline) and, on a jar, one small pale curve at the top-left
  // shoulder with a dot; no gleam streaks (the house rule)
  function glassSide(body, x, top, h) {
    const id = "gs" + (++mid);
    return `<clipPath id="${id}"><path d="${body}"/></clipPath><rect x="${f1(x)}" y="${top}" width="40" height="${h + 4}" fill="${C.glassD}" clip-path="url(#${id})"/>`;
  }
  // a big jar the marbles fill: w wide, h tall, its top at y
  const JAR_W = 72, JAR_H = 74;
  // the lid wears the jar's colour, a darker shade of the marbles it wants; the rainbow jar's lid has every colour's band
  function bigJar(x, top, want) {
    const w = JAR_W, bot = top + JAR_H;
    const body = `M${x - w / 2} ${top + 14}Q${x - w / 2} ${top + 5} ${x - w / 2 + 8} ${top + 5}H${x + w / 2 - 8}Q${x + w / 2} ${top + 5} ${x + w / 2} ${top + 14}V${bot - 10}Q${x + w / 2} ${bot} ${x + w / 2 - 10} ${bot}H${x - w / 2 + 10}Q${x - w / 2} ${bot} ${x - w / 2} ${bot - 10}Z`;
    let lid;
    if (want === "rainbow") {
      const id = "rb" + (++mid), bands = ["#e0566a", COLS.orange[0], COLS.sun[0], COLS.green[0], COLS.blue[0], COLS.plum[0]];
      lid = `<clipPath id="${id}"><rect x="${x - 33}" y="${top - 8}" width="66" height="15" rx="5.5"/></clipPath><g clip-path="url(#${id})">${bands.map((c, k) => `<rect x="${f1(x - 33 + k * 11)}" y="${top - 8}" width="11.2" height="15" fill="${c}"/>`).join("")}</g>` + R(x - 33, top - 8, 66, 15, "none", 5.5, 2.4) + Ci(x, top - 0.5, 4.5, CREAM, 2);
    } else {
      const c = (COLS[want] || [C.red, C.redD])[1];
      lid = R(x - 33, top - 8, 66, 15, c, 5.5, 2.4) + [-22, -11, 0, 11, 22].map((d) => Ci(x + d, top - 0.5, 2.2, CREAM, 0)).join("");
    }
    return {
      back: `<ellipse cx="${x}" cy="${bot + 1}" rx="${w / 2 + 4}" ry="4.5" fill="${W.shadow}"/>` + P(body, C.glass) + glassSide(body, x + w / 2 - 17, top, JAR_H) +
        `<path d="M${x - w / 2 + 8} ${top + 26}Q${x - w / 2 + 8} ${top + 14} ${x - w / 2 + 19} ${top + 14}" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/><circle cx="${x - w / 2 + 8.5}" cy="${top + 33}" r="1.7" fill="#fff"/>`,
      front: P(body, "none") + `<g class="jar-lid" style="transform-origin:${x}px ${top}px">${lid}</g>`,
    };
  }
  // the spots inside a jar, from the bottom up (4 to a row, 3 rows)
  function jarSlots(x, top) {
    const bot = top + JAR_H, out = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) out.push([x - 25.5 + c * 17 + (r % 2 ? 1.6 : -1.6), bot - 12 - r * 16.4]);
    return out;
  }
  // the brass shelf the jars stand on (no wood), and a brass pressure gauge on the wall where no jar is
  // (free = [left, right])
  function ledge(w, y, free = [true, true]) {
    const gauge = (x) => { const gy = y - 30; let t = ""; for (let k = 0; k < 5; k++) { const a = Math.PI * (0.8 + k * 0.35); t += `M${f1(x + 9 * Math.cos(a))} ${f1(gy + 9 * Math.sin(a))}L${f1(x + 11.5 * Math.cos(a))} ${f1(gy + 11.5 * Math.sin(a))}`; }
      return R(x - 4, gy + 12, 8, 16, C.brassD, 2, 2) + Ci(x, gy, 16, C.brass, 2.4) + Ci(x, gy, 12, CREAM, 2) + `<path d="${t}" stroke="${O}" stroke-width="1.6" stroke-linecap="round"/>` +
        P(`M${x - 1.6} ${gy}L${f1(x + 7)} ${f1(gy - 6)}L${x + 1.6} ${gy + 1.4}Z`, C.red, 1.2) + Ci(x, gy, 2.4, C.brassD, 1.2); };
    let s = R(11, y - 1, w - 22, 8, C.brass, 3, 2.2) + L(`M15 ${y + 4}H${w - 15}`, C.brassD, 1.6);
    if (free[0]) s += gauge(40);
    if (free[1]) s += gauge(w - 40);
    return s;
  }

  // ---------------------------------------------------------------- show bits
  function star(r = 10, fill = "#ffd45e") {
    let d = ""; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.48 : r; d += (i ? "L" : "M") + f1(q * Math.cos(a)) + " " + f1(q * Math.sin(a)); }
    return `<path d="${d}Z" fill="${fill}" stroke="${O}" stroke-width="${f1(Math.max(1.4, r * 0.16))}" stroke-linejoin="round"/>`;
  }
  const sparkle = (s = 1) => `<path transform="scale(${s})" d="M0 -7L1.8 -1.8L7 0L1.8 1.8L0 7L-1.8 1.8L-7 0L-1.8 -1.8Z" fill="#fff3b0" stroke="${O}" stroke-width="1.3" stroke-linejoin="round"/>`;
  // a floor's little picture on the menu
  function floorIcon(k) {
    if (k === 1) return `<svg viewBox="-40 -50 80 90">${PARTS.gum("N", "S").svg}</svg>`;
    if (k === 2) return `<svg viewBox="-48 -50 96 80">${PARTS.trough("W", "E").svg}</svg>`;
    return `<svg viewBox="-36 -42 84 84">${PARTS.sorter("N", "E", "blue").svg}</svg>`;
  }

  return { O, C, W, BASE, GROUND, COLS, PY, MARBLES, wagon, pennant, GLASS: Object.keys(GLASS), marble, jar, part, PARTS, HEAP, frame, socket, badge, bigJar, jarSlots, JAR_W, JAR_H, ledge, wrapped, star, sparkle, floorIcon, rail };
})();
