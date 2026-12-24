/* Cozy Arcade Museum: the drawings (entrance hall, the three "very special thanks" portraits, the café's drinks and
 * treats, and the backdrops of the three rooms). The sea-friend specimens are in museum-fish.js.
 * House style: flat fills, one warm-brown outline (#7a4e32), pink cheeks (#ffb0c0), flat ochre gold for frames and
 * plaques; no gradients, gloss, blur or glow. Every id starts "mu" and is used once.
 * Exposes window.MUSEUM_ART. */
(function () {
  "use strict";
  const INK = "#7a4e32", SOFT = "#9a6e50", CREAM = "#fffdf8", CH = "#ffb0c0";
  const WOOD = "#8a5c40", WOOD2 = "#a06d4b", BRASS = "#e8c069", BRASS2 = "#cf9f45", GOLD = "#e0b04a", GOLD2 = "#b98a2c";
  const MARBLE = "#fbf6ee", VEIN = "#e4d8c6", WALL = "#f6e8cd", STONE = "#fdf3df", SKIN = "#fde0c6";
  const FONT = 'ui-rounded, "SF Pro Rounded", "Nunito", "Varela Round", "Segoe UI", system-ui, sans-serif';
  const S = (w = 2.5) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const P = (d, fill, w = 2.5) => `<path d="${d}" fill="${fill}" ${S(w)}/>`;
  const Ln = (d, col = INK, w = 1.6) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const txt = (x, y, t, size, o = {}) => `<text x="${x}" y="${y}" font-family='${FONT}' font-size="${size}" font-weight="${o.w || 900}" fill="${o.fill || INK}" text-anchor="${o.a || "middle"}"${o.ls ? ` letter-spacing="${o.ls}"` : ""}>${t}</text>`;
  const img = (url, x, y, w, o = {}) => `<image href="${url}" x="${x}" y="${y}" width="${w}" height="${o.h || w}"${o.tf ? ` transform="${o.tf}"` : ""}/>`;
  const arch = (x0, x1, top, bot) => { const r = (x1 - x0) / 2; return `M${x0},${bot} V${top + r} A${r},${r} 0 0 1 ${x1},${top + r} V${bot} Z`; };
  // a plain dark shape of whatever is inside (the hall's glimpses). #muSil is the one flat-colour filter, in museum.html.
  const sil = (inner, op) => `<g filter="url(#muSil)" opacity="${op}">${inner}</g>`;
  const BEETLE = (id) => `../beetle-match/img/beetles/${id}.svg`;

  // ================= the café table's drinks and treats (drawn about a 0,0 that sits on the table top) =================
  const steam = `<path d="M-5,-22 c-4,-5 4,-8 0,-13 M5,-23 c-4,-5 4,-8 0,-13" fill="none" stroke="${CREAM}" stroke-width="6" stroke-linecap="round"/><path d="M-5,-22 c-4,-5 4,-8 0,-13 M5,-23 c-4,-5 4,-8 0,-13" fill="none" stroke="${SOFT}" stroke-width="2" stroke-linecap="round"/>`;
  const DRINKS = [
    { name: "tea", draw: () => `<ellipse cx="0" cy="6" rx="21" ry="6" fill="${CREAM}" ${S(3)}/><path d="M13,-8 C24,-10 24,3 11,2" fill="none" ${S(3.2)}/>
      <path d="M-14,-13 H14 C14,-2 10,6 0,6 C-10,6 -14,-2 -14,-13 Z" fill="${CREAM}" ${S(3.2)}/><ellipse cx="0" cy="-13" rx="14" ry="4.2" fill="#d9a05e" ${S(3)}/>${steam}` },
    { name: "hot cocoa", draw: () => `<path d="M13,-12 C26,-14 26,4 12,2" fill="none" ${S(3.2)}/><path d="M-14,-19 H14 V2 C14,7 10,9 6,9 H-6 C-10,9 -14,7 -14,2 Z" fill="#f39a8b" ${S(3.2)}/>
      <path d="M-14,-6 H14" stroke="${CREAM}" stroke-width="3"/><ellipse cx="0" cy="-19" rx="14" ry="4.4" fill="#8a5c40" ${S(3)}/>
      <rect x="-8" y="-23.5" width="7" height="6" rx="2" fill="${CREAM}" ${S(2)}/><rect x="1" y="-22.5" width="7" height="6" rx="2" fill="${CREAM}" ${S(2)}/>${steam.replace(/-22|-23/g, "-28").replace(/-13 M/g, "-12 M")}` },
    { name: "lemonade", draw: () => `<path d="M5,-24 L11,-42" ${S(6.4)}/><path d="M5,-24 L11,-42" stroke="#f39a8b" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M-12,-26 H12 L9,9 H-9 Z" fill="${CREAM}" ${S(3.2)}/><path d="M-10.6,-14 H10.6 L8.6,6.4 H-8.6 Z" fill="#ffe08a"/>
      <circle cx="-12" cy="-25" r="7" fill="#ffe9a6" ${S(2.6)}/><path d="M-12,-25 v-6 M-12,-25 l5,3 M-12,-25 l-5,3" stroke="#e2b04a" stroke-width="1.6" stroke-linecap="round"/>
      <rect x="-5" y="-9" width="6" height="6" rx="1.5" fill="${CREAM}" opacity=".9"/><rect x="2" y="-2" width="5" height="5" rx="1.5" fill="${CREAM}" opacity=".9"/>` },
    { name: "a latte", draw: () => `<ellipse cx="0" cy="7" rx="22" ry="6" fill="${CREAM}" ${S(3)}/><path d="M15,-8 C27,-10 26,4 12,3" fill="none" ${S(3.2)}/>
      <path d="M-16,-12 H16 C16,0 11,7 0,7 C-11,7 -16,0 -16,-12 Z" fill="#bfe7e4" ${S(3.2)}/><ellipse cx="0" cy="-12" rx="16" ry="5" fill="#e3b98a" ${S(3)}/>
      <path d="M0,-9.2 C-6,-12.5 -5,-15.5 0,-13.4 C5,-15.5 6,-12.5 0,-9.2Z" fill="${CREAM}"/>` },
  ];
  const plate = (rx = 27) => `<ellipse cx="0" cy="5" rx="${rx}" ry="7.5" fill="${CREAM}" ${S(3)}/>`;
  const TREATS = [
    { name: "a croissant", draw: () => `${plate()}<path d="M-21,3 C-21,-9 -11,-17 0,-17 C11,-17 21,-9 21,3 C17,-1 13,-2 10,2 C6,-3 -6,-3 -10,2 C-13,-2 -17,-1 -21,3 Z" fill="#e8ad74" ${S(3.2)}/>
      <path d="M-9,-14 C-11,-8 -11,-3 -10,1 M0,-16 V-3 M9,-14 C11,-8 11,-3 10,1" fill="none" stroke="#c98548" stroke-width="2.4" stroke-linecap="round"/>` },
    { name: "a cookie", draw: () => `${plate()}<ellipse cx="0" cy="-4" rx="17" ry="11" fill="#e3b06a" ${S(3.2)}/>
      <circle cx="-7" cy="-7" r="2.4" fill="${WOOD}"/><circle cx="3" cy="-9" r="2.2" fill="${WOOD}"/><circle cx="8" cy="-2" r="2.4" fill="${WOOD}"/><circle cx="-2" cy="-1" r="2.2" fill="${WOOD}"/><circle cx="-10" cy="0" r="1.8" fill="${WOOD}"/>` },
    { name: "a doughnut", draw: () => `${plate()}<ellipse cx="0" cy="-4" rx="19" ry="11.5" fill="#e8ad74" ${S(3.2)}/>
      <path d="M-17,-6 C-15,-14 15,-14 17,-6 C14,-2 11,-5 8,-2 C4,1 1,-3 -3,-1 C-7,1 -10,-4 -13,-2 C-15,-1 -17,-3 -17,-6Z" fill="#8a5c40" ${S(2.6)}/>
      <ellipse cx="0" cy="-7" rx="5" ry="2.4" fill="#f6e8cd" ${S(2.2)}/>
      <path d="M-10,-9 l3,-1 M9,-9 l3,1 M-3,-12 l3,0 M5,-4.5 l2,-2" stroke="#ffe08a" stroke-width="2" stroke-linecap="round"/><path d="M-12,-5.5 l2,1 M3,-11.5 l2,-1" stroke="${CH}" stroke-width="2" stroke-linecap="round"/>` },
    { name: "a slice of cake", draw: () => `${plate()}<path d="M-17,3 V-13 L15,-9 V3 Z" fill="#fff1c9" ${S(3.2)}/><path d="M-17,-5 L15,-3" stroke="#f39a8b" stroke-width="3"/>
      <path d="M-17,-13 L15,-9 L-2,-19 Z" fill="${CREAM}" ${S(3.2)}/><circle cx="-2" cy="-17" r="4.6" fill="#e8604e" ${S(2.4)}/><path d="M-2,-21.5 q2,-3 4,-3" fill="none" stroke="#6fb878" stroke-width="2" stroke-linecap="round"/>` },
  ];

  // ================= very special thanks: three chibi portraits =================
  // Head and shoulders in a 100 x 116 box. Name plates carry the first name only.
  // Faces use the cast's own eyes (a tall dark oval on a cream oval, one small light), so the people match the friends.
  // EASY TO CHANGE: each person's `outfit` is [which outfit, main colour, trim colour]; the outfits are in OUTFITS.
  const eyes = `${[40.5, 59.5].map((x) => `<ellipse cx="${x}" cy="57.5" rx="3.5" ry="5.5" fill="#fffaf2"/><ellipse cx="${x}" cy="57.5" rx="2.4" ry="4.5" fill="${INK}"/><circle cx="${x + .8}" cy="55.4" r=".85" fill="#fff"/>`).join("")}`;
  const cheeks = `<ellipse cx="31" cy="66.5" rx="5" ry="3" fill="${CH}"/><ellipse cx="69" cy="66.5" rx="5" ry="3" fill="${CH}"/>`;
  const mouth = `<path d="M46,67 Q50,71 54,67" fill="none" ${S(2.2)}/>`;
  const brows = (col) => Ln("M36.5,48.5 Q40.5,46.6 44.5,48.2 M55.5,48.2 Q59.5,46.6 63.5,48.5", col, 1.8);
  const neck = `<path d="M43,76 V94 H57 V76Z" fill="${SKIN}" ${S(2.6)}/>`;
  const head = `<circle cx="20.5" cy="58" r="5" fill="${SKIN}" ${S(2.6)}/><circle cx="79.5" cy="58" r="5" fill="${SKIN}" ${S(2.6)}/><ellipse cx="50" cy="53" rx="30" ry="28" fill="${SKIN}" ${S(2.8)}/>`;
  const torso = (c) => `<path d="M9,122 C9,101 25,92 43,90 Q50,99 57,90 C75,92 91,101 91,122 Z" fill="${c}" ${S(2.8)}/>`;
  const hand = (x, y, r = 6.4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${SKIN}" ${S(2.4)}/>`;
  const OUTFITS = {
    // a round-neck sweater with a ribbed neckband
    crew: (c, c2) => `${torso(c)}<path d="M40.5,89.5 Q50,102 59.5,89.5 L63,92 Q50,108 37,92 Z" fill="${c2}" ${S(2.2)}/>${Ln("M44,95.5 l-1.6,3 M50,98 v3.4 M56,95.5 l1.6,3", INK, 1.2)}`,
    // a hand-knit sweater: a soft rolled collar, two cables and rib lines
    knit: (c, c2) => { const cable = (x) => Ln(`M${x - 3},99 q6,3.5 0,7 q-6,3.5 0,7 q6,3.5 0,7 M${x + 3},99 q-6,3.5 0,7 q6,3.5 0,7 q-6,3.5 0,7`, c2, 1.7) + Ln(`M${x - 7},98 V122 M${x + 7},98 V122`, c2, 1.3);
      return `${torso(c)}${cable(26)}${cable(74)}${Ln("M40,104 V122 M46,106 V122 M54,106 V122 M60,104 V122", c2, 1.3)}
        <path d="M38,91 C38,85 62,85 62,91 V95 C62,101 38,101 38,95 Z" fill="${c}" ${S(2.4)}/>${Ln("M42.5,89 V97.5 M47.5,88 V98.5 M52.5,88 V98.5 M57.5,89 V97.5", c2, 1.4)}`; },
    // a field shirt: open collar, buttons, a chest pocket and a tiny beetle pin
    explorer: (c, c2) => `${torso(c)}${Ln("M50,100 V122", c2, 1.6)}<circle cx="50" cy="106" r="1.3" fill="${INK}"/><circle cx="50" cy="114" r="1.3" fill="${INK}"/>
      <path d="M43,89.5 L50,99.5 L40,104 L34,93 Z" fill="${c}" ${S(2.2)}/><path d="M57,89.5 L50,99.5 L60,104 L66,93 Z" fill="${c}" ${S(2.2)}/>
      <path d="M19,107 H33 V118 H19 Z" fill="${c}" ${S(1.9)}/><path d="M18,106 H34 L32.5,110.5 H19.5 Z" fill="${c2}" ${S(1.8)}/><circle cx="26" cy="108.3" r="1" fill="${INK}"/>
      <g transform="translate(26 99.5)"><path d="M-3.4,-1.5 l-2,-1.6 M3.4,-1.5 l2,-1.6 M-3.6,1.5 l-2,1.6 M3.6,1.5 l2,1.6" stroke="${INK}" stroke-width="1.1" stroke-linecap="round"/><ellipse rx="3.4" ry="4.2" fill="#e8604e" ${S(1.4)}/><path d="M0,-2 V4.2" stroke="${INK}" stroke-width="1"/><circle cx="-1.6" cy="1" r=".7" fill="${INK}"/><circle cx="1.6" cy="1" r=".7" fill="${INK}"/><path d="M-3,-2 Q0,-5.4 3,-2 Z" fill="${INK}"/></g>`,
  };
  const wear = (p) => OUTFITS[p.outfit[0]](p.outfit[1], p.outfit[2]);
  // a little golden hamster, about 44 wide, sitting at 0,0
  const hamster = () => `<circle cx="-13" cy="-25" r="5.6" fill="#f0a95a" ${S(2.2)}/><circle cx="13" cy="-25" r="5.6" fill="#f0a95a" ${S(2.2)}/><circle cx="-13" cy="-25" r="2.4" fill="${CH}"/><circle cx="13" cy="-25" r="2.4" fill="${CH}"/>
    <path d="M-21,-10 C-21,-24 -11,-30 0,-30 C11,-30 21,-24 21,-10 C21,-1 12,3 0,3 C-12,3 -21,-1 -21,-10Z" fill="#f0a95a" ${S(2.4)}/>
    <path d="M-13,-8 C-13,-16 -6,-18 0,-14 C6,-18 13,-16 13,-8 C13,-1 7,2 0,2 C-7,2 -13,-1 -13,-8Z" fill="#fff4e0"/>
    <ellipse cx="-7.5" cy="-17.5" rx="2" ry="2.6" fill="${INK}"/><ellipse cx="7.5" cy="-17.5" rx="2" ry="2.6" fill="${INK}"/><circle cx="-6.8" cy="-18.5" r=".7" fill="${CREAM}"/><circle cx="8.2" cy="-18.5" r=".7" fill="${CREAM}"/>
    <ellipse cx="-12.5" cy="-11.5" rx="3.2" ry="2" fill="${CH}"/><ellipse cx="12.5" cy="-11.5" rx="3.2" ry="2" fill="${CH}"/>
    <path d="M-1.6,-13.5 H1.6 L0,-11.7Z" fill="#e58a8a" ${S(1.2)}/><path d="M0,-11.7 V-10 M-2.6,-9.3 Q-1.3,-8.2 0,-10 Q1.3,-8.2 2.6,-9.3" fill="none" ${S(1.4)}/>
    <ellipse cx="-6" cy="1" rx="3.4" ry="2.4" fill="#ffd9b8" ${S(1.8)}/><ellipse cx="6" cy="1" rx="3.4" ry="2.4" fill="#ffd9b8" ${S(1.8)}/>`;
  // a chess queen, about 26 wide and 44 tall, standing at 0,0
  const queen = () => `<path d="M-11,0 C-13,-4 -8,-6 -7,-8 C-4,-16 -5,-22 -8,-27 H8 C5,-22 4,-16 7,-8 C8,-6 13,-4 11,0 Z" fill="${CREAM}" ${S(2.4)}/>
    <path d="M-10,-27 L-12,-39 L-6,-33 L0,-42 L6,-33 L12,-39 L10,-27 Z" fill="${CREAM}" ${S(2.4)}/>
    <rect x="-10.5" y="-29.5" width="21" height="5" rx="2.5" fill="${GOLD}" ${S(2)}/><path d="M-8,-9.5 H8" stroke="${GOLD}" stroke-width="2.6" stroke-linecap="round"/>
    <circle cx="0" cy="-43.5" r="2.6" fill="${GOLD}" ${S(1.8)}/><circle cx="-12" cy="-40" r="2" fill="${GOLD}" ${S(1.6)}/><circle cx="12" cy="-40" r="2" fill="${GOLD}" ${S(1.6)}/>`;

  const PEOPLE = {
    Han: {
      mat: "#eaf2da", line: "Chief Beetle Finder and Bug Catcher. She played every single game and found every beetle.",
      outfit: ["explorer", "#cdbf8c", "#b5a56e"],   // khaki field shirt
      draw() {
        const H = "#4a342b";
        // long, straight and simple: one curtain behind, one soft fringe in front
        return `${P("M15,58 C11,22 32,9 50,9 C68,9 89,22 85,58 C86,80 88,100 90,122 H10 C12,100 14,80 15,58 Z", H, 2.8)}
          ${neck}${wear(this)}${head}
          ${P("M19.5,60 C15,28 34,13.5 50,13.5 C66,13.5 85,28 80.5,60 C80,52 78,46 75,41 C67,45 58,45.5 50,43 C42,45.5 33,45 25,41 C22,46 20,52 19.5,60 Z", H, 2.6)}
          ${brows(H)}${eyes}${cheeks}${mouth}
          <g fill="#c98a5e"><circle cx="35" cy="63" r=".9"/><circle cx="38.5" cy="64.6" r=".9"/><circle cx="42" cy="63" r=".9"/><circle cx="58" cy="63" r=".9"/><circle cx="61.5" cy="64.6" r=".9"/><circle cx="65" cy="63" r=".9"/></g>
          ${hand(62, 108)}${hand(80, 106)}${img(BEETLE("jewel"), 47, 62, 50)}`;
      },
    },
    Carley: {
      mat: "#fdeccb", line: "#1 Hamster Feeder.",
      outfit: ["knit", "#a9c9a4", "#7fa77c"],   // sage hand-knit sweater
      draw() {
        const H = "#f6cf6e", H2 = "#dba63c";
        // a soft bob to the shoulders: one shape behind, one swept fringe in front
        return `${P("M15,56 C11,22 32,9 50,9 C68,9 89,22 85,56 C88,70 88,82 84,90 C80,95 72,94 70,89 L30,89 C28,94 20,95 16,90 C12,82 12,70 15,56 Z", H, 2.8)}
          ${neck}${wear(this)}${head}
          ${P("M19.5,59 C16,27 35,13.5 50,13.5 C66,13.5 84,27 80.5,59 C79,48 73,39 63,34 C52,45 35,49 19.5,59 Z", H, 2.6)}
          ${Ln("M62,19 C58,27 52,33 44,38", H2, 1.5)}
          ${brows(H2)}${eyes}${cheeks}${mouth}
          <g transform="translate(50 112) scale(.92)">${hamster()}</g>${hand(31, 108)}${hand(69, 108)}`;
      },
    },
    Baba: {
      mat: "#dcebf7", line: "Chess Tester Extraordinaire.",
      outfit: ["crew", "#f3c98a", "#e3ad62"],   // the orange round-neck sweater
      draw() {
        const H = "#3a2c28", H2 = "#231917";
        return `${neck}${wear(this)}${head}
          ${P("M19.5,56 C17,32 29,20 42,17 C42,8 52,2 62,4 C60,8 60,12 62,15 C74,19 83,31 80.5,56 C79,48 75,42 70,38 C66,42 60,42 56,37 C52,44 44,45 40,39 C36,44 30,44 26,41 C22,45 20,50 19.5,56 Z", H, 2.6)}
          ${Ln("M47,16 C47,11 51,7 56,6 M52,18 C52,14 55,11 58,10", H2, 1.6)}
          ${brows(H)}${eyes}${cheeks}${mouth}
          <g transform="translate(73 110) scale(.92)">${queen()}</g>${hand(66, 108)}`;
      },
    },
  };
  // the portrait alone
  const portrait = (name) => `<svg viewBox="0 2 100 116" aria-hidden="true"><rect x="0" y="2" width="100" height="116" fill="${PEOPLE[name].mat}"/>${PEOPLE[name].draw()}</svg>`;
  // an ornate flat ochre frame round a w x h picture whose top-left is x,y: a crest, leafy corners, a row of beads
  function frame(x, y, w, h, inner) {
    const b = 10, X = x - b, Y = y - b, W = w + 2 * b, H = h + 2 * b, cx = x + w / 2, cy = y + h / 2;
    const leaf = (r) => `<path transform="rotate(${r}) translate(4 0)" d="M0,0 C3,-4.4 10,-4.4 13,0 C10,4.4 3,4.4 0,0Z" fill="${GOLD}" ${S(1.7)}/>`;
    const corner = (px, py, r) => `<g transform="translate(${px} ${py}) rotate(${r})">${leaf(0)}${leaf(90)}<circle r="5.6" fill="${GOLD}" ${S(2)}/><circle r="2.2" fill="${GOLD2}"/></g>`;
    const bump = (px, py, r) => `<g transform="translate(${px} ${py}) rotate(${r})"><path d="M-9,1 C-7,-6 7,-6 9,1 Z" fill="${GOLD}" ${S(1.9)}/><circle cx="0" cy="-1.5" r="1.5" fill="${GOLD2}"/></g>`;
    return `<rect x="${X}" y="${Y + 3}" width="${W}" height="${H}" rx="7" fill="${INK}"/>
      ${bump(X, cy, -90)}${bump(X + W, cy, 90)}${bump(cx, Y + H, 180)}
      <path d="M${cx - 24},${Y + 1} C${cx - 25},${Y - 6} ${cx - 15},${Y - 7} ${cx - 12},${Y - 3} C${cx - 13},${Y - 12} ${cx - 5},${Y - 16} ${cx},${Y - 16} C${cx + 5},${Y - 16} ${cx + 13},${Y - 12} ${cx + 12},${Y - 3} C${cx + 15},${Y - 7} ${cx + 25},${Y - 6} ${cx + 24},${Y + 1} Z" fill="${GOLD}" ${S(2.2)}/>
      <path d="M${cx},${Y - 12} C${cx - 5},${Y - 9} ${cx - 5},${Y - 4} ${cx},${Y - 2} C${cx + 5},${Y - 4} ${cx + 5},${Y - 9} ${cx},${Y - 12} Z" fill="${BRASS}" ${S(1.6)}/><circle cx="${cx - 17}" cy="${Y - 2.5}" r="1.5" fill="${GOLD2}"/><circle cx="${cx + 17}" cy="${Y - 2.5}" r="1.5" fill="${GOLD2}"/>
      <rect x="${X}" y="${Y}" width="${W}" height="${H}" rx="7" fill="${GOLD}" ${S(2.4)}/>
      <rect x="${X + 5}" y="${Y + 5}" width="${W - 10}" height="${H - 10}" rx="3.5" fill="none" stroke="${GOLD2}" stroke-width="2.5" stroke-linecap="round" stroke-dasharray=".1 4.6"/>
      <rect x="${x - 2.4}" y="${y - 2.4}" width="${w + 4.8}" height="${h + 4.8}" rx="3.5" fill="${BRASS}" stroke="${GOLD2}" stroke-width="1.3"/>
      ${inner}
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2.5" fill="none" ${S(2)}/>
      ${corner(X + 3, Y + 3, 0)}${corner(X + W - 3, Y + 3, 90)}${corner(X + W - 3, Y + H - 3, 180)}${corner(X + 3, Y + H - 3, 270)}`.replace(/(\d\.\d)00/g, "$1");
  }
  // one person's portrait in its frame, in the portrait's own units (for the credits card): viewBox -16 -26 132 162
  const framed = (name) => frame(0, 2, 100, 116, `<svg x="0" y="2" width="100" height="116" viewBox="0 2 100 116"><rect x="0" y="2" width="100" height="116" fill="${PEOPLE[name].mat}"/>${PEOPLE[name].draw()}</svg>`);
  const brassPlate = (cx, y, w, t, fs = 12.5, h = 22) => `<rect x="${cx - w / 2}" y="${y + 2.5}" width="${w}" height="${h}" rx="6" fill="${INK}"/>
    <rect x="${cx - w / 2}" y="${y}" width="${w}" height="${h}" rx="6" fill="${BRASS}" ${S(2.2)}/>
    <rect x="${cx - w / 2 + 3.2}" y="${y + 3.2}" width="${w - 6.4}" height="${h - 6.4}" rx="3.4" fill="none" stroke="${BRASS2}" stroke-width="1.3"/>
    ${txt(cx, y + h / 2 + fs * .36, t, fs)}`;

  // ================= the entrance hall =================
  // o: { fish: (id) => inner svg of a specimen, cake: (i) => image url or "", guest: svg string or "", drink, treat }
  // The café's guest stands beside a little table (nobody is half hidden behind one).
  // Three archways in one row at the same depth; through each, a plain-silhouette glimpse of the room (nothing is
  // given away here: the real things, found and not, are inside the rooms). Portraits above, one over each arch.
  const TOP = 84, FLOOR = 560, END = 616, ATOP = 250, A1 = [12, 124], A2 = [139, 251], A3 = [266, 378];
  function hall(o) {
    const fishAt = [["clownfish", 22, 318, 38, 0], ["jellyfish", 76, 308, 36, 0], ["pufferfish", 42, 358, 46, 0], ["betta", 20, 410, 40, 1], ["whale", 54, 424, 58, 0], ["goldfish", 78, 384, 32, 1], ["starfish", 26, 478, 26, 0]];
    const fishes = fishAt.map(([id, x, y, w, flip]) => `<svg x="${x}" y="${y}" width="${w}" height="${w * .75}" viewBox="-4 -3 128 96">${flip ? `<g transform="translate(120 0) scale(-1 1)">${o.fish(id)}</g>` : o.fish(id)}</svg>`).join("");
    const aqua = `<clipPath id="muClipA"><path d="${arch(A1[0], A1[1], ATOP, FLOOR)}"/></clipPath>
    <g clip-path="url(#muClipA)">
      <rect x="0" y="240" width="140" height="330" fill="#5f6f9e"/><rect x="0" y="544" width="140" height="20" fill="#4d5a85"/>
      <rect x="20" y="298" width="96" height="226" rx="7" fill="#a8dcf0" ${S(2.8)}/>
      <path d="M21.4,350 H114.6 M21.4,420 H114.6" stroke="#bfe6f5" stroke-width="20" opacity=".55"/>
      <path d="M22,504 Q46,494 68,502 T114,498 V522 H22Z" fill="#f1d89c" ${S(2)}/>
      <path d="M36,504 C30,484 42,472 36,452 M100,500 C106,478 94,464 102,442 M92,502 C88,488 96,480 92,468" fill="none" stroke="#5f9fb0" stroke-width="5" stroke-linecap="round" opacity=".55"/>
      ${sil(fishes, ".34")}
      <g fill="none" stroke="${CREAM}" stroke-width="1.7"><circle cx="66" cy="336" r="3.4"/><circle cx="72" cy="324" r="2.2"/><circle cx="100" cy="398" r="3"/><circle cx="34" cy="396" r="2.4"/></g>
      <rect x="20" y="298" width="96" height="226" rx="7" fill="none" ${S(2.8)}/>
      <rect x="16" y="520" width="104" height="26" rx="4" fill="${WOOD}" ${S(2.4)}/><rect x="46" y="527" width="44" height="12" rx="3" fill="${BRASS}" ${S(1.6)}/>
    </g>`;

    let cakes = "";
    [[0, 1, 2, 3], [4, 5, 6, 7], [8, 9, 10]].forEach((row, r) => row.forEach((i, c) => { const u = o.cake(i); if (u) cakes += img(u, 151 + (row.length === 3 ? 11 : 0) + c * 22, 302 + r * 26, 22); }));
    const cafe = `<clipPath id="muClipC"><path d="${arch(A2[0], A2[1], ATOP, FLOOR)}"/></clipPath>
    <g clip-path="url(#muClipC)">
      <rect x="130" y="240" width="130" height="330" fill="#f2d9b6"/>
      <rect x="130" y="470" width="130" height="80" fill="${WOOD}"/><path d="M130,470 H260" ${S(2.4)}/><path d="M130,476 H260" stroke="${BRASS}" stroke-width="2.2"/>
      <rect x="130" y="546" width="130" height="20" fill="#ead7b6"/><path d="M130,546 H260" ${S(2.2)}/>
      <rect x="147" y="296" width="96" height="84" rx="6" fill="#fdfaf2" ${S(2.4)}/><path d="M147,326 h96 M147,352 h96" stroke="${BRASS2}" stroke-width="2.6"/>
      ${sil(cakes, ".3")}
      <rect x="147" y="296" width="96" height="84" rx="6" fill="none" ${S(2.4)}/><path d="M153,295.5 h84" stroke="${BRASS}" stroke-width="4.4" stroke-linecap="round"/>
      <ellipse cx="176" cy="547" rx="30" ry="5" fill="#dcc7a2"/>
      <g id="muHallGuest">${o.guest || ""}</g>
      ${table(225, 520, .62, o.drink, o.treat)}
    </g>`;

    const bugAt = [["stag", 308, 396, 30, -12], ["hercules", 306, 452, 32, 8], ["scarab", 314, 506, 24, 18], ["ladybird", 282, 304, 22, 24], ["jewel", 338, 296, 24, 38], ["rosalia", 348, 356, 24, -34], ["rhino", 300, 322, 24, -20]];
    const bugs = `<clipPath id="muClipB"><path d="${arch(A3[0], A3[1], ATOP, FLOOR)}"/></clipPath>
    <g clip-path="url(#muClipB)">
      <rect x="256" y="240" width="140" height="330" fill="#e7f1cf"/><rect x="256" y="540" width="140" height="30" fill="#c9dfa6"/>
      <path d="M302,564 C308,520 306,470 304,424 C292,414 282,402 270,392 L278,378 C288,388 298,396 306,400 C306,380 308,362 307,340 H337 C336,364 337,382 340,398 C348,392 358,384 370,372 L378,386 C364,400 352,412 342,422 C340,470 340,520 348,564 Z" fill="#b07a52" ${S(2.8)}/>
      <path d="M316,552 C318,520 316,490 315,460 M332,556 C330,530 333,500 331,476 M322,440 C322,420 324,400 323,380" fill="none" stroke="#96633f" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M260,342 C254,312 272,290 292,296 C296,272 328,264 342,282 C362,272 390,290 388,318 C396,334 390,354 374,354 C364,364 350,360 344,352 C334,362 314,362 306,352 C294,362 276,360 270,352 C264,352 260,348 260,342 Z" fill="#8fcf8a" ${S(2.8)}/>
      <path d="M276,330 C286,336 298,334 304,326 M330,334 C342,340 354,336 360,328 M308,302 C316,306 326,304 332,298" fill="none" stroke="#6fb878" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M276,564 C270,546 276,534 272,520 M288,564 C290,548 284,540 290,528 M364,564 C368,546 360,536 366,520 M354,564 C352,552 358,544 354,534" fill="none" stroke="#6fb27a" stroke-width="6" stroke-linecap="round"/>
      ${sil(bugAt.map(([id, x, y, w, r]) => img(BEETLE(id), x, y, w, { tf: `rotate(${r} ${x + w / 2} ${y + w / 2})` })).join(""), ".5")}
    </g>`;

    const surround = (a) => `<path d="${arch(a[0] - 7, a[1] + 7, ATOP - 7, FLOOR)}" fill="${STONE}" ${S(2.5)}/>`;
    const rim = (a) => `<path d="${arch(a[0], a[1], ATOP, FLOOR)}" fill="none" ${S(2.8)}/>`;
    const person = (cx, name) => `<g class="mu-tap" data-person="${name}" role="button" tabindex="0" aria-label="${name}: very special thanks">
      ${frame(cx - 31, 121, 62, 72, `<svg x="${cx - 31}" y="121" width="62" height="72" viewBox="0 2 100 116"><rect x="0" y="2" width="100" height="116" fill="${PEOPLE[name].mat}"/>${PEOPLE[name].draw()}</svg>`)}
      <rect x="${cx - 27}" y="212" width="54" height="17" rx="4.5" fill="${BRASS}" ${S(1.8)}/>${txt(cx, 224.6, name, 11.5)}
      <rect x="${cx - 46}" y="98" width="92" height="132" fill="transparent"/></g>`;
    const diamonds = [[574, 60, 8, 0], [598, 78, 11, 39]].map(([y, w, h, off]) => {
      let d = ""; for (let x = -w + off; x < 400 + w; x += w * 2) d += `M${x},${y} l${w / 2},${-h} l${w / 2},${h} l${-w / 2},${h} Z `;
      return `<path d="${d}" fill="#ecdcbf"/>`;
    }).join("");
    const door = (a, room, label) => `<path class="mu-tap mu-door" data-room="${room}" role="button" tabindex="0" aria-label="${label}" d="${arch(a[0] - 7, a[1] + 7, ATOP - 7, FLOOR)}" fill="transparent"/>`;

    return `<svg class="mu-hall" viewBox="0 ${TOP} 390 ${END - TOP}" font-family='${FONT}' role="img" aria-label="The museum's entrance hall">
      <rect x="0" y="${TOP}" width="390" height="${FLOOR - TOP}" fill="${WALL}"/>
      <rect x="0" y="${TOP}" width="390" height="18" fill="${WOOD}"/><path d="M0,${TOP + 18} H390" ${S(2.5)}/><path d="M0,${TOP + 12} H390" stroke="${BRASS}" stroke-width="2.4"/>
      <rect x="0" y="${FLOOR}" width="390" height="${END - FLOOR}" fill="#f8efdc"/>${diamonds}
      ${surround(A1)}${surround(A2)}${surround(A3)}
      ${aqua}${cafe}${bugs}
      ${rim(A1)}${rim(A2)}${rim(A3)}
      <path d="M0,${FLOOR} H390" ${S(3)}/>
      ${brassPlate(68, 262, 84, "Aquarium")}${brassPlate(195, 262, 60, "Café")}${brassPlate(322, 262, 74, "Bug Zoo")}
      ${door(A1, "aquarium", "Go into the Aquarium")}${door(A2, "cafe", "Go into the Café")}${door(A3, "bugzoo", "Go into the Bug Zoo")}
      ${person(68, "Han")}${person(195, "Carley")}${person(322, "Baba")}
    </svg>`;
  }
  // the marble café table with a drink and a treat on it; x,y is the middle of the table top
  function table(x, y, k, drink, treat) {
    return `<g transform="translate(${x} ${y}) scale(${k})">
      <path d="M-4,6 V36 H4 V6Z" fill="${BRASS}" ${S(2.2)}/><path d="M-22,44 C-20,34 20,34 22,44 Z" fill="${BRASS}" ${S(2.2)}/>
      <path d="M-46,0 v5 C-46,20 46,20 46,5 v-5 Z" fill="#efe4d2" ${S(2.3)}/><ellipse cx="0" cy="0" rx="46" ry="12.5" fill="${MARBLE}" ${S(2.3)}/>
      <path d="M-34,-1 l9,4 M22,6 l10,-3" stroke="${VEIN}" stroke-width="1.6" stroke-linecap="round"/>
      <g transform="translate(-21 -4) scale(.7)">${drink ? drink.draw() : ""}</g><g transform="translate(20 -2) scale(.7)">${treat ? treat.draw() : ""}</g></g>`;
  }
  // where a guest goes: the closet draws a friend in a 300 x 290 box (viewBox -50 -40 300 290) with the feet at y 238
  // and the body centred; this gives the box that stands them, h tall, with their feet at x, feetY. Nothing is hidden.
  const stand = (x, feetY, h) => { const w = h * 300 / 290; return { x: x - w / 2, y: feetY - h * 278 / 290, w, h }; };

  // ================= the café room =================
  // viewBox 0 0 390 700. A menu board and a shelf of cups, the cupcake case (laid over by the page as real buttons),
  // the counter with its cake dome, till and jars, and the guest standing by a table to one side.
  const CAFE = { w: 390, h: 700, table: [284, 622, 1.2], guest: [108, 680, 196], caseBox: [30, 128, 330, 264] };
  function cafeRoom(o) {
    const [tx, ty, tk] = CAFE.table, rows = o.rows || 3, [cx, cy, cw, ch] = CAFE.caseBox;
    const shelves = []; for (let r = 1; r < rows; r++) shelves.push(cy + (ch * r) / rows);
    const tile = []; for (let x = -19.5; x < 400; x += 39) for (let r = 0; r < 3; r++) tile.push(`M${x + (r % 2 ? 19.5 : 0)},${622 + r * 30} l19.5,-9 l19.5,9 l-19.5,9 Z`);
    const cup = (x, y, c) => `<path d="M${x + 7},${y - 9} c6,-1 6,7 -1,6" fill="none" ${S(2)}/><path d="M${x - 8},${y - 12} h16 v6 c0,4 -3,6 -8,6 s-8,-2 -8,-6 Z" fill="${c}" ${S(2)}/>`;
    const jar = (x, y, c, lid) => `<rect x="${x - 9}" y="${y - 24}" width="18" height="24" rx="5" fill="${c}" ${S(2)}/><rect x="${x - 7}" y="${y - 29}" width="14" height="6" rx="2" fill="${lid}" ${S(2)}/>`;
    const menu = `<g transform="translate(24 30)"><rect x="0" y="3" width="124" height="74" rx="6" fill="${INK}"/><rect x="0" y="0" width="124" height="74" rx="6" fill="${WOOD2}" ${S(2.4)}/><rect x="6" y="6" width="112" height="62" rx="3" fill="#6b4a3a" ${S(1.8)}/>
      ${txt(62, 22, "MENU", 12, { fill: "#fff1dc", ls: "2" })}<path d="M30,27 H94" stroke="#f6cf8a" stroke-width="1.6" stroke-linecap="round"/>
      <g fill="none" stroke="#fff1dc" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
        <path d="M17,36 h9 v3 c0,3 -2,4 -4.500,4 s-4.500,-1 -4.500,-4 Z M26,37 c3,0 3,4 0,4"/><path d="M34,40 H70"/><path d="M78,40 h1 M84,40 h1 M90,40 h1 M96,40 h10"/>
        <path d="M16,56 c0,-6 11,-6 11,0 Z M17.500,56 h8"/><path d="M34,53 H62"/><path d="M78,53 h1 M84,53 h1 M90,53 h1 M96,53 h10"/></g>
      <path d="M100,16 l1.800,3.600 l4,.6 l-2.900,2.800 l.7,4 l-3.600,-1.900 l-3.600,1.900 l.7,-4 l-2.900,-2.800 l4,-.6 Z" fill="#f6cf8a"/></g>`.replace(/(\d\.\d)00/g, "$1");
    const shelf = `<g><rect x="186" y="${92 + 2.5}" width="184" height="9" rx="3" fill="${INK}"/><rect x="186" y="92" width="184" height="9" rx="3" fill="${WOOD2}" ${S(2.2)}/><path d="M204,101 l0,7 l8,-7 M352,101 l0,7 l-8,-7" fill="none" ${S(2.2)}/>
      ${cup(206, 92, CREAM)}${cup(206, 80, "#bfe7e4")}${cup(232, 92, "#ffe08a")}
      <g transform="translate(272 92)"><path d="M14,-12 c9,-2 9,9 0,8" fill="none" ${S(2.2)}/><path d="M-16,-12 l-8,-4 l3,9 Z" fill="${CREAM}" ${S(2)}/><path d="M-16,-18 C-16,-28 16,-28 16,-18 V-6 C16,-2 12,0 8,0 H-8 C-12,0 -16,-2 -16,-6 Z" fill="${CREAM}" ${S(2.2)}/><ellipse cx="0" cy="-24" rx="9" ry="3" fill="#f39a8b" ${S(1.8)}/><circle cx="0" cy="-28" r="2.4" fill="#f39a8b" ${S(1.6)}/><circle cx="-5" cy="-11" r="2.400" fill="#f39a8b"/><circle cx="3" cy="-14" r="1.800" fill="#f6cf8a"/><circle cx="6" cy="-8" r="2" fill="#f39a8b"/></g>
      ${jar(310, 92, "#fff1dc", GOLD)}<circle cx="306" cy="80" r="3" fill="#e3b06a"/><circle cx="313" cy="84" r="3" fill="#e3b06a"/><circle cx="308" cy="88" r="3" fill="#c98548"/>
      <g transform="translate(346 92)"><path d="M-8,0 l2,-12 h12 l2,12 Z" fill="#f39a8b" ${S(2)}/><path d="M0,-12 C-12,-16 -13,-30 -4,-33 C-2,-26 0,-20 0,-12 C0,-22 4,-30 11,-31 C14,-22 8,-14 0,-12" fill="#8fcf8a" ${S(2)}/></g></g>`.replace(/(\d\.\d)00/g, "$1");
    const CY = 470;   // the counter top
    const counter = `<g>
      <rect x="-4" y="${CY + 12}" width="398" height="118" fill="${WOOD}"/><path d="M-4,${CY + 26} H394" stroke="${BRASS}" stroke-width="2.6"/>
      ${[20, 112, 204, 296].map((x) => `<rect x="${x}" y="${CY + 38}" width="76" height="70" rx="6" fill="${WOOD2}" ${S(2.2)}/><rect x="${x + 8}" y="${CY + 46}" width="60" height="54" rx="3" fill="none" stroke="#8a5c40" stroke-width="2"/>`).join("")}
      <rect x="-6" y="${CY}" width="402" height="14" rx="4" fill="${MARBLE}" ${S(2.6)}/><path d="M30,${CY + 7} l14,3 M150,${CY + 5} l12,4 M250,${CY + 9} l16,-4 M340,${CY + 6} l12,3" stroke="${VEIN}" stroke-width="1.6" stroke-linecap="round"/>
      <g transform="translate(64 ${CY})"><path d="M-5,0 V-12 H5 V0 Z" fill="${CREAM}" ${S(2.2)}/><ellipse cx="0" cy="-12" rx="30" ry="6" fill="${CREAM}" ${S(2.4)}/>
        <path d="M-17,-14 C-17,-22 -9,-26 0,-26 C9,-26 17,-22 17,-14 Z" fill="#e8ad74" ${S(2.2)}/><path d="M-7,-24 C-9,-20 -9,-17 -8,-14 M0,-26 V-14 M7,-24 C9,-20 9,-17 8,-14" fill="none" stroke="#c98548" stroke-width="1.800" stroke-linecap="round"/>
        <path d="M-26,-14 C-26,-44 26,-44 26,-14" fill="#eef8f8" fill-opacity=".55" ${S(2.4)}/><circle cx="0" cy="-38.500" r="3.4" fill="${GOLD}" ${S(2)}/><path d="M-17,-25 C-14,-31 -9,-34 -4,-35" fill="none" stroke="${CREAM}" stroke-width="2.400" stroke-linecap="round"/></g>
      <g transform="translate(150 ${CY})"><rect x="-22" y="-22" width="44" height="22" rx="4" fill="#f39a8b" ${S(2.4)}/><path d="M-18,-22 L-12,-40 H12 L18,-22 Z" fill="#f6b3a6" ${S(2.4)}/><rect x="-9" y="-36" width="18" height="9" rx="2" fill="#fff1dc" ${S(1.8)}/>
        <g fill="${CREAM}" stroke="${INK}" stroke-width="1.400"><circle cx="-12" cy="-15" r="2.600"/><circle cx="-4" cy="-15" r="2.600"/><circle cx="4" cy="-15" r="2.600"/><circle cx="12" cy="-15" r="2.600"/><circle cx="-12" cy="-7.500" r="2.600"/><circle cx="-4" cy="-7.500" r="2.600"/><circle cx="4" cy="-7.500" r="2.600"/></g><rect x="8.500" y="-10" width="8" height="5" rx="1.500" fill="${GOLD}" ${S(1.4)}/><path d="M22,-12 h5 v-8" fill="none" ${S(2.2)}/><circle cx="27" cy="-22" r="2.800" fill="${GOLD}" ${S(1.6)}/></g>
      <g transform="translate(206 ${CY})"><path d="M-9,0 C-9,-10 9,-10 9,0 Z" fill="${GOLD}" ${S(2.2)}/><circle cx="0" cy="-9.500" r="2.200" fill="${GOLD}" ${S(1.6)}/><path d="M-11,0 H11" ${S(2.4)}/></g>
      <g transform="translate(240 ${CY})">${cup(0, 0, CREAM)}${cup(0, -9, CREAM)}${cup(0, -18, "#bfe7e4")}</g>
      <g transform="translate(296 ${CY})"><path d="M-2,-3 V-12 M2,-3 V-12" stroke="${INK}" stroke-width="2"/><ellipse cx="0" cy="-2" rx="16" ry="4" fill="${CREAM}" ${S(2.2)}/><ellipse cx="0" cy="-13" rx="24" ry="5" fill="${CREAM}" ${S(2.2)}/>
        <path d="M-15,-15 C-15,-24 -4,-24 -4,-15 Z" fill="#8a5c40" ${S(2)}/><path d="M-3,-15 C-3,-25 9,-25 9,-15 Z" fill="${CH}" ${S(2)}/><path d="M10,-15 C10,-23 19,-23 19,-15 Z" fill="#ffe08a" ${S(2)}/><circle cx="3" cy="-23.500" r="2" fill="#e8604e" ${S(1.2)}/></g>
      ${jar(350, CY, "#fff1dc", GOLD)}<path d="M344,${CY - 18} l12,6 M344,${CY - 10} l12,6 M356,${CY - 18} l-12,6" stroke="#f39a8b" stroke-width="2.400" stroke-linecap="round"/>
    </g>`.replace(/(\d\.\d)00/g, "$1");
    return `<svg class="mu-bg" viewBox="0 0 390 700" font-family='${FONT}' aria-hidden="true">
      <rect width="390" height="700" fill="#f2d9b6"/>
      <path d="M0,118 H390" stroke="#ecd0a8" stroke-width="3"/>
      <rect x="0" y="0" width="390" height="16" fill="${WOOD}"/><path d="M0,16 H390" ${S(2.5)}/><path d="M0,10 H390" stroke="${BRASS}" stroke-width="2.4"/>
      ${menu}${shelf}
      <rect x="${cx - 9}" y="${cy - 9 + 3}" width="${cw + 18}" height="${ch + 18}" rx="12" fill="${INK}"/>
      <rect x="${cx - 9}" y="${cy - 9}" width="${cw + 18}" height="${ch + 18}" rx="12" fill="${GOLD}" ${S(2.6)}/>
      <rect x="${cx - 4.500}" y="${cy - 4.500}" width="${cw + 9}" height="${ch + 9}" rx="8" fill="none" stroke="${GOLD2}" stroke-width="2.400" stroke-linecap="round" stroke-dasharray=".1 5"/>
      <rect x="${cx}" y="${cy}" width="${cw}" height="${ch}" rx="6" fill="#fdfaf2" ${S(2.4)}/>
      ${shelves.map((y) => `<path d="M${cx + 1.2},${y} h${cw - 2.4}" stroke="${BRASS2}" stroke-width="5"/><path d="M${cx + 1.2},${y - 2.5} h${cw - 2.4}" stroke="${INK}" stroke-width="1.4"/>`).join("")}
      ${counter}
      <rect x="0" y="598" width="390" height="102" fill="#f8efdc"/><path d="${tile.join(" ")}" fill="#ecdcbf"/><path d="M0,598 H390" ${S(2.8)}/>
      <ellipse cx="${CAFE.guest[0]}" cy="${CAFE.guest[1] - 3}" rx="50" ry="8" fill="#e6d4b4"/>
      <g id="muCafeGuest"></g>
      ${table(tx, ty, tk, o.drink, o.treat)}
    </svg>`.replace(/(\d\.\d)00/g, "$1");
  }

  // ================= the aquarium room =================
  // viewBox 0 0 390 640: one big tank. The sea friends are laid over it by the page (real buttons).
  const TANK = { w: 390, h: 640,
    // where each friend swims: id -> [centre x, centre y, width, faces right]
    at: { royalfish: [200, 84, 90, 0], betta: [86, 112, 84, 0], pufferfish: [314, 116, 72, 1], goldfish: [76, 206, 76, 1], whaleshark: [232, 200, 168, 0], koi: [92, 300, 104, 1],
      jellyfish: [326, 296, 76, 0], whale: [216, 322, 150, 0], turtle: [104, 412, 108, 1], goldenkoi: [290, 420, 108, 0], rainbowfish: [196, 492, 78, 1], clownfish: [318, 514, 72, 0], starfish: [66, 540, 60, 0] } };
  function tankRoom() {
    const kelp = (x, y, h, c, k = 1) => { const d = `M${x},${y} c${-9 * k},${-h * .25} ${9 * k},${-h * .5} 0,${-h * .75} c${-6 * k},${-h * .1} ${4 * k},${-h * .2} ${2 * k},${-h * .25}`; return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="11" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="6.500" stroke-linecap="round"/>`; };
    // a leafy water plant: a stem with pairs of round leaves
    const plant = (x, y, n, c, c2) => { let s = `<path d="M${x},${y} V${y - n * 15 - 6}" ${S(2.4)}/>`; for (let i = 0; i < n; i++) { const yy = y - 10 - i * 15, r = 8.500 - i * .8; s += `<ellipse cx="${x - r}" cy="${yy}" rx="${r}" ry="${r * .62}" fill="${i % 2 ? c2 : c}" ${S(2)} transform="rotate(-24 ${x - r} ${yy})"/><ellipse cx="${x + r}" cy="${yy - 6}" rx="${r}" ry="${r * .62}" fill="${i % 2 ? c : c2}" ${S(2)} transform="rotate(24 ${x + r} ${yy - 6})"/>`; } return s; };
    const branch = (x, y, c, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">${P("M-4,0 V-18 C-12,-20 -16,-28 -14,-36 C-10,-36 -8,-30 -4,-28 V-44 C-4,-50 4,-50 4,-44 V-24 C8,-26 10,-32 14,-32 C16,-24 12,-16 4,-14 V0 Z", c, 2.4 / k)}<circle cx="0" cy="-40" r="1.300" fill="${CREAM}"/><circle cx="-9" cy="-28" r="1.200" fill="${CREAM}"/><circle cx="9" cy="-24" r="1.200" fill="${CREAM}"/></g>`;
    const fanCoral = (x, y, c, c2) => `<g transform="translate(${x} ${y})">${P("M0,0 C-30,-8 -34,-44 -14,-56 C-6,-62 6,-62 14,-56 C34,-44 30,-8 0,0 Z", c, 2.4)}<path d="M0,-2 V-54 M0,-14 C-10,-20 -18,-30 -18,-42 M0,-14 C10,-20 18,-30 18,-42 M0,-28 C-6,-34 -9,-42 -8,-52 M0,-28 C6,-34 9,-42 8,-52 M0,-8 C-14,-10 -22,-18 -24,-28 M0,-8 C14,-10 22,-18 24,-28" fill="none" stroke="${c2}" stroke-width="2.200" stroke-linecap="round"/></g>`;
    const brain = (x, y, c, c2) => `<g transform="translate(${x} ${y})">${P("M-22,0 C-24,-22 24,-22 22,0 Z", c, 2.4)}<path d="M-14,-4 c0,-8 8,-8 8,-2 c0,-8 10,-8 10,0 c2,-6 9,-5 9,2 M-9,-12 c3,-4 8,-4 11,0" fill="none" stroke="${c2}" stroke-width="2" stroke-linecap="round"/></g>`;
    const anemone = (x, y, c) => { let t = ""; for (let i = -3; i <= 3; i++) t += `<path d="M${i * 4},-10 q${i * 3},-10 ${i * 5.500},-20" fill="none" stroke="${INK}" stroke-width="6.400" stroke-linecap="round"/>`; let u = ""; for (let i = -3; i <= 3; i++) u += `<path d="M${i * 4},-10 q${i * 3},-10 ${i * 5.500},-20" fill="none" stroke="${c}" stroke-width="3.400" stroke-linecap="round"/>`; return `<g transform="translate(${x} ${y})">${t}${u}${P("M-14,0 C-14,-14 14,-14 14,0 Z", "#e8826f", 2.4)}</g>`; };
    const shell = (x, y, c) => `<g transform="translate(${x} ${y})">${P("M-8,0 C-12,-12 12,-12 8,0 Z", c, 2)}<path d="M0,-1 V-8 M-4,-1 L-5.500,-7 M4,-1 L5.500,-7" stroke="${INK}" stroke-width="1.200" stroke-linecap="round"/></g>`;
    const bubbles = (x, y, list) => list.map(([dx, dy, r]) => `<circle cx="${x + dx}" cy="${y - dy}" r="${r}"/>`).join("");
    return `<svg class="mu-bg" viewBox="0 0 390 640" aria-hidden="true">
      <rect width="390" height="640" fill="#5f6f9e"/><rect x="0" y="0" width="390" height="14" fill="#4d5a85"/>
      <rect x="14" y="26" width="362" height="570" rx="12" fill="#a8dcf0" ${S(3)}/>
      <clipPath id="muClipTank"><rect x="15.500" y="27.500" width="359" height="567" rx="10.500"/></clipPath>
      <g clip-path="url(#muClipTank)">
        <path d="M10,150 H380 M10,300 H380 M10,450 H380" stroke="#bfe6f5" stroke-width="44" opacity=".55"/>
        <path d="M10,44 q12,-8 24,0 t24,0 t24,0 t24,0 t24,0 t24,0 t24,0 t24,0 t24,0 t24,0 t24,0 t24,0 t24,0 t24,0 t24,0 V20 H10 Z" fill="#d3eef8"/>
        <path d="M10,600 V470 C30,440 60,450 70,480 C84,456 110,470 112,500 L150,600 Z M380,600 V430 C352,410 326,430 322,462 C300,452 282,474 286,500 L250,600 Z M150,600 C160,540 200,530 222,560 C236,548 256,560 258,600 Z" fill="#93cfe6"/>
        <path d="M150,600 C150,575 163,560 176,560 C186,560 190,566 190,566 V552 C190,540 212,540 212,552 V566 C212,566 218,560 226,562 C238,566 246,580 246,600 Z M190,600 V584 C190,572 212,572 212,584 V600 Z" fill="#86c4dd" fill-rule="evenodd"/>
        ${kelp(36, 570, 190, "#5fae9a")}${kelp(54, 574, 120, "#8fcf8a", -1)}${kelp(356, 570, 210, "#5fae9a", -1)}${kelp(338, 574, 140, "#8fcf8a")}
        ${plant(124, 566, 4, "#8fcf8a", "#6fb878")}${plant(246, 574, 3, "#6fb878", "#8fcf8a")}
        ${fanCoral(92, 566, "#f6b3a6", "#e8826f")}${fanCoral(302, 572, "#f6cf8a", "#dba63c")}
        ${branch(160, 570, "#f39a8b")}${branch(272, 576, "#f6c46a", .8)}${branch(20, 574, "#f6c46a", .7)}
        ${P("M176,580 C176,560 196,552 210,558 C218,550 238,554 238,572 L240,586 H174 Z", "#b9b2a6", 2.4)}${Ln("M188,568 q6,-5 12,-2 M214,566 q7,-2 12,4", "#9d968a", 2)}${P("M176,580 C174,572 182,566 188,570 C192,564 202,568 200,576 C204,582 196,588 190,585 C184,588 176,586 176,580Z", "#9ccf7c", 2.2)}
        ${brain(336, 580, "#f6b3a6", "#e8826f")}${anemone(224, 584, "#f6b3a6")}
        <path d="M10,566 Q60,546 120,562 T240,558 T380,554 V600 H10 Z" fill="#f1d89c" ${S(2.4)}/>
        <path d="M30,578 q8,-4 16,0 M90,586 q8,-4 16,0 M170,578 q8,-4 16,0 M244,588 q8,-4 16,0 M300,576 q8,-4 16,0 M340,588 q8,-4 16,0 M130,590 q6,-3 12,0" fill="none" stroke="#d9bd7c" stroke-width="2.400" stroke-linecap="round"/>
        ${shell(214, 582, "#ffd9c2")}${shell(286, 588, CREAM)}${shell(140, 584, "#f6b3a6")}
        <g fill="#c9c2b6" stroke="${INK}" stroke-width="1.800"><ellipse cx="44" cy="588" rx="7" ry="4.500"/><ellipse cx="56" cy="590" rx="4.500" ry="3"/><ellipse cx="362" cy="590" rx="6" ry="4"/><ellipse cx="258" cy="576" rx="5" ry="3.400"/></g>
        ${P("M318,590 l3,-7 l3,7 l7,-2 l-5,5 l5,5 l-7,-2 l-3,7 l-3,-7 l-7,2 l5,-5 l-5,-5 Z", "#f39a6b", 1.8)}
      </g>
      <g fill="none" stroke="${CREAM}" stroke-width="2">${bubbles(150, 130, [[0, 0, 5], [10, 24, 3.2], [-4, 46, 2.400], [6, 66, 1.800]])}${bubbles(262, 276, [[0, 0, 4.400], [8, 20, 2.800], [2, 38, 2]])}${bubbles(40, 366, [[0, 0, 3.600], [8, 18, 2.400], [3, 34, 1.800]])}${bubbles(352, 392, [[0, 0, 4], [6, 18, 2.600], [-2, 34, 2], [5, 50, 1.600]])}${bubbles(150, 474, [[0, 0, 3], [7, 15, 2]])}${bubbles(224, 548, [[0, 0, 2.400], [5, 12, 3], [-3, 28, 2.200], [4, 44, 3.400]])}</g>
      <path d="M30,60 C30,46 40,40 52,40 M30,74 V86" fill="none" stroke="${CREAM}" stroke-width="5" stroke-linecap="round" opacity=".7"/>
      <rect x="14" y="26" width="362" height="570" rx="12" fill="none" ${S(3)}/>
      <rect x="6" y="590" width="378" height="44" rx="8" fill="${WOOD}" ${S(2.8)}/><path d="M8,600 H382" stroke="#7a5038" stroke-width="2"/>
      <rect x="150" y="603" width="90" height="20" rx="5" fill="${BRASS}" ${S(2)}/><rect x="153" y="606" width="84" height="14" rx="3" fill="none" stroke="${BRASS2}" stroke-width="1.200"/>
    </svg>`.replace(/(\d\.\d)00/g, "$1");
  }

  // ================= the bug zoo =================
  // viewBox 0 0 390 980 (it scrolls): one big tree, a giant stinky pink flower, a mossy log, ferns and a ferny rock.
  // SPOTS: where the beetles sit, [x, y, turn in degrees, how it moves (0 bob, 1 forward and back)].
  const ZOO = { w: 390, h: 980, spots: [] };
  (function () {
    const add = (list, mv) => list.forEach(([x, y, r], i) => ZOO.spots.push([x, y, r || 0, mv == null ? i % 2 : mv]));
    add([[178, 420, 6], [212, 478, -8], [180, 536, 10], [212, 594, -6], [182, 652, 8], [212, 708, -10]], 1);                    // up the trunk
    add([[196, 96, 0], [112, 142, -24], [170, 134, 10], [228, 134, -12], [282, 142, 22]]);                                            // the crown, row by row
    add([[58, 202, -40], [106, 196, 16], [152, 190, -8], [198, 186, 6], [244, 190, -14], [290, 196, 12], [334, 202, 36]]);
    add([[46, 256, -30], [96, 258, 14], [146, 252, -18], [196, 250, 4], [246, 252, 20], [296, 258, -12], [346, 256, 28]]);
    add([[72, 308, -24], [122, 318, 10], [172, 326, -6], [222, 326, 8], [272, 318, -14], [320, 308, 22]]);
    add([[42, 506, -20], [88, 494, 16], [64, 548, 4], [304, 596, -14], [352, 598, 18], [330, 642, -4]]);                           // the two low boughs
    add([[50, 720, -12], [344, 742, 12]]);                                                                                          // the bushes
    add([[86, 782, 0], [36, 800, -50], [136, 806, 50], [52, 862, -120], [122, 866, 120]], 0);                                       // on the flower's petals
    add([[146, 768, -24], [246, 772, 26]], 1);                                                                                      // the roots
    add([[252, 838, 84], [296, 832, 94], [342, 838, 88], [272, 884, 0], [326, 886, 0]], 1);                                         // along the log
    add([[196, 846, 0], [30, 940, -30], [84, 930, 20], [140, 946, -14], [194, 916, 8], [246, 944, 24], [300, 934, -20], [356, 944, 14], [372, 898, -16]]);   // the rock and the ground
    add([[100, 366, -70], [292, 362, 70], [26, 420, 0], [364, 440, 0], [128, 620, -30], [270, 500, 30], [20, 640, 10], [372, 690, -10], [140, 700, 0], [262, 690, 0]]);   // spares: more beetles than today's 60
  })();
  function zooRoom() {
    // ---- jungle pieces ----
    const D1 = "#4f9a66", D2 = "#5fa870", M1 = "#7cc884", M2 = "#8fcf8a", L1 = "#a5dc96";
    const leafy = (d, c = M2) => P(d, c, 2.8);
    const veins = (d, c = D2) => Ln(d, c, 2.6);
    // a small heart leaf, its stalk at x,y
    const heart = (x, y, r, rot, c) => `<path transform="translate(${x} ${y}) rotate(${rot})" d="M0,0 C${-r},${-r * .3} ${-r * 1.1},${-r * 1.4} 0,${-r * 1.8} C${r * 1.1},${-r * 1.4} ${r},${-r * .3} 0,0Z" fill="${c}" ${S(1.8)}/>`;
    // a hanging vine: a wavy stem with a leaf at every bend
    const vine = (x, y0, len, k = 1, c = M1) => { let d = `M${x},${y0}`, lv = ""; const n = Math.round(len / 34);
      for (let i = 0; i < n; i++) { const s = (i % 2 ? -1 : 1) * k; d += ` q${s * 10},17 0,34`; lv += heart(x + s * 5, y0 + i * 34 + 17, 7.5, s > 0 ? 110 : -110, i % 3 ? c : L1); }
      return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="5.4" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${D1}" stroke-width="2.6" stroke-linecap="round"/>${lv}${heart(x, y0 + n * 34 + 2, 8, 180, c)}`; };
    // a vine slung between two points, with leaves along it
    const swag = (x0, y0, x1, y1, sag, c = M1) => { const mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + sag, d = `M${x0},${y0} Q${mx},${my + sag} ${x1},${y1}`; let lv = "";
      for (let i = 1; i <= 5; i++) { const t = i / 6, a = (1 - t) * (1 - t), b = 2 * t * (1 - t), cc = t * t; lv += heart(a * x0 + b * mx + cc * x1, a * y0 + b * (my + sag) + cc * y1 + 1, 6.5, 180 + (i % 2 ? 24 : -24), i % 2 ? c : L1); }
      return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="5.4" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${D1}" stroke-width="2.6" stroke-linecap="round"/>${lv}`; };
    // a long banana leaf growing up from x,y
    const banana = (x, y, L, rot, c = M1, c2 = D2) => { let v = ""; for (let i = 1; i <= 6; i++) { const yy = -L * (.12 + i * .125), w = L * .19 * Math.sin(Math.PI * (.12 + i * .125) * .95 + .1); v += `M0,${yy.toFixed(1)} l${(-w).toFixed(1)},${(-L * .07).toFixed(1)} M0,${yy.toFixed(1)} l${w.toFixed(1)},${(-L * .07).toFixed(1)} `; }
      return `<g transform="translate(${x} ${y}) rotate(${rot})">${P(`M0,0 C${-L * .26},${-L * .3} ${-L * .22},${-L * .82} 0,${-L} C${L * .22},${-L * .82} ${L * .26},${-L * .3} 0,0Z`, c, 2.6)}${Ln(v, c2, 1.8)}${Ln(`M0,-2 V${-L * .95}`, c2, 2.6)}</g>`; };
    // a big split leaf (the kind with holes), its stalk at x,y
    const monstera = (x, y, k, rot, c = D1) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${k})">${Ln("M0,0 V16", INK, 5 / k)}${Ln("M0,0 V16", D1, 2.4 / k)}
      ${P("M0,0 C-22,4 -44,-12 -42,-36 L-30,-32 C-36,-46 -30,-58 -20,-64 L-14,-52 C-12,-64 -6,-70 0,-72 C6,-70 12,-64 14,-52 L20,-64 C30,-58 36,-46 30,-32 L42,-36 C44,-12 22,4 0,0 Z", c, 2.6 / k)}
      ${Ln("M0,-2 V-64 M0,-14 L-28,-24 M0,-14 L28,-24 M0,-30 L-22,-46 M0,-30 L22,-46 M0,-46 L-9,-60 M0,-46 L9,-60", M1, 2 / k)}
      <ellipse cx="-13" cy="-13" rx="3.4" ry="2.2" fill="${M1}"/><ellipse cx="13" cy="-13" rx="3.4" ry="2.2" fill="${M1}"/><ellipse cx="-10" cy="-33" rx="2.6" ry="1.8" fill="${M1}"/><ellipse cx="10" cy="-33" rx="2.6" ry="1.8" fill="${M1}"/></g>`;
    // a palm frond arching from x,y (plain strokes: scenery behind the outlined things)
    const frond = (x, y, L, rot, c) => { let f = ""; for (let i = 1; i <= 9; i++) { const t = i / 10, px = L * t, py = -L * .55 * Math.sin(t * Math.PI * .62), len = L * .26 * (1 - t * .55); f += `M${px.toFixed(1)},${py.toFixed(1)} l${(len * .5).toFixed(1)},${(-len).toFixed(1)} M${px.toFixed(1)},${py.toFixed(1)} l${(len * .7).toFixed(1)},${(len * .8).toFixed(1)} `; }
      return `<g transform="translate(${x} ${y}) rotate(${rot})"><path d="${f}" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"/><path d="M0,0 Q${L * .5},${-L * .62} ${L},${-L * .5}" fill="none" stroke="${c}" stroke-width="3.6" stroke-linecap="round"/></g>`; };
    const fern = (x, y, k, flip, c = D2) => { let f = ""; for (let i = 0; i < 6; i++) { const t = i / 5, yy = -12 - t * 50, len = 17 - t * 10; f += `<path d="M0,${yy} q${len * .6},${-len * .5} ${len},${-2} M0,${yy} q${-len * .6},${-len * .5} ${-len},${-2}" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`; }
      return `<g transform="translate(${x} ${y}) scale(${flip ? -k : k} ${k}) rotate(${flip ? 14 : -14})"><path d="M0,0 Q4,-36 0,-70" fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round"/>${f}</g>`; };
    const tuft = (x, y) => `<path d="M${x - 8},${y} q-2,-12 -6,-16 M${x},${y} q1,-14 0,-20 M${x + 8},${y} q3,-10 7,-14" fill="none" stroke="#6fb27a" stroke-width="5" stroke-linecap="round"/>`;
    // a bromeliad: a rosette of pointed leaves round a coral bloom
    const brom = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">${[-64, -34, 34, 64].map((a) => `<path transform="rotate(${a})" d="M-4,0 Q0,-30 0,-34 Q0,-30 4,0 Z" fill="${M1}" ${S(2 / k)}/>`).join("")}${[-16, 16].map((a) => `<path transform="rotate(${a})" d="M-4,0 Q0,-24 0,-28 Q0,-24 4,0 Z" fill="#f39a8b" ${S(2 / k)}/>`).join("")}<path d="M-4,0 Q0,-26 0,-30 Q0,-26 4,0 Z" fill="#e8604e" ${S(2 / k)}/><circle cx="0" cy="-12" r="2" fill="#ffe08a"/></g>`;
    const shroom = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-3,0 V-8 H3 V0 Z" fill="${CREAM}" ${S(1.8 / k)}/><path d="M-10,-7 C-10,-18 10,-18 10,-7 Z" fill="#f39a8b" ${S(2 / k)}/><circle cx="-4" cy="-11" r="1.5" fill="${CREAM}"/><circle cx="3" cy="-12.500" r="1.800" fill="${CREAM}"/></g>`;

    // the giant stinky flower: five fat petals round a dark well, cream warts, and wavy pong lines above
    const petal = (a) => `<g transform="rotate(${a})">${P("M0,-14 C-26,-20 -34,-52 0,-66 C34,-52 26,-20 0,-14 Z", "#f48fa0", 2.8)}<circle cx="-8" cy="-36" r="3.4" fill="#ffd9d2"/><circle cx="8" cy="-46" r="2.6" fill="#ffd9d2"/><circle cx="3" cy="-28" r="2.2" fill="#ffd9d2"/><circle cx="-4" cy="-54" r="2" fill="#ffd9d2"/></g>`;
    const flower = `<g transform="translate(86 826)">
      ${[0, 72, 144, 216, 288].map(petal).join("")}
      <circle cx="0" cy="0" r="22" fill="#e8604e" ${S(2.8)}/><circle cx="0" cy="0" r="12.5" fill="#8a3d3a" ${S(2.4)}/>
      <g fill="#ffd9d2"><circle cx="-15" cy="-6" r="1.8"/><circle cx="-6" cy="-16" r="1.8"/><circle cx="9" cy="-15" r="1.8"/><circle cx="16.5" cy="-3" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="-2" cy="17.5" r="1.8"/><circle cx="-14" cy="9" r="1.8"/></g>
      <g class="mu-pong">${Ln("M-22,-78 c-7,-8 7,-12 0,-21 M0,-84 c-7,-8 7,-12 0,-21 M22,-78 c-7,-8 7,-12 0,-21", INK, 6)}${Ln("M-22,-78 c-7,-8 7,-12 0,-21 M0,-84 c-7,-8 7,-12 0,-21 M22,-78 c-7,-8 7,-12 0,-21", "#cfe08a", 3)}</g>
    </g>`;
    const log = `<g transform="translate(296 866)">
      ${P("M-70,-22 H58 C72,-22 72,24 58,24 H-70 C-84,24 -84,-22 -70,-22 Z", "#b07a52", 2.8)}
      <ellipse cx="60" cy="1" rx="12" ry="23" fill="#e3b98a" ${S(2.6)}/><ellipse cx="60" cy="1" rx="6" ry="12.5" fill="none" stroke="#c9955f" stroke-width="2"/><ellipse cx="60" cy="1" rx="1.6" ry="3.4" fill="#c9955f"/>
      ${Ln("M-60,4 H-20 M-8,10 H30 M-50,14 H-34 M0,-2 H24", "#96633f", 2.6)}
      ${P("M-74,-14 C-70,-30 -52,-32 -44,-24 C-36,-34 -16,-34 -8,-23 C0,-31 18,-30 24,-20 C30,-14 22,-8 14,-11 C6,-5 -6,-6 -12,-12 C-22,-4 -38,-5 -44,-12 C-54,-5 -70,-6 -74,-14 Z", "#9ccf7c", 2.6)}
      ${Ln("M-62,-18 q4,-4 9,-2 M-30,-22 q5,-3 10,0 M2,-20 q5,-3 9,0", "#78b862", 2.2)}
      ${P("M-78,10 C-82,2 -74,-4 -68,0 C-64,-6 -54,-2 -56,6 C-52,12 -58,18 -64,16 C-70,20 -78,16 -78,10Z", "#9ccf7c", 2.2)}
    </g>${shroom(250, 842, .9)}${shroom(262, 846, .7)}`;
    const rock = `<g transform="translate(196 872)">${P("M-34,10 C-40,-8 -26,-26 -6,-26 C6,-34 30,-26 34,-8 C40,0 36,10 30,10 Z", "#c9c2b6", 2.8)}${Ln("M-18,-10 q6,-6 14,-4 M10,-14 q6,0 10,5", "#a9a295", 2.2)}
      ${P("M-34,4 C-36,-6 -26,-10 -20,-6 C-16,-12 -6,-8 -8,0 C-4,6 -12,12 -18,9 C-24,13 -34,10 -34,4Z", "#9ccf7c", 2.2)}</g>`;
    const CROWN = "M24,330 C0,300 6,250 36,236 C20,190 52,150 92,156 C92,110 140,84 176,104 C196,62 262,66 276,110 C314,96 356,128 350,172 C388,190 394,248 362,272 C378,312 348,350 310,344 C296,372 250,378 228,356 C210,378 170,378 156,356 C132,378 88,372 78,344 C54,352 32,346 24,330 Z";
    const BOUGH_L = "M8,540 C-6,512 10,480 38,480 C50,456 92,458 102,484 C126,490 130,526 108,540 C104,566 66,576 48,560 C30,566 12,556 8,540 Z";
    const BOUGH_R = "M276,622 C262,596 278,566 306,568 C320,548 360,552 368,578 C390,588 388,622 366,632 C358,656 322,662 308,646 C292,650 280,638 276,622 Z";
    return `<svg class="mu-bg" viewBox="0 0 390 980" aria-hidden="true">
      <rect width="390" height="980" fill="#dcedc6"/>
      <!-- far jungle, pale in the mist -->
      <path d="M-10,0 H400 V250 C372,236 352,262 330,250 C310,280 280,262 262,284 C236,262 206,290 180,270 C150,292 122,266 96,286 C70,262 40,282 20,258 C8,266 -4,260 -10,250 Z" fill="#cbe3b0"/>
      <path d="M40,270 C36,420 44,600 38,780 H58 C62,600 54,420 60,270 Z M326,270 C330,440 322,620 330,790 H350 C344,620 352,440 346,270 Z M118,280 C114,420 120,560 116,700 H128 C132,560 126,420 130,280 Z M268,286 C272,430 266,570 270,710 H282 C278,570 284,430 280,286 Z" fill="#cbe3b0"/>
      ${frond(40, 300, 90, -150, "#bcd99e")}${frond(40, 300, 90, -20, "#bcd99e")}${frond(336, 300, 90, -160, "#bcd99e")}${frond(336, 300, 90, -30, "#bcd99e")}
      <!-- nearer green, either side -->
      <path d="M-10,470 C10,440 44,452 54,480 C80,470 96,500 86,524 C110,540 104,580 78,588 C84,620 50,640 30,620 C14,640 -4,630 -10,616 Z M400,420 C378,396 346,410 340,438 C314,432 300,462 312,484 C290,502 298,540 324,546 C320,576 354,592 372,572 C384,588 396,582 400,572 Z" fill="#b9da9c"/>
      <path d="M-10,660 C20,640 50,656 60,684 C90,676 110,704 100,730 L100,800 H-10 Z M400,640 C374,628 346,646 340,672 C312,668 296,696 306,722 L300,800 H400 Z M110,760 C120,720 160,716 176,740 C196,716 240,720 250,756 L250,800 H110 Z" fill="#a9d18c"/>
      <rect x="0" y="776" width="390" height="204" fill="#b5d694"/><path d="M0,776 Q50,764 100,776 T200,776 T300,776 T390,774" fill="none" stroke="#9cc57c" stroke-width="3" stroke-linecap="round"/>
      <path d="M0,930 Q80,910 160,928 T320,922 T390,930 V980 H0 Z" fill="#a6cc84"/>
      ${fern(22, 792, 1.25, false)}${fern(372, 802, 1.35, true)}${fern(232, 794, .9, true)}${fern(126, 792, .8, false, "#6fb27a")}
      <!-- big leaves behind the tree's foot -->
      ${banana(34, 800, 150, -22, M1)}${banana(70, 806, 128, 12, M2)}${banana(10, 806, 110, -50, M2)}
      ${banana(352, 808, 150, 20, M1)}${banana(322, 812, 120, -14, M2)}${banana(384, 812, 112, 46, M2)}
      <!-- the tree -->
      ${P("M150,800 C166,740 168,640 166,560 C140,548 110,540 84,540 L84,516 C112,516 142,522 166,532 C166,470 168,420 160,372 C140,366 120,362 100,366 L98,346 C120,340 146,344 166,350 L170,330 H220 L224,348 C244,342 268,340 292,346 L290,366 C268,362 248,366 230,372 C224,430 224,520 226,600 C250,594 276,592 304,596 L304,620 C278,616 250,620 226,630 C226,690 230,750 244,800 C222,790 176,790 150,800 Z", "#b07a52", 3)}
      ${Ln("M184,780 C190,700 188,620 186,540 M206,784 C204,720 208,640 206,560 M196,500 C196,460 198,420 196,380", "#96633f", 2.8)}
      ${P("M152,790 C138,794 118,806 104,820 C122,822 142,816 158,810 Z", "#b07a52", 2.6)}${P("M242,790 C256,794 274,804 290,820 C272,822 254,816 238,810 Z", "#b07a52", 2.6)}${P("M184,792 C180,800 176,812 176,822 C186,820 196,812 200,800 Z", "#a57048", 2.4)}
      ${P("M168,470 C164,462 170,454 178,456 C184,450 194,454 192,462 C198,468 192,476 184,474 C178,480 168,478 168,470Z", "#9ccf7c", 2.2)}${P("M204,660 C200,652 206,644 214,646 C220,640 230,646 226,654 C230,662 222,668 216,664 C210,668 204,666 204,660Z", "#9ccf7c", 2.2)}
      ${swag(166, 596, 226, 560, 8)}${swag(166, 716, 228, 690, 8)}
      <!-- the crown: a dark layer under, the leaves, light tufts on top -->
      <path d="${CROWN}" fill="${D2}" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round" transform="translate(0 16)"/>
      ${leafy(CROWN, M1)}
      <path d="M52,238 C40,200 64,168 98,172 C98,132 138,106 172,122 C150,130 136,150 138,176 C104,176 86,204 96,236 C78,232 62,234 52,238 Z M196,96 C214,76 252,80 266,110 C246,106 228,112 218,126 C212,114 204,104 196,96 Z M286,124 C314,116 342,140 338,174 C324,160 304,156 290,162 C296,148 294,134 286,124 Z" fill="${L1}"/>
      ${veins("M70,300 C90,312 116,308 128,292 M252,304 C274,316 300,310 312,294 M150,232 C174,246 208,246 232,230 M262,212 C276,220 292,216 300,206 M168,318 C186,328 206,328 222,318 M300,262 C316,270 334,266 344,254 M44,286 C52,292 62,292 70,286 M180,170 C192,178 208,178 220,170")}
      <path d="${BOUGH_L}" fill="${D2}" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round" transform="translate(0 12)"/>${leafy(BOUGH_L, M1)}${veins("M36,528 C50,536 68,534 78,524 M50,500 C60,506 72,504 80,498")}
      <path d="${BOUGH_R}" fill="${D2}" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round" transform="translate(0 12)"/>${leafy(BOUGH_R, M1)}${veins("M304,620 C318,628 336,626 346,616 M312,594 C322,600 334,598 342,592")}
      <!-- vines: hanging from the crown and the boughs, and slung across -->
      ${vine(18, 344, 136, 1)}${vine(372, 300, 238, -1)}${vine(132, 384, 102, -1, M2)}${vine(262, 380, 136, 1, M2)}${vine(22, 580, 102, 1, M2)}${vine(374, 652, 68, -1)}
      ${swag(98, 372, 12, 470, 14)}${swag(296, 372, 350, 560, 26)}
      <!-- the top of the picture: the canopy closing over, with more vines -->
      <path d="M-10,-10 H400 V34 C384,52 362,44 352,30 C340,50 312,50 302,32 C288,50 262,48 254,30 C240,46 216,46 206,30 C192,48 166,48 156,30 C142,48 118,48 108,32 C94,50 68,48 60,30 C46,48 22,48 14,32 C6,40 -4,40 -10,34 Z" fill="${D1}" ${S(2.8)}/>
      <path d="M-10,-10 H400 V16 C380,30 360,26 350,14 C336,30 314,28 304,14 C288,30 264,28 256,14 C240,28 218,28 208,14 C192,30 168,28 158,14 C142,28 120,28 110,14 C94,30 70,28 62,14 C46,28 24,28 16,14 C8,22 -2,22 -10,16 Z" fill="${D2}"/>
      ${vine(62, 40, 102, 1, M2)}${vine(326, 40, 68, -1, M2)}${vine(222, 38, 34, 1)}
      <!-- the understory -->
      ${monstera(50, 752, 1.05, -8)}${monstera(18, 766, .8, -40, D2)}${monstera(344, 772, 1.05, 10)}${monstera(378, 780, .8, 38, D2)}
      ${log}${rock}${flower}
      ${brom(150, 916, 1)}${brom(352, 966, .8)}${brom(24, 968, .8)}
      ${shroom(214, 958, 1)}${shroom(226, 962, .7)}${shroom(110, 956, .8)}
      ${tuft(160, 966)}${tuft(60, 972)}${tuft(270, 968)}${tuft(318, 974)}${tuft(224, 926)}${tuft(16, 904)}${tuft(374, 920)}
      <g fill="${CREAM}" stroke="${INK}" stroke-width="1.6"><circle cx="176" cy="950" r="3.4"/><circle cx="324" cy="956" r="3"/><circle cx="84" cy="962" r="2.6"/></g>
    </svg>`.replace(/(\d\.\d)00/g, "$1");
  }

  // ================= small icons =================
  const ICON = {
    back: `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M14,5 L7,12 L14,19" fill="none" ${S(3.2)}/></svg>`,
    next: `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M10,5 L17,12 L10,19" fill="none" ${S(3.2)}/></svg>`,
    close: `<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M6,6 L18,18 M18,6 L6,18" fill="none" ${S(3.2)}/></svg>`,
    town: `<svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true"><path d="M3,21 V11 L8,6 L13,11 V21Z M13,21 V13 H21 V21Z" fill="#ffe08a" ${S(2)}/></svg>`,
    museum: `<svg viewBox="0 0 46 42" width="34" height="31" aria-hidden="true"><path d="M4,16 L23,4 L42,16 Z" fill="${STONE}" ${S(2.2)}/><path d="M7,16 H39 V20 H7Z" fill="${BRASS}" ${S(2)}/>
      <path d="M11,20 V34 M19,20 V34 M27,20 V34 M35,20 V34" fill="none" stroke="${INK}" stroke-width="5.4"/><path d="M11,20 V34 M19,20 V34 M27,20 V34 M35,20 V34" fill="none" stroke="${MARBLE}" stroke-width="2.6"/>
      <path d="M4,34 H42 V39 H4Z" fill="${STONE}" ${S(2.2)}/></svg>`,
    plaque: `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3" fill="${BRASS}" ${S(2)}/><path d="M7,10 H17 M7,14 H14" fill="none" ${S(2)}/></svg>`,
    // the plaque card's ornaments: a corner rosette and a little flourish to sit under a name
    rosette: `<svg viewBox="-12 -12 24 24" aria-hidden="true"><path d="M3,0 C6,-4 10,-4 11,0 C10,4 6,4 3,0Z M0,3 C-4,6 -4,10 0,11 C4,10 4,6 0,3Z" fill="${GOLD}" ${S(1.6)}/><circle r="5" fill="${GOLD}" ${S(1.9)}/><circle r="1.9" fill="${GOLD2}"/></svg>`,
    flourish: `<svg viewBox="0 0 120 14" width="120" height="14" aria-hidden="true"><path d="M8,7 H46 M74,7 H112" fill="none" stroke="${GOLD2}" stroke-width="2" stroke-linecap="round"/><circle cx="4" cy="7" r="2" fill="${GOLD2}"/><circle cx="116" cy="7" r="2" fill="${GOLD2}"/><path d="M60,1.500 L66,7 L60,12.500 L54,7 Z" fill="${CREAM}" ${S(1.6)}/><circle cx="49.500" cy="7" r="1.600" fill="${GOLD2}"/><circle cx="70.500" cy="7" r="1.600" fill="${GOLD2}"/></svg>`.replace(/(\d\.\d)00/g, "$1"),
  };

  window.MUSEUM_ART = { hall, portrait, framed, frame, PEOPLE, OUTFITS, DRINKS, TREATS, table, stand, cafeRoom, CAFE, tankRoom, TANK, zooRoom, ZOO, ICON, HALL: { guest: [174, 549, 118] } };
})();
