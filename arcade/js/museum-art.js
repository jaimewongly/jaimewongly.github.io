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
  const eyeDot = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="3" ry="3.9" fill="${INK}"/><circle cx="${x + 1}" cy="${y - 1.5}" r="1.1" fill="${CREAM}"/>`;
  const eyeBlue = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="4.3" ry="5" fill="#5aa2e6" ${S(1.9)}/><ellipse cx="${x}" cy="${y + .3}" rx="2" ry="2.7" fill="${INK}"/><circle cx="${x + 1.3}" cy="${y - 1.8}" r="1.2" fill="${CREAM}"/>`;
  const cheeks = `<ellipse cx="30.5" cy="66.5" rx="5.4" ry="3.3" fill="${CH}"/><ellipse cx="69.5" cy="66.5" rx="5.4" ry="3.3" fill="${CH}"/>`;
  const mouth = (open) => open ? `<path d="M45,67.5 Q50,74.5 55,67.5 Z" fill="#e8604e" ${S(2.2)}/>` : `<path d="M45,67.5 Q50,72 55,67.5" fill="none" ${S(2.4)}/>`;
  const brow = (x, col, tilt) => Ln(`M${x - 4},${48.5 + tilt} Q${x},${46.5} ${x + 4},${48.5 - tilt}`, col, 2);
  const head = `<path d="M43,76 V93 H57 V76Z" fill="${SKIN}" ${S(2.6)}/><circle cx="20.5" cy="58" r="5" fill="${SKIN}" ${S(2.6)}/><circle cx="79.5" cy="58" r="5" fill="${SKIN}" ${S(2.6)}/><ellipse cx="50" cy="53" rx="30" ry="28" fill="${SKIN}" ${S(2.8)}/>`;
  const shoulders = (c) => `<path d="M10,120 C10,100 26,92 43,90 Q50,98 57,90 C74,92 90,100 90,120 Z" fill="${c}" ${S(2.8)}/>`;
  const hand = (x, y, r = 6) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${SKIN}" ${S(2.4)}/>`;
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
      draw() {
        const H = "#4a342b", H2 = "#33221b";
        return `${P("M14,58 C10,22 32,9 50,9 C68,9 90,22 86,58 L89,120 H11 Z", H, 2.8)}${Ln("M24,74 V112 M76,74 V112", H2, 1.4)}
          ${shoulders("#a9d6a0")}${Ln("M43,90 Q50,98 57,90", INK, 2.4)}${head}
          ${P("M19.5,60 C15,28 34,14 50,14 C66,14 85,28 80.5,60 C80,50 78,44 76,40 C66,44 58,44 50,42 C42,44 34,44 24,40 C22,44 20,50 19.5,60 Z", H, 2.6)}
          ${Ln("M38,20 C36,27 35,33 35,39 M62,20 C64,27 65,33 65,39", H2, 1.3)}
          ${P("M19,52 C15,66 16,84 19,100 L27,99 C25,84 25,70 27.5,58 C25,57 21,55 19,52Z", H, 2.4)}${P("M81,52 C85,66 84,84 81,100 L73,99 C75,84 75,70 72.5,58 C75,57 79,55 81,52Z", H, 2.4)}
          ${brow(38.5, H, .8)}${brow(61.5, H, -.8)}${eyeBlue(38.5, 57.5)}${eyeBlue(61.5, 57.5)}${cheeks}${mouth(true)}
          <g fill="#c98a5e"><circle cx="35" cy="64" r="1"/><circle cx="39" cy="65.5" r="1"/><circle cx="43" cy="64" r="1"/><circle cx="57" cy="64" r="1"/><circle cx="61" cy="65.5" r="1"/><circle cx="65" cy="64" r="1"/><circle cx="47.5" cy="61.5" r=".9"/><circle cx="52.5" cy="61.5" r=".9"/></g>
          ${hand(62, 108, 6.4)}${hand(80, 106, 6.4)}${img(BEETLE("jewel"), 47, 62, 50)}`;
      },
    },
    Carley: {
      mat: "#fdeccb", line: "#1 Hamster Feeder.",
      draw() {
        const H = "#f6cf6e", H2 = "#dba63c";
        return `${P("M14,56 C10,22 32,9 50,9 C68,9 90,22 86,56 C91,72 90,86 82,93 C76,97 70,93 69,87 L31,87 C30,93 24,97 18,93 C10,86 9,72 14,56 Z", H, 2.8)}
          ${shoulders("#a8d4f0")}${Ln("M43,90 Q50,98 57,90", INK, 2.4)}${head}
          ${P("M19.5,58 C16,27 35,14 50,14 C66,14 84,27 80.5,58 C78,46 71,38 62,34 C52,45 34,47 19.5,58 Z", H, 2.6)}
          ${Ln("M60,17 C56,26 46,36 32,42 M68,21 C66,27 63,31 60,34", H2, 1.6)}
          ${P("M19,52 C15,62 15,74 18,84 C21,87 26,85 26,81 C25,72 25,64 27.5,57 C24,56 21,55 19,52Z", H, 2.4)}${P("M81,52 C85,62 85,74 82,84 C79,87 74,85 74,81 C75,72 75,64 73.5,57 C76,56 79,55 81,52Z", H, 2.4)}
          ${brow(38.5, H2, .6)}${brow(61.5, H2, -.6)}${eyeDot(38.5, 57.5)}${eyeDot(61.5, 57.5)}${cheeks}${mouth(false)}
          <g transform="translate(50 111) scale(.92)">${hamster()}</g>${hand(31, 107, 6.4)}${hand(69, 107, 6.4)}`;
      },
    },
    Baba: {
      mat: "#dcebf7", line: "Chess Tester Extraordinaire.",
      draw() {
        const H = "#3a2c28", H2 = "#231917";
        return `${shoulders("#f3c98a")}${P("M43,90 L50,99 L57,90 L62,93 L50,106 L38,93 Z", CREAM, 2.2)}${head}
          ${P("M19.5,56 C17,32 29,20 42,17 C42,8 52,2 62,4 C60,8 60,12 62,15 C74,19 83,31 80.5,56 C79,48 75,42 70,38 C66,42 60,42 56,37 C52,44 44,45 40,39 C36,44 30,44 26,41 C22,45 20,50 19.5,56 Z", H, 2.6)}
          ${Ln("M47,16 C47,11 51,7 56,6 M52,18 C52,14 55,11 58,10 M34,24 C32,30 32,35 33,40 M68,22 C70,28 70,32 69,36", H2, 1.6)}
          ${brow(38.5, H, 1)}${brow(61.5, H, -1)}${eyeDot(38.5, 57.5)}${eyeDot(61.5, 57.5)}${cheeks}${mouth(false)}
          <g transform="translate(73 110) scale(.92)">${queen()}</g>${hand(66, 108, 6.4)}`;
      },
    },
  };
  // the portrait alone, for the credits card
  const portrait = (name) => `<svg viewBox="0 2 100 116" aria-hidden="true"><rect x="0" y="2" width="100" height="116" fill="${PEOPLE[name].mat}"/>${PEOPLE[name].draw()}</svg>`;
  // a flat ochre frame round a w x h picture whose top-left is x,y
  function frame(x, y, w, h, inner) {
    const b = 8, X = x - b, Y = y - b, W = w + 2 * b, H = h + 2 * b, cx = x + w / 2;
    return `<rect x="${X}" y="${Y + 2.5}" width="${W}" height="${H}" rx="8" fill="${INK}"/>
      <path d="M${cx - 14},${Y + 1} C${cx - 13},${Y - 6} ${cx - 6},${Y - 5} ${cx - 5},${Y - 8} C${cx - 3},${Y - 12} ${cx + 3},${Y - 12} ${cx + 5},${Y - 8} C${cx + 6},${Y - 5} ${cx + 13},${Y - 6} ${cx + 14},${Y + 1} Z" fill="${GOLD}" ${S(2.2)}/><circle cx="${cx}" cy="${Y - 5}" r="2" fill="${GOLD2}"/>
      <rect x="${X}" y="${Y}" width="${W}" height="${H}" rx="8" fill="${GOLD}" ${S(2.4)}/>
      <rect x="${X + 3.8}" y="${Y + 3.8}" width="${W - 7.6}" height="${H - 7.6}" rx="5" fill="none" stroke="${GOLD2}" stroke-width="1.5"/>
      ${inner}
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="none" ${S(2)}/>
      ${[[X + 5, Y + 5], [X + W - 5, Y + 5], [X + 5, Y + H - 5], [X + W - 5, Y + H - 5]].map(([a, c]) => `<circle cx="${a}" cy="${c}" r="3.6" fill="${GOLD}" ${S(1.8)}/><circle cx="${a}" cy="${c}" r="1.2" fill="${GOLD2}"/>`).join("")}`;
  }
  const brassPlate = (cx, y, w, t, fs = 12.5, h = 22) => `<rect x="${cx - w / 2}" y="${y + 2.5}" width="${w}" height="${h}" rx="6" fill="${INK}"/>
    <rect x="${cx - w / 2}" y="${y}" width="${w}" height="${h}" rx="6" fill="${BRASS}" ${S(2.2)}/>
    <rect x="${cx - w / 2 + 3.2}" y="${y + 3.2}" width="${w - 6.4}" height="${h - 6.4}" rx="3.4" fill="none" stroke="${BRASS2}" stroke-width="1.3"/>
    ${txt(cx, y + h / 2 + fs * .36, t, fs)}`;

  // ================= the entrance hall =================
  // o: { fish: (id) => inner svg of a specimen, cake: (i) => image url or "", guest: svg string or "", drink, treat }
  // Three archways in one row at the same depth; through each, a plain-silhouette glimpse of the room (nothing is
  // given away here: the real things, found and not, are inside the rooms). Portraits above, one over each arch.
  const TOP = 84, FLOOR = 560, END = 616, ATOP = 250, A1 = [12, 124], A2 = [139, 251], A3 = [266, 378], TX = 195, TY = 514;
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
      <path d="M${TX - 33},${TY + 6} V${TY - 62} C${TX - 33},${TY - 94} ${TX + 33},${TY - 94} ${TX + 33},${TY - 62} V${TY + 6}" fill="${WOOD2}" ${S(2.3)}/>
      <g id="muHallGuest">${o.guest || ""}</g>
      ${table(TX, TY, 1, o.drink, o.treat)}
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
      ${frame(cx - 34, 116, 68, 78.9, `<svg x="${cx - 34}" y="116" width="68" height="78.9" viewBox="0 2 100 116"><rect x="0" y="2" width="100" height="116" fill="${PEOPLE[name].mat}"/>${PEOPLE[name].draw()}</svg>`)}
      <rect x="${cx - 27}" y="208" width="54" height="17" rx="4.5" fill="${BRASS}" ${S(1.8)}/>${txt(cx, 220.6, name, 11.5)}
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
  // where a seated guest (a closet drawing with viewBox -50 -40 300 290) goes behind a table at x,y, scale k
  const guestBox = (x, y, k) => { const H = 126 * k, W = H * 300 / 290; return { x: x - W / 2 + 3 * k, y: y - 108 * k, w: W, h: H }; };

  // ================= the café room =================
  // viewBox 0 0 390 600. The cupcake case is laid over it by the page (real buttons); the guest sits at the table.
  const CAFE = { w: 390, h: 600, table: [195, 478, 1.55], caseBox: [30, 44, 330, 250] };
  function cafeRoom(o) {
    const [tx, ty, tk] = CAFE.table, rows = o.rows || 3, [cx, cy, cw, ch] = CAFE.caseBox;
    const shelves = []; for (let r = 1; r < rows; r++) shelves.push(cy + (ch * r) / rows);
    const tile = []; for (let x = 0; x < 390; x += 39) tile.push(`M${x},546 l19.5,-9 l19.5,9 l-19.5,9 Z`);
    return `<svg class="mu-bg" viewBox="0 0 390 600" font-family='${FONT}' aria-hidden="true">
      <rect width="390" height="600" fill="#f2d9b6"/>
      <rect x="0" y="0" width="390" height="16" fill="${WOOD}"/><path d="M0,16 H390" ${S(2.5)}/><path d="M0,10 H390" stroke="${BRASS}" stroke-width="2.4"/>
      <rect x="0" y="392" width="390" height="130" fill="${WOOD}"/><path d="M0,392 H390" ${S(2.6)}/><path d="M0,400 H390" stroke="${BRASS}" stroke-width="2.6"/>
      <path d="M32,410 V522 M96,410 V522 M294,410 V522 M358,410 V522" stroke="#7a5038" stroke-width="2.4"/>
      <rect x="0" y="520" width="390" height="80" fill="#f8efdc"/><path d="${tile.join(" ")}" fill="#ecdcbf"/><path d="M0,520 H390" ${S(2.8)}/>
      <rect x="${cx - 8}" y="${cy - 8 + 3}" width="${cw + 16}" height="${ch + 16}" rx="12" fill="${INK}"/>
      <rect x="${cx - 8}" y="${cy - 8}" width="${cw + 16}" height="${ch + 16}" rx="12" fill="${GOLD}" ${S(2.6)}/>
      <rect x="${cx}" y="${cy}" width="${cw}" height="${ch}" rx="6" fill="#fdfaf2" ${S(2.4)}/>
      ${shelves.map((y) => `<path d="M${cx + 1.2},${y} h${cw - 2.4}" stroke="${BRASS2}" stroke-width="5"/><path d="M${cx + 1.2},${y - 2.5} h${cw - 2.4}" stroke="${INK}" stroke-width="1.4"/>`).join("")}
      <path d="M${tx - 62},${ty + 12} V${ty - 96} C${tx - 62},${ty - 150} ${tx + 62},${ty - 150} ${tx + 62},${ty - 96} V${ty + 12}" fill="${WOOD2}" ${S(2.6)}/>
      <g id="muCafeGuest"></g>
      ${table(tx, ty, tk, o.drink, o.treat)}
    </svg>`;
  }

  // ================= the aquarium room =================
  // viewBox 0 0 390 640: one big tank. The sea friends are laid over it by the page (real buttons).
  const TANK = { w: 390, h: 640,
    // where each friend swims: id -> [centre x, centre y, width, faces right]
    at: { royalfish: [200, 84, 90, 0], betta: [86, 112, 84, 0], pufferfish: [314, 116, 72, 1], goldfish: [76, 206, 76, 1], whaleshark: [232, 200, 168, 0], koi: [92, 300, 104, 1],
      jellyfish: [326, 296, 76, 0], whale: [216, 322, 150, 0], turtle: [104, 412, 108, 1], goldenkoi: [290, 420, 108, 0], rainbowfish: [196, 492, 78, 1], clownfish: [318, 514, 72, 0], starfish: [66, 536, 60, 0] } };
  function tankRoom() {
    const weed = (x, y, h, c, k = 1) => `<path d="M${x},${y} c${-8 * k},${-h * .25} ${8 * k},${-h * .5} 0,${-h * .75} c${-6 * k},${-h * .1} ${4 * k},${-h * .2} ${2 * k},${-h * .25}" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><path d="M${x},${y} c${-8 * k},${-h * .25} ${8 * k},${-h * .5} 0,${-h * .75} c${-6 * k},${-h * .1} ${4 * k},${-h * .2} ${2 * k},${-h * .25}" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round"/>`;
    const coral = (x, y, c) => `<g transform="translate(${x} ${y})">${P("M-4,0 V-18 C-12,-20 -16,-28 -14,-36 C-10,-36 -8,-30 -4,-28 V-44 C-4,-50 4,-50 4,-44 V-24 C8,-26 10,-32 14,-32 C16,-24 12,-16 4,-14 V0 Z", c, 2.4)}</g>`;
    return `<svg class="mu-bg" viewBox="0 0 390 640" aria-hidden="true">
      <rect width="390" height="640" fill="#5f6f9e"/>
      <rect x="14" y="26" width="362" height="570" rx="12" fill="#a8dcf0" ${S(3)}/>
      <path d="M15.5,150 H374.5 M15.5,300 H374.5 M15.5,450 H374.5" stroke="#bfe6f5" stroke-width="44" opacity=".55"/>
      <clipPath id="muClipTank"><rect x="15.5" y="27.5" width="359" height="567" rx="10.5"/></clipPath>
      <g clip-path="url(#muClipTank)">
        ${weed(40, 566, 150, "#6fb7a4")}${weed(58, 570, 96, "#8fcf8a", -1)}${weed(352, 566, 170, "#6fb7a4", -1)}${weed(334, 572, 110, "#8fcf8a")}${weed(236, 574, 70, "#8fcf8a", -1)}
        ${coral(150, 566, "#f39a8b")}${coral(262, 572, "#f6c46a")}
        ${P("M100,574 C100,556 118,548 132,554 C140,546 158,550 158,566 L160,580 H98 Z", "#b9b2a6", 2.4)}
        <path d="M10,560 Q60,540 120,556 T240,552 T380,548 V600 H10 Z" fill="#f1d89c" ${S(2.4)}/>
        <path d="M40,574 h10 M96,582 h8 M180,572 h10 M250,584 h8 M306,570 h10 M344,584 h8" stroke="#d9bd7c" stroke-width="2.4" stroke-linecap="round"/>
        ${P("M214,566 C214,558 226,558 226,566 Z", "#ffd9c2", 2)}${P("M286,580 C286,573 296,573 296,580 Z", CREAM, 2)}
      </g>
      <g fill="none" stroke="${CREAM}" stroke-width="2"><circle cx="150" cy="120" r="5"/><circle cx="160" cy="96" r="3.2"/><circle cx="146" cy="74" r="2.4"/><circle cx="262" cy="270" r="4.4"/><circle cx="270" cy="250" r="2.8"/><circle cx="40" cy="360" r="3.6"/><circle cx="48" cy="342" r="2.4"/><circle cx="350" cy="380" r="4"/><circle cx="356" cy="362" r="2.6"/><circle cx="150" cy="470" r="3"/></g>
      <rect x="14" y="26" width="362" height="570" rx="12" fill="none" ${S(3)}/>
      <rect x="6" y="590" width="378" height="44" rx="8" fill="${WOOD}" ${S(2.8)}/><path d="M8,600 H382" stroke="#7a5038" stroke-width="2"/>
    </svg>`;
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
    const leafy = (d) => `${P(d, "#8fcf8a", 2.8)}`;
    const veins = (d) => Ln(d, "#6fb878", 2.6);
    const fern = (x, y, k, flip) => { let f = ""; for (let i = 0; i < 6; i++) { const t = i / 5, yy = -12 - t * 50, len = 17 - t * 10; f += `<path d="M0,${yy} q${len * .6},${-len * .5} ${len},${-2} M0,${yy} q${-len * .6},${-len * .5} ${-len},${-2}" fill="none" stroke="#5fa870" stroke-width="5" stroke-linecap="round"/>`; }
      return `<g transform="translate(${x} ${y}) scale(${flip ? -k : k} ${k}) rotate(${flip ? 14 : -14})"><path d="M0,0 Q4,-36 0,-70" fill="none" stroke="#5fa870" stroke-width="4" stroke-linecap="round"/>${f}</g>`; };
    const tuft = (x, y) => `<path d="M${x - 8},${y} q-2,-12 -6,-16 M${x},${y} q1,-14 0,-20 M${x + 8},${y} q3,-10 7,-14" fill="none" stroke="#6fb27a" stroke-width="5" stroke-linecap="round"/>`;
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
    </g>`;
    const rock = `<g transform="translate(196 872)">${P("M-34,10 C-40,-8 -26,-26 -6,-26 C6,-34 30,-26 34,-8 C40,0 36,10 30,10 Z", "#c9c2b6", 2.8)}${Ln("M-18,-10 q6,-6 14,-4 M10,-14 q6,0 10,5", "#a9a295", 2.2)}
      ${P("M-34,4 C-36,-6 -26,-10 -20,-6 C-16,-12 -6,-8 -8,0 C-4,6 -12,12 -18,9 C-24,13 -34,10 -34,4Z", "#9ccf7c", 2.2)}</g>`;
    return `<svg class="mu-bg" viewBox="0 0 390 980" aria-hidden="true">
      <rect width="390" height="980" fill="#e7f1cf"/>
      <path d="M0,640 Q60,600 130,628 T260,616 T390,632 V800 H0Z" fill="#d6e8b8"/>
      <rect x="0" y="770" width="390" height="210" fill="#c9dfa6"/><path d="M0,770 Q50,760 100,770 T200,770 T300,770 T390,768" fill="none" stroke="#b2cf8c" stroke-width="3" stroke-linecap="round"/>
      ${fern(22, 790, 1.2, false)}${fern(372, 800, 1.3, true)}${fern(232, 792, .9, true)}
      ${P("M150,800 C166,740 168,640 166,560 C140,548 110,540 84,540 L84,516 C112,516 142,522 166,532 C166,470 168,420 160,372 C140,366 120,362 100,366 L98,346 C120,340 146,344 166,350 L170,330 H220 L224,348 C244,342 268,340 292,346 L290,366 C268,362 248,366 230,372 C224,430 224,520 226,600 C250,594 276,592 304,596 L304,620 C278,616 250,620 226,630 C226,690 230,750 244,800 C222,790 176,790 150,800 Z", "#b07a52", 3)}
      ${Ln("M184,780 C190,700 188,620 186,540 M206,784 C204,720 208,640 206,560 M196,500 C196,460 198,420 196,380 M186,350 V340 M206,352 V342", "#96633f", 2.8)}
      ${P("M150,800 C138,804 124,812 112,818 C124,818 140,814 152,812 Z", "#b07a52", 2.6)}${P("M244,800 C256,804 268,810 280,818 C266,818 252,814 242,812 Z", "#b07a52", 2.6)}
      ${leafy("M24,330 C0,300 6,250 36,236 C20,190 52,150 92,156 C92,110 140,84 176,104 C196,62 262,66 276,110 C314,96 356,128 350,172 C388,190 394,248 362,272 C378,312 348,350 310,344 C296,372 250,378 228,356 C210,378 170,378 156,356 C132,378 88,372 78,344 C54,352 32,346 24,330 Z")}
      ${veins("M70,300 C90,312 116,308 128,292 M252,304 C274,316 300,310 312,294 M150,232 C174,246 208,246 232,230 M96,214 C108,222 124,220 132,210 M262,212 C276,220 292,216 300,206 M176,150 C190,158 208,156 220,146 M168,318 C186,328 206,328 222,318")}
      ${leafy("M8,540 C-6,512 10,480 38,480 C50,456 92,458 102,484 C126,490 130,526 108,540 C104,566 66,576 48,560 C30,566 12,556 8,540 Z")}${veins("M36,528 C50,536 68,534 78,524 M50,500 C60,506 72,504 80,498")}
      ${leafy("M276,622 C262,596 278,566 306,568 C320,548 360,552 368,578 C390,588 388,622 366,632 C358,656 322,662 308,646 C292,650 280,638 276,622 Z")}${veins("M304,620 C318,628 336,626 346,616 M312,594 C322,600 334,598 342,592")}
      ${leafy("M14,760 C4,738 22,714 46,720 C60,702 88,712 88,734 C100,746 92,766 76,766 Z")}${leafy("M312,776 C304,754 322,732 346,740 C362,726 386,740 382,762 C390,772 382,782 372,782 Z")}
      ${log}${rock}${flower}
      ${tuft(160, 960)}${tuft(60, 968)}${tuft(270, 966)}${tuft(340, 972)}${tuft(224, 924)}${tuft(16, 900)}${tuft(374, 916)}
      <g fill="${CREAM}" stroke="${INK}" stroke-width="1.6"><circle cx="176" cy="948" r="3.4"/><circle cx="324" cy="954" r="3"/><circle cx="110" cy="958" r="2.6"/></g>
    </svg>`;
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
  };

  window.MUSEUM_ART = { hall, portrait, PEOPLE, DRINKS, TREATS, table, guestBox, cafeRoom, CAFE, tankRoom, TANK, zooRoom, ZOO, ICON, HALL: { TX, TY } };
})();
