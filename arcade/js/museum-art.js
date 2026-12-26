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
  const curl = (d, dl) => `<g class="mu-steam" style="animation-delay:${dl}s"><path d="${d}" fill="none" stroke="${CREAM}" stroke-width="5" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${SOFT}" stroke-width="1.6" stroke-linecap="round"/></g>`;
  const steam = curl("M-5,-22 c-4,-5 4,-8 0,-13", 0) + curl("M5,-23 c-4,-5 4,-8 0,-13", -2);
  // saucer / cup: a drink with a saucer leaves it on the table when the guest sips; only the cup lifts.
  // sip: the point of the drink that goes to the guest's mouth (the straw's tip, or the rim on the guest's side), and
  // how far it tips towards them, in degrees
  const DRINKS = [
    { name: "tea", sip: [13, -13, 14], saucer: `<ellipse cx="0" cy="6" rx="21" ry="6" fill="${CREAM}" ${S(3)}/>`, draw() { return this.saucer + this.cup(); }, cup: () => `<path d="M13,-8 C24,-10 24,3 11,2" fill="none" ${S(3.2)}/>
      <path d="M-14,-13 H14 C14,-2 10,6 0,6 C-10,6 -14,-2 -14,-13 Z" fill="${CREAM}" ${S(3.2)}/><ellipse cx="0" cy="-13" rx="14" ry="4.2" fill="#d9a05e" ${S(3)}/>${steam}` },
    { name: "hot cocoa", sip: [13, -19, 14], draw: () => `<path d="M13,-12 C26,-14 26,4 12,2" fill="none" ${S(3.2)}/><path d="M-14,-19 H14 V2 C14,7 10,9 6,9 H-6 C-10,9 -14,7 -14,2 Z" fill="#f39a8b" ${S(3.2)}/>
      <path d="M-14,-6 H14" stroke="${CREAM}" stroke-width="3"/><ellipse cx="0" cy="-19" rx="14" ry="4.4" fill="#8a5c40" ${S(3)}/>
      <rect x="-8" y="-23.5" width="7" height="6" rx="2" fill="${CREAM}" ${S(2)}/><rect x="1" y="-22.5" width="7" height="6" rx="2" fill="${CREAM}" ${S(2)}/>${steam.replace(/-22|-23/g, "-28").replace(/-13 M/g, "-12 M")}` },
    { name: "lemonade", sip: [11, -43, 4], draw: () => `<path d="M5,-24 L11,-42" ${S(6.4)}/><path d="M5,-24 L11,-42" stroke="#f39a8b" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M-12,-26 H12 L9,9 H-9 Z" fill="${CREAM}" ${S(3.2)}/><path d="M-10.6,-14 H10.6 L8.6,6.4 H-8.6 Z" fill="#ffe08a"/>
      <circle cx="-12" cy="-25" r="7" fill="#ffe9a6" ${S(2.6)}/><path d="M-12,-25 v-6 M-12,-25 l5,3 M-12,-25 l-5,3" stroke="#e2b04a" stroke-width="1.6" stroke-linecap="round"/>
      <rect x="-5" y="-9" width="6" height="6" rx="1.5" fill="${CREAM}" opacity=".9"/><rect x="2" y="-2" width="5" height="5" rx="1.5" fill="${CREAM}" opacity=".9"/>` },
    { name: "a latte", sip: [15, -12, 14], saucer: `<ellipse cx="0" cy="7" rx="22" ry="6" fill="${CREAM}" ${S(3)}/>`, draw() { return this.saucer + this.cup(); }, cup: () => `<path d="M15,-8 C27,-10 26,4 12,3" fill="none" ${S(3.2)}/>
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
  // the cast's plain dark eyes. o.lash: one little lash at each outer corner, as the cast has.
  const eyesOf = (o = {}) => [40.5, 59.5].map((x, i) => { const d = i ? 1 : -1;
    return `<ellipse cx="${x}" cy="57.5" rx="3.5" ry="5.5" fill="#fffaf2"/><ellipse cx="${x}" cy="57.5" rx="2.4" ry="4.5" fill="${INK}"/><circle cx="${x + .8}" cy="55.2" r=".9" fill="#fff"/>${o.lash ? Ln(`M${x + d * 2.7},53.6 l${d * 3},-2.4`, INK, 1.8) : ""}`; }).join("");
  const cheeks = `<ellipse cx="31" cy="66.5" rx="5" ry="3" fill="${CH}"/><ellipse cx="69" cy="66.5" rx="5" ry="3" fill="${CH}"/>`;
  const mouth = `<path d="M46,67 Q50,71 54,67" fill="none" ${S(2.2)}/>`;
  const brows = (col) => Ln("M36.5,48.5 Q40.5,46.6 44.5,48.2 M55.5,48.2 Q59.5,46.6 63.5,48.5", col, 1.8);
  const neck = `<path d="M43,76 V94 H57 V76Z" fill="${SKIN}" ${S(2.6)}/>`;
  const head = `<circle cx="20.5" cy="58" r="5" fill="${SKIN}" ${S(2.6)}/><circle cx="79.5" cy="58" r="5" fill="${SKIN}" ${S(2.6)}/><ellipse cx="50" cy="53" rx="30" ry="28" fill="${SKIN}" ${S(2.8)}/>`;
  const torso = (c) => `<path d="M9,122 C9,101 25,92 43,90 Q50,99 57,90 C75,92 91,101 91,122 Z" fill="${c}" ${S(2.8)}/>`;
  const MAT = "#dcebf7";   // one sky-blue background for all three portraits
  const hand = (x, y, r = 6.4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${SKIN}" ${S(2.4)}/>`;
  const OUTFITS = {
    // a round-neck sweater: a ribbed neckband (little ticks all the way round) and two soft cables down the chest
    crew: (c, c2) => { const cable = (x) => Ln(`M${x},104 q4,3 0,6 q-4,3 0,6 q4,3 0,6`, c2, 1.7) + Ln(`M${x - 4.5},103 V122 M${x + 4.5},103 V122`, c2, 1.2);
      return `${torso(c)}${cable(30)}${cable(70)}<path d="M40.5,89.5 Q50,102 59.5,89.5 L63,92 Q50,108 37,92 Z" fill="${c}" ${S(2.2)}/>${Ln("M40.2,93 l-1.3,2.6 M43.6,96 l-1.3,2.8 M47.4,98 l-.6,3 M51.4,98.3 l.3,3 M55.2,96.8 l1.1,2.8 M58.6,94.2 l1.5,2.5", c2, 1.3)}`; },
    // a hand-knit sweater: a zigzag band across the chest, a row of dots under it, ribbing at the neck
    knit: (c, c2, c3 = c2) => { let zig = ""; for (let x = 10; x < 90; x += 8) zig += ` l4,-5 l4,5`; let dots = ""; for (let x = 16; x < 90; x += 8) dots += `<circle cx="${x}" cy="113.5" r="1.2" fill="${c3}"/>`;
      return `${torso(c)}<clipPath id="muKnit"><path d="M9,122 C9,101 25,92 43,90 Q50,99 57,90 C75,92 91,101 91,122 Z"/></clipPath><g clip-path="url(#muKnit)">${Ln("M10,109" + zig, c2, 2.4)}${Ln("M10,104.5" + zig, c3, 1.5)}${dots}</g>${torso("none")}
        <path d="M38,91 C38,85 62,85 62,91 V95 C62,101 38,101 38,95 Z" fill="${c}" ${S(2.4)}/>${Ln("M42.5,89 V97.5 M47.5,88 V98.5 M52.5,88 V98.5 M57.5,89 V97.5", c3, 1.6)}`; },
    // a field shirt: open collar, buttons, a chest pocket and a tiny beetle pin
    explorer: (c, c2) => `${torso(c)}${Ln("M50,100 V122", c2, 1.6)}<circle cx="50" cy="106" r="1.3" fill="${INK}"/><circle cx="50" cy="114" r="1.3" fill="${INK}"/>
      <path d="M43,89.5 L50,99.5 L40,104 L34,93 Z" fill="${c}" ${S(2.2)}/><path d="M57,89.5 L50,99.5 L60,104 L66,93 Z" fill="${c}" ${S(2.2)}/>
      <path d="M19,107 H33 V118 H19 Z" fill="${c}" ${S(1.9)}/><path d="M18,106 H34 L32.5,110.5 H19.5 Z" fill="${c2}" ${S(1.8)}/><circle cx="26" cy="108.3" r="1" fill="${INK}"/>
      <g transform="translate(26 99.5)"><path d="M-3.4,-1.5 l-2,-1.6 M3.4,-1.5 l2,-1.6 M-3.6,1.5 l-2,1.6 M3.6,1.5 l2,1.6" stroke="${INK}" stroke-width="1.1" stroke-linecap="round"/><ellipse rx="3.4" ry="4.2" fill="#e8604e" ${S(1.4)}/><path d="M0,-2 V4.2" stroke="${INK}" stroke-width="1"/><circle cx="-1.6" cy="1" r=".7" fill="${INK}"/><circle cx="1.6" cy="1" r=".7" fill="${INK}"/><path d="M-3,-2 Q0,-5.4 3,-2 Z" fill="${INK}"/></g>`,
  };
  const wear = (p) => OUTFITS[p.outfit[0]](p.outfit[1], p.outfit[2], p.outfit[3]);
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
      mat: MAT, line: "Chief Beetle Finder and Bug Catcher. She played every single game and found every beetle.",
      outfit: ["explorer", "#cdbf8c", "#b5a56e"],   // khaki field shirt
      lash: true,
      headBeetle: true,              // the ladybird on her head
      draw(v) {
        const c = { ...this, ...v };
        const H = "#4a342b";
        // long, straight and simple: one curtain behind, one soft fringe in front
        return `${P("M15,58 C11,22 32,9 50,9 C68,9 89,22 85,58 C86,80 88,100 90,122 H10 C12,100 14,80 15,58 Z", H, 2.8)}
          ${neck}${wear(c)}${head}
          ${P("M19.5,60 C15,28 34,13.5 50,13.5 C66,13.5 85,28 80.5,60 C80,52 78,46 75,41 C67,45 58,45.5 50,43 C42,45.5 33,45 25,41 C22,46 20,52 19.5,60 Z", H, 2.6)}
          ${brows(H)}${eyesOf(c)}${cheeks}${mouth}
          <g fill="#c98a5e"><circle cx="35" cy="63" r=".9"/><circle cx="38.5" cy="64.6" r=".9"/><circle cx="42" cy="63" r=".9"/><circle cx="58" cy="63" r=".9"/><circle cx="61.5" cy="64.6" r=".9"/><circle cx="65" cy="63" r=".9"/></g>
          ${hand(69, 111)}${hand(87, 109)}${img(BEETLE("jewel"), 55, 68, 48)}${c.headBeetle ? img(BEETLE("ladybird"), 55, 9, 19, { tf: "rotate(24 64.5 18.5)" }) : ""}`;
      },
    },
    Carley: {
      mat: MAT, line: "#1 Hamster Feeder.",
      outfit: ["knit", "#a9c4e6", "#b7a3dc", "#f2a5bf"],   // hand-knit: dusty blue, lavender cables, pink ribs (Jaime asked for this mix)
      lash: true,
      draw(v) {
        const c = { ...this, ...v };
        const H = "#f6cf6e", H2 = "#dba63c";
        // a soft bob to the shoulders: one shape behind, one swept fringe in front
        return `${P("M15,56 C11,22 32,9 50,9 C68,9 89,22 85,56 C88,70 88,82 84,90 C80,95 72,94 70,89 L30,89 C28,94 20,95 16,90 C12,82 12,70 15,56 Z", H, 2.8)}
          ${neck}${wear(c)}${head}
          ${P("M19.5,59 C16,27 35,13.5 50,13.5 C66,13.5 84,27 80.5,59 C79,48 73,39 63,34 C52,45 35,49 19.5,59 Z", H, 2.6)}
          ${Ln("M62,19 C58,27 52,33 44,38", H2, 1.5)}
          ${brows(H2)}${eyesOf(c)}${cheeks}${mouth}
          <g transform="translate(79 97) scale(.7)">${hamster()}</g>`;
      },
    },
    Baba: {
      mat: MAT, line: "Chess Tester and Resident Grandmaster.",
      outfit: ["crew", "#f39a4b", "#d97c30"],   // the orange round-neck sweater
      draw(v) {
        const c = { ...this, ...v };
        const H = "#3a2c28", H2 = "#231917";
        return `${neck}${wear(c)}${head}
          ${P("M19.5,56 C17,32 29,20 42,17 C42,8 52,2 62,4 C60,8 60,12 62,15 C74,19 83,31 80.5,56 C79,48 75,42 70,38 C66,42 60,42 56,37 C52,44 44,45 40,39 C36,44 30,44 26,41 C22,45 20,50 19.5,56 Z", H, 2.6)}
          ${Ln("M46,17 C46,11 50,7 56,6 M51,18.5 C51,14 54,10.5 58,9.5 M56,19 C56,16 58,13.5 60,12.5 M30,36 C33,31 38,28 44,27", "#5a4640", 1.6)}
          ${brows(H)}${eyesOf(c)}${cheeks}${mouth}
          <g transform="translate(80 115) scale(.92)">${queen()}</g>${hand(73, 113)}`;
      },
    },
  };
  // the portrait alone
  const portrait = (name, v) => `<svg viewBox="0 2 100 116" aria-hidden="true"><rect x="0" y="2" width="100" height="116" fill="${PEOPLE[name].mat}"/>${PEOPLE[name].draw(v)}</svg>`;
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
  const framed = (name, v) => frame(0, 2, 100, 116, `<svg x="0" y="2" width="100" height="116" viewBox="0 2 100 116"><rect x="0" y="2" width="100" height="116" fill="${PEOPLE[name].mat}"/>${PEOPLE[name].draw(v)}</svg>`);
  const brassPlate = (cx, y, w, t, fs = 12.5, h = 22) => `<rect x="${cx - w / 2}" y="${y + 2.5}" width="${w}" height="${h}" rx="6" fill="${INK}"/>
    <rect x="${cx - w / 2}" y="${y}" width="${w}" height="${h}" rx="6" fill="${BRASS}" ${S(2.2)}/>
    <rect x="${cx - w / 2 + 3.2}" y="${y + 3.2}" width="${w - 6.4}" height="${h - 6.4}" rx="3.4" fill="none" stroke="${BRASS2}" stroke-width="1.3"/>
    ${txt(cx, y + h / 2 + fs * .36, t, fs)}`;

  // ================= the entrance hall =================
  // o: { fish: (id) => inner svg of a specimen, cake: (i) => image url or "" }
  // No guest and no table food here (Jaime, round 3: the café arch was too busy): the friend is met inside the café.
  // Three archways in one row at the same depth; through each, a plain-silhouette glimpse of the room (nothing is
  // given away here: the real things, found and not, are inside the rooms). Portraits above, one over each arch.
  const TOP = 84, FLOOR = 560, END = 772, END_MIN = 632, ATOP = 250, A1 = [12, 124], A2 = [139, 251], A3 = [266, 378];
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
      <g fill="none" stroke="${CREAM}" stroke-width="1.7"><g class="mu-bub" style="animation-duration:7s"><circle cx="66" cy="396" r="3.4"/><circle cx="72" cy="380" r="2.2"/><circle cx="64" cy="366" r="1.6"/></g><g class="mu-bub" style="animation-duration:9s;animation-delay:-4s"><circle cx="100" cy="448" r="3"/><circle cx="96" cy="434" r="2"/></g></g>
      <rect x="20" y="298" width="96" height="226" rx="7" fill="none" ${S(2.8)}/>
      <rect x="16" y="520" width="104" height="26" rx="4" fill="${WOOD}" ${S(2.4)}/><rect x="46" y="527" width="44" height="12" rx="3" fill="${BRASS}" ${S(1.6)}/>
    </g>`;

    // the café: just a little of its air (menu-board corner, a lamp, cups on a shelf, the counter with its cake dome)
    const cafe = `<clipPath id="muClipC"><path d="${arch(A2[0], A2[1], ATOP, FLOOR)}"/></clipPath>
    <g clip-path="url(#muClipC)">
      <rect x="130" y="240" width="130" height="330" fill="#f2d9b6"/>
      <g class="mu-sway" style="transform-origin:195px 250px"><path d="M195,250 V318" ${S(2)}/><path d="M184,334 H206 L216,376 H174 Z" fill="#fff1c9" opacity=".6"/><path d="M179,334 C179,312 211,312 211,334 Z" fill="#f39a8b" ${S(2.4)}/><circle cx="195" cy="337" r="4" fill="#ffe08a" ${S(1.8)}/></g>
      <rect x="126" y="300" width="50" height="46" rx="5" fill="${WOOD2}" ${S(2.2)}/><rect x="131" y="305" width="40" height="36" rx="2.5" fill="#6b4a3a" ${S(1.6)}/><path d="M148,315 H166 M148,324 H162 M148,333 H166" stroke="#fff1dc" stroke-width="1.8" stroke-linecap="round"/>
      <rect x="206" y="402" width="60" height="6" rx="2" fill="${WOOD2}" ${S(2)}/>
      <path d="M212,390 h14 v6 c0,4 -3,6 -7,6 s-7,-2 -7,-6 Z" fill="${CREAM}" ${S(1.9)}/><path d="M226,392 c5,0 5,6 0,6" fill="none" ${S(1.8)}/><path d="M234,392 h12 v5 c0,3 -2,5 -6,5 s-6,-2 -6,-5 Z" fill="#bfe7e4" ${S(1.9)}/>
      <rect x="130" y="470" width="130" height="80" fill="${WOOD}"/><path d="M130,484 H260" stroke="${BRASS}" stroke-width="2.2"/>
      <rect x="148" y="494" width="40" height="44" rx="5" fill="${WOOD2}" ${S(2)}/><rect x="202" y="494" width="40" height="44" rx="5" fill="${WOOD2}" ${S(2)}/>
      <rect x="130" y="462" width="130" height="11" rx="3" fill="${MARBLE}" ${S(2.4)}/>
      <g transform="translate(172 462)"><path d="M-4,0 V-9 H4 V0 Z" fill="${CREAM}" ${S(2)}/><ellipse cx="0" cy="-9" rx="24" ry="5" fill="${CREAM}" ${S(2.2)}/>
        ${sil(o.cake(1) ? img(o.cake(1), -19, -32, 19) + img(o.cake(4), 0, -32, 19) : "", ".3")}
        <path d="M-21,-11 C-21,-42 21,-42 21,-11" fill="#eef8f8" fill-opacity=".45" ${S(2.2)}/><circle cx="0" cy="-36" r="3" fill="${GOLD}" ${S(1.8)}/></g>
      <g transform="translate(226 462)"><path d="M-8,-12 h16 v6 c0,4 -3,6 -8,6 s-8,-2 -8,-6 Z" fill="${CREAM}" ${S(2)}/><path d="M-8,-21 h16 v6 c0,4 -3,6 -8,6 s-8,-2 -8,-6 Z" fill="#ffe08a" ${S(2)}/><path d="M8,-19 c6,0 6,7 0,7 M8,-10 c6,0 6,7 0,7" fill="none" ${S(1.9)}/></g>
      <rect x="130" y="546" width="130" height="20" fill="#ead7b6"/><path d="M130,546 H260" ${S(2.2)}/>
    </g>`;

    const bugAt = [["hercules", 306, 392, 32, 8], ["scarab", 314, 516, 24, 18], ["ladybird", 282, 304, 22, 24], ["jewel", 338, 296, 24, 38], ["rosalia", 348, 356, 24, -34], ["rhino", 300, 322, 24, -20]];
    const bugs = `<clipPath id="muClipB"><path d="${arch(A3[0], A3[1], ATOP, FLOOR)}"/></clipPath>
    <g clip-path="url(#muClipB)">
      <rect x="256" y="240" width="140" height="330" fill="#e7f1cf"/><rect x="256" y="540" width="140" height="30" fill="#c9dfa6"/>
      <!-- the branches run on past the arch, which crops them (Jaime, 2026-12-25: they stopped short of it) -->
      <path d="M302,564 C308,520 306,470 304,424 C290,412 274,394 248,371 L256,357 C276,375 296,394 306,400 C306,380 308,362 307,340 H337 C336,364 337,382 340,398 C350,390 372,372 394,351 L402,365 C380,386 356,408 342,422 C340,470 340,520 348,564 Z" fill="#b07a52" ${S(2.8)}/>
      <path d="M316,552 C318,520 316,490 315,460 M332,556 C330,530 333,500 331,476 M322,440 C322,420 324,400 323,380" fill="none" stroke="#96633f" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M260,342 C254,312 272,290 292,296 C296,272 328,264 342,282 C362,272 390,290 388,318 C396,334 390,354 374,354 C364,364 350,360 344,352 C334,362 314,362 306,352 C294,362 276,360 270,352 C264,352 260,348 260,342 Z" fill="#8fcf8a" ${S(2.8)}/>
      <path d="M276,330 C286,336 298,334 304,326 M330,334 C342,340 354,336 360,328 M308,302 C316,306 326,304 332,298" fill="none" stroke="#6fb878" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M276,564 C270,546 276,534 272,520 M288,564 C290,548 284,540 290,528 M364,564 C368,546 360,536 366,520 M354,564 C352,552 358,544 354,534" fill="none" stroke="#6fb27a" stroke-width="6" stroke-linecap="round"/>
      ${sil(bugAt.map(([id, x, y, w, r]) => img(BEETLE(id), x, y, w, { tf: `rotate(${r} ${x + w / 2} ${y + w / 2})` })).join(""), ".5")}
      <g class="mu-climb">${sil(img(BEETLE("stag"), 303, 452, 28), ".5")}</g>
    </g>`;
    const star = (x, y) => `<path transform="translate(${x} ${y})" d="M0,-7 L2,-2.300 L7,-2 L3.200,1.300 L4.400,6.300 L0,3.700 L-4.400,6.300 L-3.200,1.300 L-7,-2 L-2,-2.300 Z" fill="#e0b04a" ${S(1.6)}/>`;
    const done = o.done || {};

    const surround = (a) => `<path d="${arch(a[0] - 7, a[1] + 7, ATOP - 7, FLOOR)}" fill="${STONE}" ${S(2.5)}/>`;
    const rim = (a) => `<path d="${arch(a[0], a[1], ATOP, FLOOR)}" fill="none" ${S(2.8)}/>`;
    const person = (cx, name) => `<g class="mu-tap" data-person="${name}" role="button" tabindex="0" aria-label="${name}: very special thanks">
      ${frame(cx - 31, 127, 62, 72, `<svg x="${cx - 31}" y="127" width="62" height="72" viewBox="0 2 100 116"><rect x="0" y="2" width="100" height="116" fill="${PEOPLE[name].mat}"/>${PEOPLE[name].draw()}</svg>`)}
      <rect x="${cx - 27}" y="217" width="54" height="17" rx="4.5" fill="${BRASS}" ${S(1.8)}/>${txt(cx, 229.6, name, 11.5)}
      <rect x="${cx - 46}" y="102" width="92" height="134" fill="transparent"/></g>`;
    // The floor in front of the arches is as deep as the screen allows (o.end, the picture's bottom edge in its own
    // units): it shrinks before anything else, so the whole hall and its room buttons fit on a phone (Jaime,
    // 2026-12-25: on an iPhone 11 the buttons were cut off). Everything standing on it scales with its depth.
    const end = Math.round(Math.max(END_MIN, Math.min(END, o.end || END))), deep = (end - FLOOR) / (END - FLOOR), D = end - FLOOR;
    const kk = +(0.62 + 0.38 * deep).toFixed(3), at = (t) => FLOOR + t * D;
    // ---- glow-up (Mr. Picky round 2, 2026-12-25): a marble floor, a short runner, and things to look at ----
    // the marble: big cream slabs in perspective, a little rose inset where four corners meet, and a few soft veins
    const VX = 195, VY = 330, sc = (y) => (y - VY) / (FLOOR - VY), fx = (xb, y) => VX + (xb - VX) * sc(y);
    let tiles = "", insets = "";
    const rows = [0, 0.2, 0.46, 0.8].map(at).filter((y) => y < end);
    for (let xb = -116; xb <= 506; xb += 58) tiles += `M${fx(xb, FLOOR).toFixed(1)},${FLOOR} L${fx(xb, end + 4).toFixed(1)},${end + 4} `;
    rows.slice(1).forEach((y) => { tiles += `M0,${y.toFixed(1)} H390 `; });
    rows.slice(1).forEach((y, j) => { for (let xb = -116 + (j % 2 ? 58 : 0); xb <= 506; xb += 116) { const x = fx(xb, y), w = 5.5 * sc(y); insets += `M${x.toFixed(1)},${(y - w).toFixed(1)} l${w.toFixed(1)},${w.toFixed(1)} l${(-w).toFixed(1)},${w.toFixed(1)} l${(-w).toFixed(1)},${(-w).toFixed(1)} Z `; } });
    const veins = [[30, .3, 1], [252, .62, -1], [120, .86, 1], [340, .14, -1]].filter(([, t]) => at(t) < end - 8).map(([x, t, k]) => { const y = at(t);
      return `M${x},${y.toFixed(1)} q${12 * k},${4} ${22 * k},${-2} t${20 * k},${5}`; }).join(" ");
    const marble = `<rect x="0" y="${FLOOR}" width="390" height="${D + 4}" fill="#f6eedf"/>
      <path d="${tiles}" stroke="#e3d3b9" stroke-width="2"/><path d="${veins}" fill="none" stroke="#e8dcc8" stroke-width="2.2" stroke-linecap="round"/>
      <path d="${insets}" fill="#e8b4a8" ${S(1.4)}/>
      <rect x="0" y="${FLOOR}" width="390" height="7" fill="#e6d6bc"/>`;
    // the runner: just from the café's arch, a short way into the hall, with gold edging and a fringed end
    const rEnd = at(0.42), rw0 = 44, rw1 = 52;
    let fringe = ""; for (let x = 195 - rw1 + 5; x <= 195 + rw1 - 5; x += 6) fringe += `M${x},${(rEnd + 1).toFixed(1)} v${(4 * kk).toFixed(1)} `;
    const runner = `<path d="M${195 - rw0},${FLOOR} H${195 + rw0} L${195 + rw1},${rEnd.toFixed(1)} H${195 - rw1} Z" fill="#e0564a" ${S(2.4)}/>
      <path d="M${195 - rw0 + 6},${FLOOR + 2} L${195 - rw1 + 7},${(rEnd - 5).toFixed(1)} H${195 + rw1 - 7} L${195 + rw0 - 6},${FLOOR + 2}" fill="none" stroke="${GOLD}" stroke-width="2.6"/>
      <path d="${fringe}" stroke="${GOLD}" stroke-width="2" stroke-linecap="round"/>`;
    // a stone plinth (feet at 0,0) with something on top, and a little brass plate
    const plinth = (x, y, top) => `<g transform="translate(${x} ${y.toFixed(1)}) scale(${(kk * 1.3).toFixed(3)})">
      <ellipse cx="0" cy="1" rx="22" ry="4" fill="#000" opacity=".07"/>
      <rect x="-19" y="-8" width="38" height="8" rx="2" fill="${STONE}" ${S(2.2)}/><rect x="-14" y="-38" width="28" height="30" fill="${STONE}" ${S(2.2)}/>
      <path d="M-8,-36 V-10 M8,-36 V-10" stroke="#efdfc4" stroke-width="2.4"/>
      <rect x="-20" y="-46" width="40" height="8" rx="2" fill="${STONE}" ${S(2.2)}/><rect x="-8" y="-28" width="16" height="8" rx="2" fill="${BRASS}" ${S(1.4)}/>
      <g transform="translate(0 -46)">${top}</g></g>`;
    const bowl = `<circle cx="0" cy="-15" r="15" fill="#bfe6f5" ${S(2.2)}/><path d="M-13.4,-21 Q0,-17 13.4,-21 A15 15 0 0 1 -13.4,-21 Z" fill="#e3f4fb"/>
      <svg x="-11" y="-21" width="22" height="16.5" viewBox="-4 -3 128 96">${o.fish("goldfish")}</svg>
      <ellipse cx="0" cy="-29" rx="9" ry="2.6" fill="#e3f4fb" ${S(1.8)}/><path d="M-9,-10 q-2,-6 0,-11" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".8"/>`;
    const dome = `<ellipse cx="0" cy="-2" rx="15" ry="3.4" fill="${WOOD2}" ${S(2)}/>${img(BEETLE("golden"), -10, -24, 20)}
      <path d="M-13,-3 C-13,-34 13,-34 13,-3" fill="#eef8f8" fill-opacity=".4" ${S(2)}/><path d="M-7,-24 q3,-4 7,-5" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/><circle cx="0" cy="-29" r="2.4" fill="${GOLD}" ${S(1.4)}/>`;
    const cakeU = o.cake && o.cake(1);
    const cupcake = cakeU ? img(cakeU, -14, -28, 28)
      : `<path d="M-10,-2 L-12,-14 H12 L10,-2 Z" fill="#f39a8b" ${S(2)}/><path d="M-13,-14 C-16,-22 -6,-26 0,-24 C6,-26 16,-22 13,-14 Z" fill="#fff1f4" ${S(2)}/><circle cx="0" cy="-27" r="3.2" fill="#e5534b" ${S(1.6)}/>`;
    const palm = (x, y, k) => `<g transform="translate(${x} ${y.toFixed(1)}) scale(${(k * kk).toFixed(3)})">
      <ellipse cx="0" cy="1" rx="18" ry="3.6" fill="#000" opacity=".07"/>
      <path d="M-1.5,-30 C-3,-46 0,-62 4,-74" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M-1.5,-30 C-3,-46 0,-62 4,-74" fill="none" stroke="#b07a52" stroke-width="3" stroke-linecap="round"/>
      ${[[-34, -62, -1], [-30, -80, -1], [34, -64, 1], [28, -84, 1], [2, -96, 0]].map(([tx, ty]) => `<path d="M4,-74 Q${((4 + tx) / 2).toFixed(1)},${(ty - 14).toFixed(1)} ${tx},${ty} Q${((4 + tx) / 2 + 2).toFixed(1)},${(ty - 2).toFixed(1)} 4,-74 Z" fill="#8fcf8a" ${S(2)}/>`).join("")}
      <path d="M-13,-30 H13 L10,0 H-10 Z" fill="#e0905f" ${S(2.2)}/><rect x="-15" y="-34" width="30" height="7" rx="2" fill="#ec a47a" ${S(2.2)}/></g>`.replace("#ec a47a", "#eaa47a");
    const bench = (x, y) => `<g transform="translate(${x} ${y.toFixed(1)}) scale(${(kk * 1.15).toFixed(3)})">
      <ellipse cx="0" cy="1" rx="40" ry="4" fill="#000" opacity=".07"/>
      <path d="M-30,0 V-14 M30,0 V-14" ${S(5)}/><path d="M-30,0 V-14 M30,0 V-14" stroke="${BRASS}" stroke-width="2.4"/>
      <rect x="-38" y="-40" width="76" height="12" rx="4" fill="${WOOD2}" ${S(2.2)}/><path d="M-30,-28 V-20 M30,-28 V-20" ${S(3)}/>
      <rect x="-40" y="-20" width="80" height="8" rx="3" fill="${WOOD}" ${S(2.2)}/></g>`;
    // the ticket desk, with a friend behind it (museum.js seats them in #muHallDesk) and a cupcake under a dome on top
    const dk = +(kk * 1.15).toFixed(3), dx = 340, dy = end - 6, deskH = 34 * dk, fh = 104 * dk;
    const desk = `<g id="muHallDesk" data-x="${dx}" data-y="${(dy - deskH + 22 * dk).toFixed(1)}" data-h="${fh.toFixed(1)}"></g>
      <g transform="translate(${dx} ${dy.toFixed(1)}) scale(${dk})">
        <rect x="-37" y="-34" width="74" height="34" rx="3" fill="${WOOD2}" ${S(2.4)}/><path d="M-37,-27 H37" stroke="${BRASS}" stroke-width="2.2"/>
        <rect x="-20" y="-20" width="40" height="13" rx="3" fill="${BRASS}" ${S(1.6)}/>${txt(0, -10.4, "TICKETS", 7.2)}
        <rect x="-41" y="-40" width="82" height="8" rx="2.5" fill="${MARBLE}" ${S(2.2)}/>
        <g transform="translate(-22 -40)"><ellipse cx="0" cy="-1" rx="13" ry="3" fill="${CREAM}" ${S(1.8)}/>${cupcake.replace(/-14, -28, 28/, "-11, -25, 22")}<path d="M-12,-2 C-12,-30 12,-30 12,-2" fill="#eef8f8" fill-opacity=".38" ${S(1.8)}/></g>
        <g transform="translate(24 -40)"><path d="M-6,0 A6 6 0 0 1 6,0 Z" fill="${GOLD}" ${S(1.6)}/><circle cx="0" cy="-7.5" r="1.6" fill="${GOLD}" ${S(1.2)}/><rect x="-8" y="-1" width="16" height="2.6" rx="1" fill="${WOOD}" ${S(1.2)}/></g>
      </g>`;
    const floorThings = palm(20, end - 3, 1.35) + plinth(96, at(0.55), bowl) + plinth(290, at(0.55), dome) + bench(88, end - 5) + desk;
    const door = (a, room, label) => `<path class="mu-tap mu-door" data-room="${room}" role="button" tabindex="0" aria-label="${label}" d="${arch(a[0] - 7, a[1] + 7, ATOP - 7, FLOOR)}" fill="transparent"/>`;

    return `<svg class="mu-hall" viewBox="0 ${TOP} 390 ${end - TOP}" font-family='${FONT}' role="img" aria-label="The museum's entrance hall">
      <rect x="0" y="${TOP}" width="390" height="${FLOOR - TOP}" fill="${WALL}"/>
      <rect x="0" y="${TOP}" width="390" height="18" fill="${WOOD}"/><path d="M0,${TOP + 18} H390" ${S(2.5)}/><path d="M0,${TOP + 9} H112 M278,${TOP + 9} H390" stroke="${BRASS}" stroke-width="2.4"/>${txt(195, TOP + 12.6, "VERY SPECIAL THANKS", 9.5, { fill: "#f6dfae", ls: "1.6" })}
      ${marble}
      ${surround(A1)}${surround(A2)}${surround(A3)}
      ${aqua}${cafe}${bugs}
      ${rim(A1)}${rim(A2)}${rim(A3)}
      <path d="M0,${FLOOR} H390" ${S(3)}/>
      ${runner}
      ${floorThings}
      ${brassPlate(68, 262, 84, "Aquarium")}${brassPlate(195, 262, 60, "Café")}${brassPlate(322, 262, 74, "Bug Zoo")}
      ${done.aquarium ? star(110, 262) : ""}${done.cafe ? star(225, 262) : ""}${done.bugzoo ? star(359, 262) : ""}
      ${door(A1, "aquarium", "Go into the Aquarium")}${door(A2, "cafe", "Go into the Café")}${door(A3, "bugzoo", "Go into the Bug Zoo")}
      ${person(68, "Baba")}${person(195, "Carley")}${person(322, "Han")}
    </svg>`.replace(/(\d\.\d)00/g, "$1");
  }
  // the marble café table with a drink and a treat on it; x,y is the middle of the table top
  // The treat sits on its plate inside #muCafeFood, behind a mask (#muBites) that the page cuts bites out of as the guest
  // eats it; #muFoodPoof is the little cloud that brings it back.
  function table(x, y, k, drink, treat) {
    const pl = plate(), food = treat ? treat.draw().replace(pl, "") : "", puff = (cx, cy, r, i) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${CREAM}" ${S(2.8)} style="animation-delay:${i * .05}s"/>`;
    return `<g transform="translate(${x} ${y}) scale(${k})">
      <path d="M-4,6 V36 H4 V6Z" fill="${BRASS}" ${S(2.2)}/><path d="M-22,44 C-20,34 20,34 22,44 Z" fill="${BRASS}" ${S(2.2)}/>
      <path d="M-46,0 v5 C-46,20 46,20 46,5 v-5 Z" fill="#efe4d2" ${S(2.3)}/><ellipse cx="0" cy="0" rx="46" ry="12.5" fill="${MARBLE}" ${S(2.3)}/>
      <path d="M-34,-1 l9,4 M22,6 l10,-3" stroke="${VEIN}" stroke-width="1.6" stroke-linecap="round"/>
      <g transform="translate(-22 -2) scale(.7)">${treat ? pl : ""}
        <mask id="muBiteMask" maskUnits="userSpaceOnUse" x="-40" y="-44" width="80" height="60"><rect x="-40" y="-44" width="80" height="60" fill="#fff"/><g id="muBites" fill="#000"></g></mask>
        <g id="muCafeFood" data-play="food" class="mu-play"><circle cx="0" cy="-7" r="23" fill="transparent"/><g class="mu-food-in"><g mask="url(#muBiteMask)">${food}</g></g></g>
        <g id="muFoodPoof" class="mu-poof">${puff(-13, -5, 9, 0)}${puff(12, -4, 10, 1)}${puff(-3, 2, 8, 2)}${puff(8, 4, 7, 3)}${puff(0, -14, 12, 4)}</g></g>${drink && drink.saucer ? `<g transform="translate(21 -4) scale(.7)">${drink.saucer}</g>` : ""}<g id="muCafeDrink" data-play="cup" class="mu-play"><circle cx="21" cy="-12" r="20" fill="transparent"/><g transform="translate(21 -4) scale(.7)"><g class="mu-cup-in">${drink ? (drink.cup ? drink.cup() : drink.draw()) : ""}<g class="mu-swirl" transform="translate(0 -6)"><path d="M0,-22 c-8,-6 8,-11 0,-18 c-6,-5 4,-9 2,-13" fill="none" stroke="${CREAM}" stroke-width="6" stroke-linecap="round"/><path d="M0,-22 c-8,-6 8,-11 0,-18 c-6,-5 4,-9 2,-13" fill="none" stroke="${SOFT}" stroke-width="2" stroke-linecap="round"/></g></g></g></g></g>`;
  }
  // where a guest goes: the closet draws a friend in a 300 x 290 box (viewBox -50 -40 300 290) with the feet at y 238
  // and the body centred; this gives the box that stands them, h tall, with their feet at x, feetY. Nothing is hidden.
  const stand = (x, feetY, h) => { const w = h * 300 / 290; return { x: x - w / 2, y: feetY - h * 278 / 290, w, h }; };

  // ================= the café room =================
  // viewBox 0 0 390 700. On the wall: a menu board, a shelf of cups, the cupcake case (snug round its cupcakes; the
  // page lays real buttons over it), a window with a view and a chalk specials board. Then the counter, and on the
  // floor a pastry trolley, the guest standing by a table for two, and a plant in the corner.
  // The page fills #muCafeGuest (today's guest, at the table), #muCafeServer (a second friend behind the counter),
  // #muJar (real Cookie Box cookies) and #muDomeCake (a Cake Stacks cake) once those games' drawings have loaded.
  // Unlocked touches (o.got of o.of cupcakes found): bunting goes up at 6 found; with the whole menu found, the
  // cake dome on the counter becomes a three-tier cake stand.
  const CAFE = { w: 390, h: 700, table: [262, 640, 1.12], guest: [316, 676, 160], server: [324, 432, 150], bunting: 6,
    // the case for n cupcakes: [x, y, w, h, columns, rows]
    caseFor: (n) => { const cols = n > 12 ? 5 : 4, rows = Math.max(3, Math.ceil(n / cols)); return [24, 152, 240, rows * (rows > 3 ? 46 : 60), cols, rows]; } };
  function cafeRoom(o) {
    const [tx, ty, tk] = CAFE.table, [cx, cy, cw, ch, , rows] = o.box || CAFE.caseFor(12);
    const got = o.got || 0, full = !!o.of && got >= o.of;
    const shelves = []; for (let r = 1; r < rows; r++) shelves.push(cy + (ch * r) / rows);
    const tile = []; for (let x = -19.5; x < 400; x += 39) for (let r = 0; r < 7; r++) tile.push(`M${x + (r % 2 ? 19.5 : 0)},${514 + r * 30} l19.5,-9 l19.5,9 l-19.5,9 Z`);
    const cup = (x, y, c) => `<path d="M${x + 7},${y - 9} c6,-1 6,7 -1,6" fill="none" ${S(2)}/><path d="M${x - 8},${y - 12} h16 v6 c0,4 -3,6 -8,6 s-8,-2 -8,-6 Z" fill="${c}" ${S(2)}/>`;
    const cookie = (x, y, r = 5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#e3b06a" ${S(1.5)}/><circle cx="${x - 1.6}" cy="${y - 1}" r=".9" fill="${INK}"/><circle cx="${x + 1.8}" cy="${y + .6}" r=".9" fill="${INK}"/><circle cx="${x - .4}" cy="${y + 2.2}" r=".8" fill="${INK}"/>`;
    const flags = (() => { const cols = ["#f39a8b", "#ffe08a", "#bfe7e4", CREAM, "#f6b3a6", "#8fcf8a"]; let s = "", d = "M-6,22"; const N = 13;
      for (let i = 0; i < N; i++) { const x = 15 + i * 30, y = 22 + 12 * Math.sin(Math.PI * ((i % 6.5) / 6.5)); d += ` L${x},${y.toFixed(1)}`; s += `<path d="M${x - 9},${(y - 1).toFixed(1)} L${x + 9},${(y - 1).toFixed(1)} L${x},${(y + 17).toFixed(1)} Z" fill="${cols[i % cols.length]}" ${S(1.9)}/>`; }
      return `<path d="${d} L396,22" fill="none" ${S(2)}/>${s}`; })();
    // the MENUS button: three little gold-framed menus (the other games' own) over a brass plate. The page opens a
    // picker of every game's menu from it. A pressed look and the hint wiggle are in the stylesheet (.mu-menus).
    const card = (x, y, rot, c, pic) => `<g transform="translate(${x} ${y}) rotate(${rot})"><rect x="-17" y="-22" width="34" height="46" rx="3.500" fill="${INK}"/><rect x="-17" y="-24" width="34" height="46" rx="3.500" fill="${GOLD}" ${S(2)}/><rect x="-12.500" y="-19.500" width="25" height="37" rx="1.500" fill="${CREAM}" ${S(1.5)}/>
      <rect x="-9" y="-16" width="18" height="5" rx="2.500" fill="${c}"/>${pic}<path d="M-8,7 H8 M-8,12 H4" stroke="#c9a27c" stroke-width="1.800" stroke-linecap="round"/></g>`;
    const menu = `<g transform="translate(22 52)" class="mu-play mu-menus" data-play="menus"><rect x="-4" y="-6" width="134" height="94" fill="transparent"/><g class="mu-menus-in">
      ${card(24, 26, -9, "#e86a86", `<path d="M-6,3 V-4 Q0,-9 6,-4 V3 Z" fill="#f7b3c5" ${S(1.3)}/><circle cx="0" cy="-8" r="1.800" fill="#e8604e"/>`)}
      ${card(100, 26, 9, "#3f9a85", `<path d="M-7,3 C-7,-7 7,-7 7,3 Z" fill="#fff" ${S(1.3)}/><path d="M-3,-2 q3,-3 6,0" fill="none" ${S(1.1)}/>`)}
      ${card(62, 22, 0, "#b5523f", `<rect x="-6" y="-8" width="12" height="11" rx="3" fill="#8a5c40" ${S(1.3)}/><path d="M-3,-4 q3,-3 6,0" fill="none" stroke="#e3b98a" stroke-width="1.300" stroke-linecap="round"/>`)}
      <rect x="10" y="57" width="104" height="24" rx="7" fill="${INK}" class="mu-menus-ledge"/><rect x="10" y="53" width="104" height="24" rx="7" fill="${BRASS}" ${S(2.4)}/><rect x="13.500" y="56.500" width="97" height="17" rx="4" fill="none" stroke="${BRASS2}" stroke-width="1.200"/>
      ${txt(57, 70, "MENUS", 13, { ls: "2" })}<path d="M94,60.500 l5,4.500 l-5,4.500" fill="none" ${S(2.4)} stroke-linecap="round"/></g></g>`;
    const SY = 116;
    const shelf = `<g><rect x="186" y="${SY + 2.5}" width="184" height="9" rx="3" fill="${INK}"/><rect x="186" y="${SY}" width="184" height="9" rx="3" fill="${WOOD2}" ${S(2.2)}/><path d="M204,${SY + 9} l0,7 l8,-7 M352,${SY + 9} l0,7 l-8,-7" fill="none" ${S(2.2)}/>
      ${cup(206, SY, CREAM)}${cup(206, SY - 12, "#bfe7e4")}${cup(232, SY, "#ffe08a")}
      <g transform="translate(276 ${SY})"><path d="M14,-12 c9,-2 9,9 0,8" fill="none" ${S(2.2)}/>
        <path d="M-13,-6 C-22,-7 -21,-17 -28,-23 L-23,-28 C-17,-22 -17,-16 -13,-15 Z" fill="${CREAM}" ${S(2)}/>
        <path d="M-16,-18 C-16,-28 16,-28 16,-18 V-6 C16,-2 12,0 8,0 H-8 C-12,0 -16,-2 -16,-6 Z" fill="${CREAM}" ${S(2.2)}/><ellipse cx="0" cy="-24" rx="9" ry="3" fill="#f39a8b" ${S(1.8)}/><circle cx="0" cy="-28" r="2.4" fill="#f39a8b" ${S(1.6)}/><circle cx="-5" cy="-11" r="2.4" fill="#f39a8b"/><circle cx="3" cy="-14" r="1.8" fill="#f6cf8a"/><circle cx="6" cy="-8" r="2" fill="#f39a8b"/></g>
      <g transform="translate(314 ${SY})"><rect x="-9" y="-24" width="18" height="24" rx="5" fill="#fff1dc" ${S(2)}/><rect x="-7" y="-29" width="14" height="6" rx="2" fill="${GOLD}" ${S(2)}/><path d="M-5,-17 h10 M-5,-12 h10 M-5,-7 h10" stroke="#8a5c40" stroke-width="2.4" stroke-linecap="round" stroke-dasharray=".1 3.3"/></g>
      <g transform="translate(348 ${SY})"><path d="M-8,0 l2,-12 h12 l2,12 Z" fill="#f39a8b" ${S(2)}/><path d="M0,-12 C-12,-16 -13,-30 -4,-33 C-2,-26 0,-20 0,-12 C0,-22 4,-30 11,-31 C14,-22 8,-14 0,-12" fill="#8fcf8a" ${S(2)}/></g></g>`;
    // the window: sky, a hill, the sea and a little boat; a scalloped coral valance
    const WX = 284, WY = 156, WW = 84, WH = 76, sc = (WW + 20) / 6;
    let val = `M${WX - 10},${WY - 10} H${WX + WW + 10} V${WY + 8}`; for (let i = 0; i < 6; i++) val += ` q${-sc / 2},10 ${-sc},0`;
    const win = `<g data-play="window" class="mu-play"><rect x="${WX - 6}" y="${WY - 6 + 3}" width="${WW + 12}" height="${WH + 12}" rx="6" fill="${INK}"/><rect x="${WX - 6}" y="${WY - 6}" width="${WW + 12}" height="${WH + 12}" rx="6" fill="${WOOD2}" ${S(2.4)}/>
      <clipPath id="muClipWin"><rect x="${WX}" y="${WY}" width="${WW}" height="${WH}" rx="2"/></clipPath>
      <g clip-path="url(#muClipWin)"><rect x="${WX}" y="${WY}" width="${WW}" height="${WH}" fill="#d3eef8"/>
        <circle cx="${WX + 66}" cy="${WY + 30}" r="8" fill="#ffe08a"/><path d="M${WX + 30},${WY + 34} q5,-7 12,-3 q6,-5 11,1 q7,0 6,6 h-31 q-4,-2 2,-4Z" fill="${CREAM}"/>
        <path d="M${WX - 4},${WY + 62} C${WX + 10},${WY + 46} ${WX + 30},${WY + 48} ${WX + 44},${WY + 62} Z" fill="#a9d18c"/>
        <path d="M${WX + 11},${WY + 52} l2.500,-26 h7 l2.500,26 Z" fill="${CREAM}" ${S(1.5)}/><path d="M${WX + 12.400},${WY + 38} h9.200 l.600,6 h-10.400 Z" fill="#f39a8b"/><rect x="${WX + 12}" y="${WY + 19}" width="10" height="7" rx="1.500" fill="#ffe08a" ${S(1.5)}/><path d="M${WX + 11},${WY + 19} l6,-6 l6,6 Z" fill="#f39a8b" ${S(1.5)}/>
        <rect x="${WX}" y="${WY + 60}" width="${WW}" height="30" fill="#a8dcf0"/><path d="M${WX + 8},${WY + 70} q4,-3 8,0 t8,0 M${WX + 48},${WY + 78} q4,-3 8,0 t8,0" fill="none" stroke="${CREAM}" stroke-width="1.8" stroke-linecap="round"/>
        <path class="mu-gull" d="M${WX - 16},${WY + 26} q4,-6 8,0 q4,-6 8,0" fill="none" ${S(2)}/><g class="mu-sail"><path d="M${WX + 60},${WY + 66} h20 l-4,6 h-12 Z" fill="#f39a8b" ${S(1.6)}/><path d="M${WX + 70},${WY + 66} V${WY + 48} l9,14 Z" fill="${CREAM}" ${S(1.6)}/></g></g>
      <rect x="${WX}" y="${WY}" width="${WW}" height="${WH}" rx="2" fill="none" ${S(2.2)}/><path d="M${WX + WW / 2},${WY} V${WY + WH} M${WX},${WY + WH * .5} H${WX + WW}" ${S(2.4)}/>
      <path d="${val} Z" fill="#f39a8b" ${S(2.2)}/>
      <rect x="${WX - 10}" y="${WY + WH + 4}" width="${WW + 20}" height="7" rx="3" fill="${WOOD2}" ${S(2.2)}/></g>`;
    // a chalk board of today's special, under the window
    const dn = String(o.drink ? o.drink.name : "").replace(/^an? /, "").toUpperCase().split(" ");
    const special = `<g transform="translate(${WX - 1} ${WY + WH + 13})"><rect x="0" y="2.500" width="86" height="42" rx="5" fill="${INK}"/><rect x="0" y="0" width="86" height="42" rx="5" fill="${WOOD2}" ${S(2.2)}/><rect x="5" y="5" width="76" height="32" rx="2.500" fill="#6b4a3a" ${S(1.6)}/>
      ${txt(43, 15, "TODAY", 7.500, { fill: "#f6cf8a", ls: "1.6" })}
      ${dn.length > 1 ? txt(43, 24.500, dn[0], 8, { fill: "#fff1dc", ls: ".6" }) + txt(43, 33, dn.slice(1).join(" "), 8, { fill: "#fff1dc", ls: ".6" }) : txt(43, 30, dn[0] || "TEA", 11, { fill: "#fff1dc", ls: ".8" })}</g>`;
    // the pink pendant lamp (the one glimpsed from the hall), hanging between the menu and the shelf
    const lamp = `<g class="mu-sway" style="transform-origin:167px 16px"><path d="M167,16 V84" ${S(2)}/><path d="M149,104 C149,76 185,76 185,104 Z" fill="#f39a8b" ${S(2.4)}/><circle cx="167" cy="107" r="4.500" fill="#ffe08a" ${S(1.8)}/></g>`;
    const CY = 404;   // the counter top
    // under the glass dome: a Cake Stacks cake (the page draws it into #muDomeCake); with the whole menu found, a three-tier stand
    const dome = full
      ? `<g transform="translate(62 ${CY}) scale(.88)"><path d="M-3,0 V-50 H3 V0 Z" fill="${GOLD}" ${S(2)}/><ellipse cx="0" cy="-2" rx="20" ry="4" fill="${GOLD}" ${S(2.2)}/>
          ${[[-14, 28], [-32, 20], [-50, 12]].map(([y, r]) => `<ellipse cx="0" cy="${y}" rx="${r}" ry="${r * .2}" fill="${CREAM}" ${S(2.2)}/>`).join("")}
          ${[[-19, -17, "#f39a8b"], [-19, 0, "#ffe08a"], [-19, 17, "#bfe7e4"], [-37, -9, "#8a5c40"], [-37, 9, CH], [-55, 0, "#f6cf8a"]].map(([y, x, c]) => `<path d="M${x - 6},${y + 2} C${x - 6},${y - 8} ${x + 6},${y - 8} ${x + 6},${y + 2} Z" fill="${c}" ${S(1.8)}/><circle cx="${x}" cy="${y - 6.5}" r="1.5" fill="#e8604e"/>`).join("")}
          <path d="M0,-70 l1.9,3.8 l4.2,.6 l-3,3 l.7,4.2 l-3.8,-2 l-3.8,2 l.7,-4.2 l-3,-3 l4.2,-.6 Z" fill="${GOLD}" ${S(1.4)}/></g>`
      : `<g transform="translate(62 ${CY})"><path d="M-5,0 V-6 H5 V0 Z" fill="${CREAM}" ${S(2.2)}/><ellipse cx="0" cy="-6" rx="33" ry="5.500" fill="${CREAM}" ${S(2.4)}/>
        <g id="muDomeCake"><path d="M-19,-8 V-22 C-19,-28 19,-28 19,-22 V-8 Z" fill="#f9e3c4" ${S(2.2)}/><path d="M-19,-21 C-19,-28 19,-28 19,-21 C13,-16 9,-21 3,-17 C-3,-21 -9,-16 -19,-21 Z" fill="#ffd6e0" ${S(1.8)}/><circle cx="0" cy="-29" r="3" fill="#ff8a9a" ${S(1.4)}/></g>
        <path d="M-29,-8 C-29,-70 29,-70 29,-8" fill="#eef8f8" fill-opacity=".4" ${S(2.4)}/><circle cx="0" cy="-57" r="3.200" fill="${GOLD}" ${S(2)}/><path d="M-21,-26 C-20,-38 -14,-47 -6,-51" fill="none" stroke="${CREAM}" stroke-width="2.4" stroke-linecap="round"/></g>`;
    const plaque = `<rect x="147" y="${CY + 50}" width="96" height="22" rx="5" fill="${BRASS}" ${S(2)}/><rect x="150" y="${CY + 53}" width="90" height="16" rx="3" fill="none" stroke="${BRASS2}" stroke-width="1.2"/>${txt(195, CY + 65.400, "THE CAFÉ", 10.500, { ls: "1.6" })}`;
    const counter = `<g>
      <rect x="-4" y="${CY + 12}" width="398" height="86" fill="${WOOD}"/><path d="M-4,${CY + 24} H394" stroke="${BRASS}" stroke-width="2.6"/>
      ${[20, 112, 204, 296].map((x) => `<rect x="${x}" y="${CY + 34}" width="76" height="50" rx="6" fill="${WOOD2}" ${S(2.2)}/><rect x="${x + 8}" y="${CY + 42}" width="60" height="34" rx="3" fill="none" stroke="#8a5c40" stroke-width="2"/>`).join("")}
      <rect x="-6" y="${CY}" width="402" height="14" rx="4" fill="${MARBLE}" ${S(2.6)}/><path d="M30,${CY + 7} l14,3 M150,${CY + 5} l12,4 M250,${CY + 9} l16,-4 M340,${CY + 6} l12,3" stroke="${VEIN}" stroke-width="1.6" stroke-linecap="round"/>
      ${dome}
      <g transform="translate(132 ${CY})"><rect x="-22" y="-22" width="44" height="22" rx="4" fill="#f39a8b" ${S(2.4)}/><path d="M-18,-22 L-12,-40 H12 L18,-22 Z" fill="#f6b3a6" ${S(2.4)}/><rect x="-9" y="-36" width="18" height="9" rx="2" fill="#fff1dc" ${S(1.8)}/>
        <g fill="${CREAM}" stroke="${INK}" stroke-width="1.4"><circle cx="-12" cy="-15" r="2.6"/><circle cx="-4" cy="-15" r="2.6"/><circle cx="4" cy="-15" r="2.6"/><circle cx="12" cy="-15" r="2.6"/><circle cx="-12" cy="-7.5" r="2.6"/><circle cx="-4" cy="-7.5" r="2.6"/><circle cx="4" cy="-7.5" r="2.6"/></g><rect x="8.5" y="-10" width="8" height="5" rx="1.5" fill="${GOLD}" ${S(1.4)}/><path d="M22,-12 h5 v-8" fill="none" ${S(2.2)}/><circle cx="27" cy="-22" r="2.8" fill="${GOLD}" ${S(1.6)}/></g>
      <g transform="translate(182 ${CY})" data-play="bell" class="mu-play"><circle cx="0" cy="-8" r="20" fill="transparent"/><path class="mu-bell" d="M-9,0 C-9,-10 9,-10 9,0 Z" fill="${GOLD}" ${S(2.2)}/><circle cx="0" cy="-9.5" r="2.2" fill="${GOLD}" ${S(1.6)}/><path d="M-11,0 H11" ${S(2.4)}/></g>
      <g transform="translate(276 ${CY})">${cup(0, 0, CREAM)}${cup(0, -9, CREAM)}</g>
      <g transform="translate(366 ${CY}) scale(.8)"><path d="M-2,-3 V-12 M2,-3 V-12" stroke="${INK}" stroke-width="2"/><ellipse cx="0" cy="-2" rx="16" ry="4" fill="${CREAM}" ${S(2.2)}/><ellipse cx="0" cy="-13" rx="24" ry="5" fill="${CREAM}" ${S(2.2)}/>
        <path d="M-15,-15 C-15,-24 -4,-24 -4,-15 Z" fill="#8a5c40" ${S(2)}/><path d="M-3,-15 C-3,-25 9,-25 9,-15 Z" fill="${CH}" ${S(2)}/><path d="M10,-15 C10,-23 19,-23 19,-15 Z" fill="#ffe08a" ${S(2)}/><circle cx="3" cy="-23.5" r="2" fill="#e8604e" ${S(1.2)}/></g>
      <g transform="translate(228 ${CY})" data-play="jar" class="mu-play"><rect x="-23" y="-46" width="46" height="46" rx="10" fill="#f4fbfb" ${S(2.4)}/>
        <g id="muJar">${cookie(-10, -9, 7)}${cookie(8, -10, 7)}${cookie(-2, -21, 7)}${cookie(-11, -32, 6.500)}${cookie(9, -33, 6.500)}</g>
        <rect x="-23" y="-46" width="46" height="46" rx="10" fill="none" ${S(2.4)}/><path d="M-17,-36 V-14" stroke="${CREAM}" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>
        <g id="muJarLid"><rect x="-19" y="-52" width="38" height="8" rx="3.500" fill="${GOLD}" ${S(2.2)}/><circle cx="0" cy="-54.500" r="3" fill="${GOLD}" ${S(2)}/></g></g>
    </g>`;
    // the pastry trolley
    const trolley = `<g transform="translate(132 664)">
      <path d="M-34,-70 V-4 M34,-70 V-4" ${S(3)}/><path d="M-34,-70 q-8,-2 -10,-10" fill="none" ${S(3)}/>
      <rect x="-38" y="-48" width="76" height="8" rx="3" fill="${WOOD2}" ${S(2.2)}/><rect x="-38" y="-14" width="76" height="8" rx="3" fill="${WOOD2}" ${S(2.2)}/>
      <circle cx="-26" cy="2" r="6.5" fill="${CREAM}" ${S(2.2)}/><circle cx="26" cy="2" r="6.5" fill="${CREAM}" ${S(2.2)}/><circle cx="-26" cy="2" r="1.6" fill="${INK}"/><circle cx="26" cy="2" r="1.6" fill="${INK}"/>
      <g transform="translate(-16 -48)"><ellipse cx="0" cy="-2" rx="15" ry="3.6" fill="${CREAM}" ${S(2)}/><path d="M-10,-4 C-12,-12 -4,-18 3,-14 C10,-17 14,-9 10,-4 Z" fill="#e8ad74" ${S(2)}/><path d="M-5,-12 q2,4 0,8 M1,-14 q2,5 0,10 M6,-12 q2,4 1,8" fill="none" stroke="#c98548" stroke-width="1.6" stroke-linecap="round"/></g>
      <g transform="translate(17 -48)"><path d="M-11,0 V-16 H11 V0 Z" fill="#fff1dc" ${S(2)}/><path d="M-11,-8 H11" stroke="#f39a8b" stroke-width="3"/><path d="M-11,-16 C-11,-22 11,-22 11,-16" fill="${CH}" ${S(2)}/><circle cx="0" cy="-22" r="2.6" fill="#e8604e" ${S(1.4)}/></g>
      <g transform="translate(-14 -14)"><path d="M-12,0 a12,9 0 0 1 24,0 Z" fill="#e3b06a" ${S(2)}/><path d="M-6,-6 l3,3 M0,-8 l2,4 M6,-6 l-1,4" stroke="#c98548" stroke-width="1.6" stroke-linecap="round"/></g>
      <g transform="translate(16 -14)"><ellipse cx="0" cy="-5" rx="11" ry="5.5" fill="${CH}" ${S(2)}/><ellipse cx="0" cy="-6" rx="3.6" ry="1.6" fill="#fff1dc" ${S(1.4)}/><path d="M-6,-7 l2,-1 M5,-3 l2,-1 M-2,-2 l2,1" stroke="${CREAM}" stroke-width="1.5" stroke-linecap="round"/></g></g>`;
    const chair = (x, y) => `<g transform="translate(${x} ${y})"><path d="M-13,-2 V30 M13,-2 V30" ${S(3)}/><path d="M-14,-50 C-14,-62 14,-62 14,-50 V-2 H-14 Z" fill="${WOOD2}" ${S(2.4)}/><path d="M-7,-46 V-10 M0,-50 V-10 M7,-46 V-10" stroke="#8a5c40" stroke-width="2.4" stroke-linecap="round"/><rect x="-17" y="-6" width="34" height="9" rx="4" fill="#f39a8b" ${S(2.2)}/></g>`;
    const plant = `<g transform="translate(30 592)">
      ${[[-32, -74, -24], [30, -78, 26], [-12, -96, -8], [14, -98, 10], [-40, -44, -50], [34, -46, 48]].map(([x, y, r]) => `<path d="M0,-18 Q${x * .4},${y * .6} ${x},${y}" fill="none" ${S(2.2)}/><path transform="translate(${x} ${y}) rotate(${r})" d="M0,10 C-12,2 -12,-18 0,-26 C12,-18 12,2 0,10 Z" fill="${Math.abs(r) > 20 ? "#7cc884" : "#8fcf8a"}" ${S(2.2)}/><path transform="translate(${x} ${y}) rotate(${r})" d="M0,8 V-22" stroke="#5fa870" stroke-width="1.8" stroke-linecap="round"/>`).join("")}
      <path d="M-18,-20 H18 L14,10 H-14 Z" fill="#f6c46a" ${S(2.4)}/><rect x="-21" y="-25" width="42" height="9" rx="3.5" fill="#f6c46a" ${S(2.4)}/><path d="M-13,-4 H13" stroke="#dba63c" stroke-width="2.4" stroke-linecap="round"/></g>`;
    return `<svg class="mu-bg" viewBox="0 0 390 700" font-family='${FONT}' aria-hidden="true">
      <rect width="390" height="700" fill="#f2d9b6"/>
      <path d="M0,344 H390" stroke="#ecd0a8" stroke-width="3"/>
      <rect x="0" y="0" width="390" height="16" fill="${WOOD}"/><path d="M0,16 H390" ${S(2.5)}/><path d="M0,10 H390" stroke="${BRASS}" stroke-width="2.4"/>
      ${got >= CAFE.bunting ? flags : ""}
      ${menu}${lamp}${shelf}${win}${special}
      <rect x="${cx - 9}" y="${cy - 9 + 3}" width="${cw + 18}" height="${ch + 18}" rx="12" fill="${INK}"/>
      <rect x="${cx - 9}" y="${cy - 9}" width="${cw + 18}" height="${ch + 18}" rx="12" fill="${GOLD}" ${S(2.6)}/>
      <rect x="${cx - 4.5}" y="${cy - 4.5}" width="${cw + 9}" height="${ch + 9}" rx="8" fill="none" stroke="${GOLD2}" stroke-width="2.4" stroke-linecap="round" stroke-dasharray=".1 5"/>
      <rect x="${cx}" y="${cy}" width="${cw}" height="${ch}" rx="6" fill="#fdfaf2" ${S(2.4)}/>
      ${shelves.map((y) => `<path d="M${cx + 1.2},${y} h${cw - 2.4}" stroke="${BRASS2}" stroke-width="5"/><path d="M${cx + 1.2},${y - 2.5} h${cw - 2.4}" stroke="${INK}" stroke-width="1.4"/>`).join("")}
      <g id="muCafeServer"></g>
      ${counter}${plaque}
      <rect x="0" y="490" width="390" height="210" fill="#f8efdc"/><path d="${tile.join(" ")}" fill="#ecdcbf"/><path d="M0,490 H390" ${S(2.8)}/>
      ${plant}
      <ellipse cx="${tx + 14}" cy="${ty + 50}" rx="92" ry="17" fill="#f6c9b8"/><ellipse cx="${tx + 14}" cy="${ty + 50}" rx="80" ry="12.5" fill="none" stroke="#f39a8b" stroke-width="2" stroke-dasharray="1 6" stroke-linecap="round"/>
      ${chair(tx + 60, ty + 14)}
      ${trolley}
      <g id="muCafeGuest"></g>
      ${table(tx, ty, tk, o.drink, o.treat)}
    </svg>`.replace(/(\d\.\d)00/g, "$1");
  }

  // ================= the aquarium room =================
  // viewBox 0 0 390 740: a wide viewing window onto one big tank, "The Reef", with a bench and rope posts on the floor in front. The sea friends are laid over it by the page (real buttons).
  // On the sand: a treasure chest, an old diver's helmet, a hermit crab that ambles along and a snail. Gentle
  // motion (all stopped by reduced-motion): the kelp sways, bubbles rise, pale light shafts breathe.
  const TANK = { w: 390, h: 740,
    // every friend: id -> [width, how it lives, depth]. "lane" swims the tank's width and back; the others keep a home:
    // the betta under its bubble raft, the jellyfish pulsing up and down, the turtle gliding low, the starfish on the
    // glass, the clownfish in and out of its anemone. Depth 0 is the back of the tank (drawn smaller), 2 the front.
    fish: { royalfish: [86, "lane", 1], pufferfish: [64, "lane", 2], goldfish: [66, "lane", 2], whaleshark: [172, "lane", 0], koi: [98, "lane", 1], goldenkoi: [98, "lane", 1],
      whale: [156, "lane", 0], rainbowfish: [70, "lane", 2], betta: [76, "surface", 1], jellyfish: [70, "drift", 1], turtle: [100, "low", 2], starfish: [48, "glass", 2], clownfish: [58, "nest", 1] },
    lanes: ["royalfish", "pufferfish", "goldfish", "whaleshark", "koi", "goldenkoi", "whale", "rainbowfish"],   // top to bottom; the lanes share the water evenly among the ones on show
    top: 118, bottom: 456, left: 20, right: 370, surface: 48, sand: 548,
    play: { chest: [332, 558, 30], stone: [270, 580, 22] },
    home: { betta: [84, 84], jellyfish: [336, 262], turtle: [200, 506], starfish: [40, 300], clownfish: [238, 546] } };
  // o.raft: the betta is in, so its bubble raft floats at the surface. o.done: every friend found (a star on the label).
  // tankRoom draws the water and everything behind the fish; tankFront the kelp, corals, anemone, glass and wall in front of them.
  function tankRoom(o = {}, front) {
    const sway = (x, y, s, i = 0) => `<g class="mu-sway" style="transform-origin:${x}px ${y}px;animation-delay:${(-i * 1.3).toFixed(1)}s">${s}</g>`;
    const kelp = (x, y, h, c, k = 1, i = 0) => { const d = `M${x},${y} c${-9 * k},${-h * .25} ${9 * k},${-h * .5} 0,${-h * .75} c${-6 * k},${-h * .1} ${4 * k},${-h * .2} ${2 * k},${-h * .25}`; return sway(x, y, `<path d="${d}" fill="none" stroke="${INK}" stroke-width="11" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="6.5" stroke-linecap="round"/>`, i); };
    const plant = (x, y, n, c, c2, i = 0) => { let s = `<path d="M${x},${y} V${y - n * 15 - 6}" ${S(2.4)}/>`; for (let k = 0; k < n; k++) { const yy = y - 10 - k * 15, r = 8.5 - k * .8; s += `<ellipse cx="${x - r}" cy="${yy}" rx="${r}" ry="${(r * .62).toFixed(1)}" fill="${k % 2 ? c2 : c}" ${S(2)} transform="rotate(-24 ${x - r} ${yy})"/><ellipse cx="${x + r}" cy="${yy - 6}" rx="${r}" ry="${(r * .62).toFixed(1)}" fill="${k % 2 ? c : c2}" ${S(2)} transform="rotate(24 ${x + r} ${yy - 6})"/>`; } return sway(x, y, s, i); };
    const branch = (x, y, c, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">${P("M-4,0 V-18 C-12,-20 -16,-28 -14,-36 C-10,-36 -8,-30 -4,-28 V-44 C-4,-50 4,-50 4,-44 V-24 C8,-26 10,-32 14,-32 C16,-24 12,-16 4,-14 V0 Z", c, 2.4 / k)}<circle cx="0" cy="-40" r="1.3" fill="${CREAM}"/><circle cx="-9" cy="-28" r="1.2" fill="${CREAM}"/><circle cx="9" cy="-24" r="1.2" fill="${CREAM}"/></g>`;
    const fanCoral = (x, y, c, c2) => `<g transform="translate(${x} ${y})">${P("M0,0 C-30,-8 -34,-44 -14,-56 C-6,-62 6,-62 14,-56 C34,-44 30,-8 0,0 Z", c, 2.4)}<path d="M0,-2 V-54 M0,-14 C-10,-20 -18,-30 -18,-42 M0,-14 C10,-20 18,-30 18,-42 M0,-28 C-6,-34 -9,-42 -8,-52 M0,-28 C6,-34 9,-42 8,-52 M0,-8 C-14,-10 -22,-18 -24,-28 M0,-8 C14,-10 22,-18 24,-28" fill="none" stroke="${c2}" stroke-width="2.2" stroke-linecap="round"/></g>`;
    const brain = (x, y, c, c2) => `<g transform="translate(${x} ${y})">${P("M-22,0 C-24,-22 24,-22 22,0 Z", c, 2.4)}<path d="M-14,-4 c0,-8 8,-8 8,-2 c0,-8 10,-8 10,0 c2,-6 9,-5 9,2 M-9,-12 c3,-4 8,-4 11,0" fill="none" stroke="${c2}" stroke-width="2" stroke-linecap="round"/></g>`;
    const anemone = (x, y, c) => { let t = "", u = ""; for (let i = -3; i <= 3; i++) { const d = `M${i * 4},-10 q${i * 3},-10 ${i * 5.5},-20`; t += `<path d="${d}" fill="none" stroke="${INK}" stroke-width="6.4" stroke-linecap="round"/>`; u += `<path d="${d}" fill="none" stroke="${c}" stroke-width="3.4" stroke-linecap="round"/>`; } return `<g transform="translate(${x} ${y})">${sway(0, -8, t + u, 2)}${P("M-14,0 C-14,-14 14,-14 14,0 Z", "#e8826f", 2.4)}</g>`; };
    const shell = (x, y, c) => `<g transform="translate(${x} ${y})">${P("M-8,0 C-12,-12 12,-12 8,0 Z", c, 2)}<path d="M0,-1 V-8 M-4,-1 L-5.5,-7 M4,-1 L5.5,-7" stroke="${INK}" stroke-width="1.2" stroke-linecap="round"/></g>`;
    const bub = (x, y, list, dur, delay) => `<g class="mu-bub" style="animation-duration:${dur}s;animation-delay:${delay}s">${list.map(([dx, dy, r]) => `<circle cx="${x + dx}" cy="${y - dy}" r="${r}"/>`).join("")}</g>`;
    // an open treasure chest with coins and a string of pearls
    const chest = `<g transform="translate(332 574)">
      <g class="mu-chest-open"><path d="M-24,-22 C-26,-44 22,-48 26,-26 Z" fill="#a06d4b" ${S(2.4)}/><path d="M-20,-25 C-20,-38 16,-41 21,-28" fill="none" stroke="${GOLD}" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M-20,-20 C-14,-30 14,-30 20,-20 Z" fill="${GOLD}" ${S(2)}/><circle cx="-12" cy="-23" r="3.4" fill="#ffe08a" ${S(1.5)}/><circle cx="13" cy="-22" r="3.4" fill="#ffe08a" ${S(1.5)}/><g id="muChestGems"><circle cx="-3" cy="-27" r="4" fill="#f39a8b" ${S(1.5)}/><circle cx="6" cy="-26" r="4" fill="#bfe7e4" ${S(1.5)}/></g></g>
      <g class="mu-chest-shut"><path d="M-25,-19 C-25,-37 25,-37 25,-19 Z" fill="#a06d4b" ${S(2.4)}/><path d="M-12,-32 V-19 M12,-32 V-19" stroke="#8a5c40" stroke-width="2"/><path d="M-22,-24 C-18,-33 18,-33 22,-24" fill="none" stroke="${GOLD}" stroke-width="2.4" stroke-linecap="round"/></g>
      <path d="M-24,-20 H24 V0 H-24 Z" fill="#a06d4b" ${S(2.4)}/><path d="M-24,-12 H24" stroke="${GOLD}" stroke-width="3"/><path d="M-12,-20 V0 M12,-20 V0" stroke="#8a5c40" stroke-width="2"/><rect x="-4.5" y="-15" width="9" height="9" rx="2" fill="${GOLD}" ${S(1.8)}/>
      <circle cx="-31" cy="-1" r="3.4" fill="#ffe08a" ${S(1.5)}/></g>`;
    const stone = `<g transform="translate(270 586)"><g class="mu-stone"><path d="M-17,2 C-19,-10 -9,-16 0,-15 C10,-16 19,-9 17,2 Z" fill="#c9c2b6" ${S(2.2)}/><g fill="#8f887c"><circle cx="-7" cy="-6" r="2"/><circle cx="1" cy="-9" r="2"/><circle cx="8" cy="-5" r="2"/><circle cx="-1" cy="-3" r="1.600"/></g></g></g>`;
    // an old diver's helmet, a little weed growing on it
    const helmet = `<g transform="translate(140 584)">
      <path d="M-22,0 C-24,-8 22,-8 22,0 Z" fill="#d9a441" ${S(2.4)}/><path d="M-18,-6 C-20,-34 -8,-42 0,-42 C8,-42 20,-34 18,-6 Z" fill="${GOLD}" ${S(2.4)}/>
      <circle cx="0" cy="-22" r="10.5" fill="#d9a441" ${S(2.2)}/><circle cx="0" cy="-22" r="6.8" fill="#5f8fb0" ${S(1.8)}/><path d="M-4,-25 q3,-3 6,-1" fill="none" stroke="${CREAM}" stroke-width="1.6" stroke-linecap="round"/>
      <circle cx="-15" cy="-18" r="4" fill="#d9a441" ${S(1.8)}/><circle cx="15" cy="-18" r="4" fill="#d9a441" ${S(1.8)}/><circle cx="0" cy="-41" r="3.6" fill="#d9a441" ${S(1.8)}/>
      ${P("M8,-38 C10,-46 18,-46 18,-40 C24,-40 24,-32 18,-32 C14,-30 8,-32 8,-38 Z", "#9ccf7c", 2)}</g>`;
    // a hermit crab: it ambles along the sand and back
    const crab = `<g class="mu-crab"><g transform="translate(214 596)">
      <g class="mu-crab-body"><path d="M-9,-2 l-5,4 M-5,-1 l-3,6 M9,-2 l5,4" ${S(2)}/><path d="M-12,-6 c-5,-2 -8,2 -5,5" fill="none" ${S(2)}/>
      <path d="M-13,-3 C-13,-10 -2,-10 -1,-4 Z" fill="#f39a6b" ${S(2)}/><path d="M-10,-9 v-4 M-6,-9 v-4" ${S(1.6)}/><circle cx="-10" cy="-13.5" r="1.5" fill="${INK}"/><circle cx="-6" cy="-13.5" r="1.5" fill="${INK}"/></g>
      <path d="M-4,0 C-6,-14 6,-20 13,-12 C18,-6 14,0 8,0 Z" fill="#fff1dc" ${S(2)}/><path d="M2,-2 C0,-9 6,-13 10,-9 C12,-6 10,-3 7,-4" fill="none" stroke="#e3b06a" stroke-width="1.8" stroke-linecap="round"/></g></g>`;
    const snail = `<g transform="translate(66 594)"><path d="M-12,0 C-16,-6 -10,-10 -8,-5 L8,-3 C12,-3 12,0 8,0 Z" fill="#ffd9b8" ${S(1.8)}/><path d="M-12,-7 l-2,-5 M-9,-8 l0,-5" ${S(1.4)}/><circle cx="2" cy="-8" r="7" fill="#f6b3a6" ${S(1.8)}/><path d="M2,-8 a3,3 0 1 1 3,-3" fill="none" stroke="#e8826f" stroke-width="1.6" stroke-linecap="round"/></g>`;
    if (front) return `<svg class="mu-bg mu-fg" viewBox="0 0 390 740" font-family='${FONT}' aria-hidden="true">
      <clipPath id="muClipTankF"><rect x="15.5" y="27.5" width="359" height="567" rx="10.5"/></clipPath>
      <g clip-path="url(#muClipTankF)">
        ${kelp(36, 570, 230, "#5fae9a", 1, 0)}${kelp(54, 574, 150, "#8fcf8a", -1, 1)}${kelp(356, 570, 250, "#5fae9a", -1, 2)}${kelp(372, 574, 170, "#8fcf8a", 1, 3)}${kelp(22, 574, 110, "#8fcf8a", 1, 4)}
        ${fanCoral(84, 566, "#f6b3a6", "#e8826f")}${fanCoral(300, 572, "#f6cf8a", "#dba63c")}
        ${anemone(238, 574, "#f6b3a6")}
        <path d="M10,600 V572 Q60,560 120,570 T240,568 T380,566 V600 Z" fill="#f1d89c"/><path d="M10,572 Q60,560 120,570 T240,568 T380,566" fill="none" ${S(2.4)}/>
        <path d="M96,588 q8,-4 16,0 M176,584 q8,-4 16,0" fill="none" stroke="#d9bd7c" stroke-width="2.4" stroke-linecap="round"/>
        ${helmet}${chest}${stone}${snail}${crab}
      </g>
      <path d="M-4,-4 H394 V744 H-4 Z M24,14 H366 C376,14 384,22 384,32 V606 H6 V32 C6,22 14,14 24,14 Z" fill="#f6e7cc" fill-rule="evenodd"/><rect x="0" y="0" width="390" height="7" fill="${WOOD}"/><path d="M0,7 H390" ${S(2)}/>
      <path d="M24,14 H366 C376,14 384,22 384,32 V606 H6 V32 C6,22 14,14 24,14 Z M26,26 H364 C370.600,26 376,31.400 376,38 V584 C376,590.600 370.600,596 364,596 H26 C19.400,596 14,590.600 14,584 V38 C14,31.400 19.400,26 26,26 Z" fill="#5f6f9e" fill-rule="evenodd"/><path d="M24,14 H366 C376,14 384,22 384,32 V606 H6 V32 C6,22 14,14 24,14 Z" fill="none" ${S(2.8)}/>
      <rect x="-4" y="606" width="398" height="140" fill="#f8efdc"/><path d="M-40,632 l39,-11 l39,11 l-39,11 Z M38,632 l39,-11 l39,11 l-39,11 Z M116,632 l39,-11 l39,11 l-39,11 Z M194,632 l39,-11 l39,11 l-39,11 Z M272,632 l39,-11 l39,11 l-39,11 Z M350,632 l39,-11 l39,11 l-39,11 Z M428,632 l39,-11 l39,11 l-39,11 Z M-1,658 l39,-11 l39,11 l-39,11 Z M77,658 l39,-11 l39,11 l-39,11 Z M155,658 l39,-11 l39,11 l-39,11 Z M233,658 l39,-11 l39,11 l-39,11 Z M311,658 l39,-11 l39,11 l-39,11 Z M389,658 l39,-11 l39,11 l-39,11 Z M-40,684 l39,-11 l39,11 l-39,11 Z M38,684 l39,-11 l39,11 l-39,11 Z M116,684 l39,-11 l39,11 l-39,11 Z M194,684 l39,-11 l39,11 l-39,11 Z M272,684 l39,-11 l39,11 l-39,11 Z M350,684 l39,-11 l39,11 l-39,11 Z M428,684 l39,-11 l39,11 l-39,11 Z M-1,710 l39,-11 l39,11 l-39,11 Z M77,710 l39,-11 l39,11 l-39,11 Z M155,710 l39,-11 l39,11 l-39,11 Z M233,710 l39,-11 l39,11 l-39,11 Z M311,710 l39,-11 l39,11 l-39,11 Z M389,710 l39,-11 l39,11 l-39,11 Z M-40,736 l39,-11 l39,11 l-39,11 Z M38,736 l39,-11 l39,11 l-39,11 Z M116,736 l39,-11 l39,11 l-39,11 Z M194,736 l39,-11 l39,11 l-39,11 Z M272,736 l39,-11 l39,11 l-39,11 Z M350,736 l39,-11 l39,11 l-39,11 Z M428,736 l39,-11 l39,11 l-39,11 Z" fill="#ecdcbf"/><path d="M0,606 H390" ${S(3)}/>
      <path d="M112,690 V714 M278,690 V714" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><rect x="96" y="674" width="198" height="18" rx="8" fill="#f39a8b" ${S(2.6)}/><path d="M110,683 H280" stroke="#f6b3a6" stroke-width="3" stroke-linecap="round"/>
      <g transform="translate(346 716)"><path d="M0,-40 C-16,-34 -30,-30 -50,-34" fill="none" stroke="${INK}" stroke-width="5.600" stroke-linecap="round"/><path d="M0,-40 C-16,-34 -30,-30 -50,-34" fill="none" stroke="#e8604e" stroke-width="3" stroke-linecap="round"/><ellipse cx="0" cy="0" rx="11" ry="4" fill="${BRASS}" ${S(2)}/><path d="M-2.600,0 V-42 H2.600 V0 Z" fill="${BRASS}" ${S(2)}/><circle cx="0" cy="-46" r="5" fill="${BRASS}" ${S(2)}/></g><g transform="translate(34 716)"><ellipse cx="0" cy="0" rx="11" ry="4" fill="${BRASS}" ${S(2)}/><path d="M-2.600,0 V-42 H2.600 V0 Z" fill="${BRASS}" ${S(2)}/><circle cx="0" cy="-46" r="5" fill="${BRASS}" ${S(2)}/></g>
      <path d="M30,60 C30,46 40,40 52,40 M30,74 V86" fill="none" stroke="${CREAM}" stroke-width="5" stroke-linecap="round" opacity=".7"/>
      <rect x="14" y="26" width="362" height="570" rx="12" fill="none" ${S(3)}/>
      <rect x="140" y="590" width="110" height="22" rx="5" fill="${BRASS}" ${S(2)}/><rect x="143" y="593" width="104" height="16" rx="3" fill="none" stroke="${BRASS2}" stroke-width="1.2"/>${txt(195, 605.400, "THE REEF", 10.500, { ls: "1.6" })}
      ${o.done ? [152, 238].map((x) => `<path transform="translate(${x} 601)" d="M0,-5 L1.500,-1.600 L5,-1.400 L2.300,1 L3.200,4.600 L0,2.700 L-3.200,4.600 L-2.300,1 L-5,-1.400 L-1.500,-1.600 Z" fill="#e0b04a" ${S(1.2)}/>`).join("") : ""}
    </svg>`.replace(/(\d\.\d)00/g, "$1");
    return `<svg class="mu-bg" viewBox="0 0 390 740" aria-hidden="true">
      <rect width="390" height="740" fill="#5f6f9e"/>
      <rect x="14" y="26" width="362" height="570" rx="12" fill="#a8dcf0" ${S(3)}/>
      <clipPath id="muClipTank"><rect x="15.5" y="27.5" width="359" height="567" rx="10.5"/></clipPath>
      <g clip-path="url(#muClipTank)">
        <path d="M10,150 H380 M10,300 H380 M10,450 H380" stroke="#bfe6f5" stroke-width="44" opacity=".55"/>
        <g class="mu-shaft" fill="#e4f5fb"><path d="M70,20 H124 L44,600 H-30 Z" opacity=".34"/><path d="M196,20 H232 L176,600 H128 Z" opacity=".28"/><path d="M300,20 H356 L318,600 H250 Z" opacity=".34"/></g>
        <path d="M10,44 q12,-8 24,0 t24,0 t24,0 t24,0 t24,0 t24,0 t24,0 t24,0 t24,0 t24,0 t24,0 t24,0 t24,0 t24,0 t24,0 V20 H10 Z" fill="#d3eef8"/>
        <path d="M10,600 V470 C30,440 60,450 70,480 C84,456 110,470 112,500 L150,600 Z M380,600 V430 C352,410 326,430 322,462 C300,452 282,474 286,500 L250,600 Z M150,600 C160,540 200,530 222,560 C236,548 256,560 258,600 Z" fill="#93cfe6"/>
        <path d="M150,600 C150,575 163,560 176,560 C186,560 190,566 190,566 V552 C190,540 212,540 212,552 V566 C212,566 218,560 226,562 C238,566 246,580 246,600 Z M190,600 V584 C190,572 212,572 212,584 V600 Z" fill="#86c4dd" fill-rule="evenodd"/>
        ${plant(102, 566, 4, "#8fcf8a", "#6fb878", 1)}${plant(252, 574, 3, "#6fb878", "#8fcf8a", 3)}
        ${branch(166, 570, "#f39a8b")}
        ${P("M176,580 C176,560 196,552 210,558 C218,550 238,554 238,572 L240,586 H174 Z", "#b9b2a6", 2.4)}${Ln("M188,568 q6,-5 12,-2 M214,566 q7,-2 12,4", "#9d968a", 2)}${P("M176,580 C174,572 182,566 188,570 C192,564 202,568 200,576 C204,582 196,588 190,585 C184,588 176,586 176,580Z", "#9ccf7c", 2.2)}
        <path d="M10,566 Q60,546 120,562 T240,558 T380,554 V600 H10 Z" fill="#f1d89c" ${S(2.4)}/>
        <path d="M30,578 q8,-4 16,0 M90,586 q8,-4 16,0 M170,578 q8,-4 16,0 M244,588 q8,-4 16,0 M300,576 q8,-4 16,0 M340,588 q8,-4 16,0 M130,590 q6,-3 12,0" fill="none" stroke="#d9bd7c" stroke-width="2.4" stroke-linecap="round"/>
        ${shell(286, 590, CREAM)}${shell(156, 586, "#f6b3a6")}
        <g fill="#c9c2b6" stroke="${INK}" stroke-width="1.8"><ellipse cx="30" cy="590" rx="7" ry="4.5"/><ellipse cx="362" cy="592" rx="6" ry="4"/><ellipse cx="258" cy="578" rx="5" ry="3.4"/></g>
      </g>
      <g fill="none" stroke="${CREAM}" stroke-width="2">${bub(150, 150, [[0, 0, 5], [10, 24, 3.2], [-4, 46, 2.4], [6, 66, 1.8]], 9, -2)}${bub(262, 296, [[0, 0, 4.4], [8, 20, 2.8], [2, 38, 2]], 8, -5)}${bub(40, 386, [[0, 0, 3.6], [8, 18, 2.4], [3, 34, 1.8]], 10, -1)}${bub(352, 412, [[0, 0, 4], [6, 18, 2.6], [-2, 34, 2], [5, 50, 1.6]], 9, -6.5)}${bub(150, 494, [[0, 0, 3], [7, 15, 2]], 7, -3)}${bub(328, 540, [[0, 0, 2.4], [5, 12, 3], [-3, 28, 2.2], [4, 44, 3.4]], 8, -4)}${bub(132, 524, [[0, 0, 2.2], [4, 12, 2.8], [-2, 26, 2]], 7.5, -.5)}</g>
      ${o.raft ? `<g fill="#eaf7fc" stroke="${CREAM}" stroke-width="1.6"><circle cx="70" cy="45" r="4.400"/><circle cx="78" cy="43" r="5"/><circle cx="87" cy="45" r="4.200"/><circle cx="95" cy="44" r="3.400"/><circle cx="74" cy="50" r="3"/><circle cx="83" cy="50.500" r="3.600"/><circle cx="91" cy="50" r="2.800"/><circle cx="63" cy="46" r="2.600"/></g>` : ""}
    </svg>`.replace(/(\d\.\d)00/g, "$1");
  }
  const tankFront = (o = {}) => tankRoom(o, true);

  // ================= the bug zoo =================
  // viewBox 0 0 390 980 (it scrolls): one big tree, a giant stinky pink flower, a mossy log, ferns and a ferny rock.
  // SPOTS: where the beetles sit, [x, y, turn in degrees, how it moves (0 sits and rocks, 2 walks a slow loop)].
  const ZOO = { w: 390, h: 980, spots: [], shade: "deep" };
  (function () {
    const add = (list) => list.forEach(([x, y, r, w]) => ZOO.spots.push([x, y, r || 0, w ? 2 : 0]));
    add([[180, 424, 0, 1], [212, 484, -8], [180, 544, 0, 1], [212, 594, -6], [180, 670, 0, 1], [212, 716, -10]]);                 // up the trunk
    add([[196, 96, 0], [112, 142, -24], [170, 134, 10], [228, 134, -12], [282, 142, 22]]);                                            // the crown, row by row
    add([[56, 204, -40], [112, 197, 16], [168, 190, -80, 1], [224, 190, 6], [280, 197, -14], [336, 204, 36]]);
    add([[40, 258, -30], [102, 256, 90, 1], [164, 251, -18], [226, 251, 4], [288, 256, -90, 1], [350, 258, 28]]);
    add([[72, 308, -24], [122, 318, 70, 1], [172, 326, -6], [222, 326, 8], [272, 318, -70, 1], [320, 308, 22]]);
    add([[42, 506, -20], [88, 494, 16], [64, 548, 80, 1], [304, 596, -14], [352, 598, 18], [330, 642, -84, 1]]);                   // the two low boughs
    add([[128, 530, 84], [264, 608, -84]]);                                                                                         // the two limbs
    add([[50, 720, -12], [344, 742, 12]]);                                                                                          // the bushes
    add([[86, 782, 0], [36, 800, -50], [136, 806, 50], [52, 862, -120], [122, 866, 120]]);                                          // on the flower's petals
    add([[146, 768, -24], [246, 772, 26]]);                                                                                         // the roots
    add([[258, 838, 84], [300, 833, 90, 1], [342, 838, 88], [272, 884, 0], [326, 886, 0]]);                                         // along the log
    add([[214, 816, 0], [30, 940, -30], [84, 930, 86, 1], [140, 946, -14], [196, 918, 8], [246, 944, 24], [300, 936, -88, 1], [356, 944, 14], [372, 898, -16]]);   // the rock and the ground
    add([[100, 366, -70], [292, 362, 70], [26, 420, 0], [364, 440, 0], [128, 620, -30], [270, 500, 30], [20, 640, 10], [372, 690, -10], [140, 700, 0], [262, 690, 0]]);   // spares: more beetles than today's 60
    // which green or brown a not-yet-found beetle's silhouette takes: leaf green up in the leaves, bark brown on wood and ground
    ZOO.onLeaf = (x, y) => y < 350 || (y > 470 && y < 660 && (x < 110 || x > 290)) || (y > 700 && y < 760);
  })();
  // o.shade: "deep" (little sun gets through) or "light" (the first, sunnier greens); ZOO.shade is the one in use.
  // Gentle motion: hanging vines sway, light motes drift down through two pale shafts, dew twinkles on the leaves.
  const SHADES = {
    light: { bg: "#dcedc6", far: "#cbe3b0", fr: "#bcd99e", mid: "#b9da9c", near: "#a9d18c", gr: "#b5d694", grl: "#9cc57c", gr2: "#a6cc84", D1: "#4f9a66", D2: "#5fa870", M1: "#7cc884", M2: "#8fcf8a", L1: "#a5dc96", shaft: "#f3f9dc" },
    deep: { bg: "#bcd9a8", far: "#a8cb96", fr: "#99bf88", mid: "#94bd84", near: "#83b076", gr: "#9cc186", grl: "#7fa96c", gr2: "#8bb476", D1: "#3f8558", D2: "#4c9462", M1: "#68b676", M2: "#7cc07e", L1: "#93cf8a", shaft: "#e6f3c4" },
  };
  function zooRoom(o = {}) {
    const Z = SHADES[o.shade] || SHADES[ZOO.shade];
    // ---- jungle pieces ----
    const { D1, D2, M1, M2, L1 } = Z;
    const leafy = (d, c = M2) => P(d, c, 2.8);
    const veins = (d, c = D2) => Ln(d, c, 2.6);
    // a small heart leaf, its stalk at x,y
    const heart = (x, y, r, rot, c) => `<path transform="translate(${x} ${y}) rotate(${rot})" d="M0,0 C${-r},${-r * .3} ${-r * 1.1},${-r * 1.4} 0,${-r * 1.8} C${r * 1.1},${-r * 1.4} ${r},${-r * .3} 0,0Z" fill="${c}" ${S(1.8)}/>`;
    // a hanging vine: a wavy stem with a leaf at every bend
    const vine = (x, y0, len, k = 1, c = M1) => { let d = `M${x},${y0}`, lv = ""; const n = Math.round(len / 34);
      for (let i = 0; i < n; i++) { const s = (i % 2 ? -1 : 1) * k; d += ` q${s * 10},17 0,34`; lv += heart(x + s * 5, y0 + i * 34 + 17, 7.5, s > 0 ? 110 : -110, i % 3 ? c : L1); }
      return `<g class="mu-sway" style="transform-origin:${x}px ${y0}px;animation-delay:${(-(x % 9) * .8).toFixed(1)}s"><path d="${d}" fill="none" stroke="${INK}" stroke-width="5.4" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${D1}" stroke-width="2.6" stroke-linecap="round"/>${lv}${heart(x, y0 + n * 34 + 2, 8, 180, c)}</g>`; };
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
      <g class="mu-pong">${Ln("M-22,-78 c-7,-8 7,-12 0,-21 M0,-84 c-7,-8 7,-12 0,-21 M22,-78 c-7,-8 7,-12 0,-21", INK, 6)}${Ln("M-22,-78 c-7,-8 7,-12 0,-21 M0,-84 c-7,-8 7,-12 0,-21 M22,-78 c-7,-8 7,-12 0,-21", "#c9d48a", 3)}</g>
    </g>`;
    const legs = (x0, x1, ys, w = 13) => `<g class="mu-legs" fill="${INK}">${ys.map((y) => `<rect class="l" x="${x0 - w + 3}" y="${y}" width="${w}" height="4.600" rx="2.300"/><rect class="r" x="${x1 - 3}" y="${y}" width="${w}" height="4.600" rx="2.300"/>`).join("")}</g>`;
    const log = `<g class="mu-walker mu-wlog"><g transform="translate(296 866)">${legs(-82, 70, [-4, 12])}
      ${P("M-70,-22 H58 C72,-22 72,24 58,24 H-70 C-84,24 -84,-22 -70,-22 Z", "#b07a52", 2.8)}
      <ellipse cx="60" cy="1" rx="12" ry="23" fill="#e3b98a" ${S(2.6)}/><ellipse cx="60" cy="1" rx="6" ry="12.5" fill="none" stroke="#c9955f" stroke-width="2"/><ellipse cx="60" cy="1" rx="1.6" ry="3.4" fill="#c9955f"/>
      ${Ln("M-60,4 H-20 M-8,10 H30 M-50,14 H-34 M0,-2 H24", "#96633f", 2.6)}
      ${P("M-74,-14 C-70,-30 -52,-32 -44,-24 C-36,-34 -16,-34 -8,-23 C0,-31 18,-30 24,-20 C30,-14 22,-8 14,-11 C6,-5 -6,-6 -12,-12 C-22,-4 -38,-5 -44,-12 C-54,-5 -70,-6 -74,-14 Z", "#9ccf7c", 2.6)}
      ${Ln("M-62,-18 q4,-4 9,-2 M-30,-22 q5,-3 10,0 M2,-20 q5,-3 9,0", "#78b862", 2.2)}
      ${P("M-78,10 C-82,2 -74,-4 -68,0 C-64,-6 -54,-2 -56,6 C-52,12 -58,18 -64,16 C-70,20 -78,16 -78,10Z", "#9ccf7c", 2.2)}
    </g></g>${shroom(362, 846, .8)}`;
    const rock = `<g class="mu-walker mu-wrock"><g transform="translate(220 842) scale(1.12)">${legs(-34, 34, [-8, 3], 11)}${P("M-34,10 C-40,-8 -26,-26 -6,-26 C6,-34 30,-26 34,-8 C40,0 36,10 30,10 Z", "#c9c2b6", 2.8)}${Ln("M-18,-10 q6,-6 14,-4 M10,-14 q6,0 10,5", "#a9a295", 2.2)}
      ${P("M-34,4 C-36,-6 -26,-10 -20,-6 C-16,-12 -6,-8 -8,0 C-4,6 -12,12 -18,9 C-24,13 -34,10 -34,4Z", "#9ccf7c", 2.2)}</g></g>`;
    const CROWN = "M24,330 C0,300 6,250 36,236 C20,190 52,150 92,156 C92,110 140,84 176,104 C196,62 262,66 276,110 C314,96 356,128 350,172 C388,190 394,248 362,272 C378,312 348,350 310,344 C296,372 250,378 228,356 C210,378 170,378 156,356 C132,378 88,372 78,344 C54,352 32,346 24,330 Z";
    const BOUGH_L = "M8,540 C-6,512 10,480 38,480 C50,456 92,458 102,484 C126,490 130,526 108,540 C104,566 66,576 48,560 C30,566 12,556 8,540 Z";
    const BOUGH_R = "M276,622 C262,596 278,566 306,568 C320,548 360,552 368,578 C390,588 388,622 366,632 C358,656 322,662 308,646 C292,650 280,638 276,622 Z";
    return `<svg class="mu-bg" viewBox="0 0 390 980" aria-hidden="true">
      <rect width="390" height="980" fill="${Z.bg}"/>
      <!-- far jungle, pale in the mist -->
      <path d="M-10,0 H400 V250 C372,236 352,262 330,250 C310,280 280,262 262,284 C236,262 206,290 180,270 C150,292 122,266 96,286 C70,262 40,282 20,258 C8,266 -4,260 -10,250 Z" fill="${Z.far}"/>
      <path d="M40,270 C36,420 44,600 38,780 H58 C62,600 54,420 60,270 Z M326,270 C330,440 322,620 330,790 H350 C344,620 352,440 346,270 Z M118,280 C114,420 120,560 116,700 H128 C132,560 126,420 130,280 Z M268,286 C272,430 266,570 270,710 H282 C278,570 284,430 280,286 Z" fill="${Z.far}"/>
      ${frond(40, 300, 90, -150, Z.fr)}${frond(40, 300, 90, -20, Z.fr)}${frond(336, 300, 90, -160, Z.fr)}${frond(336, 300, 90, -30, Z.fr)}
      <g class="mu-shaft" fill="${Z.shaft}"><path d="M250,0 H310 L170,800 H80 Z" opacity=".3"/><path d="M96,0 H130 L40,640 H-10 Z" opacity=".24"/></g>
      <!-- nearer green, either side -->
      <path d="M-10,470 C10,440 44,452 54,480 C80,470 96,500 86,524 C110,540 104,580 78,588 C84,620 50,640 30,620 C14,640 -4,630 -10,616 Z M400,420 C378,396 346,410 340,438 C314,432 300,462 312,484 C290,502 298,540 324,546 C320,576 354,592 372,572 C384,588 396,582 400,572 Z" fill="${Z.mid}"/>
      <path d="M-10,660 C20,640 50,656 60,684 C90,676 110,704 100,730 L100,800 H-10 Z M400,640 C374,628 346,646 340,672 C312,668 296,696 306,722 L300,800 H400 Z M110,760 C120,720 160,716 176,740 C196,716 240,720 250,756 L250,800 H110 Z" fill="${Z.near}"/>
      <rect x="0" y="776" width="390" height="204" fill="${Z.gr}"/><path d="M0,776 Q50,764 100,776 T200,776 T300,776 T390,774" fill="none" stroke="${Z.grl}" stroke-width="3" stroke-linecap="round"/>
      <path d="M0,930 Q80,910 160,928 T320,922 T390,930 V980 H0 Z" fill="${Z.gr2}"/>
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
      <!-- the gold plaque, hung on a nail between two beetle perches (it matches THE REEF on the tank) -->
      ${Ln("M176,622 L196,611 L216,622", INK, 2)}<circle cx="196" cy="611" r="2.6" fill="${BRASS2}" ${S(1.6)}/>
      <rect x="164" y="623.500" width="64" height="20" rx="5" fill="${INK}"/><rect x="164" y="621" width="64" height="20" rx="5" fill="${BRASS}" ${S(2)}/><rect x="167" y="624" width="58" height="14" rx="3" fill="none" stroke="${BRASS2}" stroke-width="1.2"/>${txt(196, 634.800, "BUG ZOO", 9.500, { ls: "1.3" })}
      ${P("M160,712 C154,760 132,796 92,826 C124,830 152,820 170,800 Z", "#b07a52", 2.8)}${P("M234,712 C240,760 262,796 300,826 C268,830 242,820 224,800 Z", "#b07a52", 2.8)}${Ln("M158,740 C150,776 134,800 112,818 M236,740 C244,776 260,800 282,818", "#96633f", 2.4)}
      ${swag(104, 530, 166, 640, 10, M2)}${swag(226, 470, 296, 580, 12, M2)}
      <!-- the crown: big leaves breaking its edge, a dark layer under, the leaves, light tufts on top -->
      ${[[26, 312], [8, 262], [30, 222], [44, 178], [84, 146], [108, 112], [160, 92], [204, 72], [250, 76], [292, 104], [338, 122], [360, 164], [384, 214], [386, 262], [372, 304], [340, 346], [286, 366], [228, 368], [156, 370], [92, 364], [48, 348]].map(([x, y], i) => { const a = Math.atan2(x - 196, 226 - y) * 180 / Math.PI;
        return `<g transform="translate(${x} ${y}) rotate(${a.toFixed(0)})">${[[-30, D1], [30, i % 2 ? L1 : M2], [0, i % 3 ? M1 : L1]].map(([t, c]) => `<path transform="rotate(${t})" d="M0,8 C-13,-4 -12,-24 0,-36 C12,-24 13,-4 0,8Z" fill="${c}" ${S(2.4)}/><path transform="rotate(${t})" d="M0,2 V-26" stroke="${D2}" stroke-width="1.8" stroke-linecap="round"/>`).join("")}</g>`; }).join("")}
      <path d="${CROWN}" fill="${D2}" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round" transform="translate(0 16)"/>
      ${leafy(CROWN, M1)}
      <path d="M52,238 C40,200 64,168 98,172 C98,132 138,106 172,122 C150,130 136,150 138,176 C104,176 86,204 96,236 C78,232 62,234 52,238 Z M196,96 C214,76 252,80 266,110 C246,106 228,112 218,126 C212,114 204,104 196,96 Z M286,124 C314,116 342,140 338,174 C324,160 304,156 290,162 C296,148 294,134 286,124 Z" fill="${L1}"/>
      ${veins("M70,300 C90,312 116,308 128,292 M252,304 C274,316 300,310 312,294 M150,232 C174,246 208,246 232,230 M262,212 C276,220 292,216 300,206 M168,318 C186,328 206,328 222,318 M300,262 C316,270 334,266 344,254 M44,286 C52,292 62,292 70,286 M180,170 C192,178 208,178 220,170")}
      <path d="${BOUGH_L}" fill="${D2}" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round" transform="translate(0 12)"/>${leafy(BOUGH_L, M1)}${veins("M36,528 C50,536 68,534 78,524 M50,500 C60,506 72,504 80,498")}
      <path d="${BOUGH_R}" fill="${D2}" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round" transform="translate(0 12)"/>${leafy(BOUGH_R, M1)}${veins("M304,620 C318,628 336,626 346,616 M312,594 C322,600 334,598 342,592")}${brom(70, 470, .72)}${brom(338, 562, .72)}
      <!-- vines: hanging from the crown and the boughs, and slung across -->
      ${vine(40, 336, 102, 1)}${vine(356, 318, 204, -1)}${vine(132, 368, 102, -1, M2)}${vine(262, 364, 136, 1, M2)}${vine(44, 560, 102, 1, M2)}${vine(340, 644, 68, -1)}
      ${swag(96, 362, 36, 490, 14)}${swag(296, 362, 344, 574, 26)}
      <!-- the top of the picture: the canopy closing over, with more vines -->
      <path d="M-10,-10 H400 V34 C384,52 362,44 352,30 C340,50 312,50 302,32 C288,50 262,48 254,30 C240,46 216,46 206,30 C192,48 166,48 156,30 C142,48 118,48 108,32 C94,50 68,48 60,30 C46,48 22,48 14,32 C6,40 -4,40 -10,34 Z" fill="${D1}" ${S(2.8)}/>
      <path d="M-10,-10 H400 V16 C380,30 360,26 350,14 C336,30 314,28 304,14 C288,30 264,28 256,14 C240,28 218,28 208,14 C192,30 168,28 158,14 C142,28 120,28 110,14 C94,30 70,28 62,14 C46,28 24,28 16,14 C8,22 -2,22 -10,16 Z" fill="${D2}"/>
      ${vine(62, 34, 102, 1, M2)}${vine(326, 34, 68, -1, M2)}${vine(222, 32, 34, 1)}
      <!-- the understory -->
      ${monstera(50, 752, 1.05, -8)}${monstera(18, 766, .8, -40, D2)}${monstera(344, 772, 1.05, 10)}${monstera(378, 780, .8, 38, D2)}
      ${rock}${log}${flower}
      ${brom(150, 916, 1)}${brom(352, 966, .8)}${brom(24, 968, .8)}
      ${shroom(214, 958, 1)}${shroom(226, 962, .7)}${shroom(110, 956, .8)}
      ${tuft(160, 966)}${tuft(60, 972)}${tuft(270, 968)}${tuft(318, 974)}${tuft(224, 926)}${tuft(16, 904)}${tuft(374, 920)}
      <g fill="${CREAM}" stroke="${INK}" stroke-width="1.6"><circle cx="176" cy="950" r="3.4"/><circle cx="324" cy="956" r="3"/><circle cx="84" cy="962" r="2.6"/></g>
    
      ${[[236, 150, 3.4, 11, 0], [206, 330, 2.6, 13, -4], [176, 520, 3, 12, -8], [146, 690, 2.4, 14, -2], [262, 60, 2.4, 12, -6], [96, 180, 2.6, 13, -9], [70, 380, 3, 11, -3], [44, 560, 2.2, 14, -7], [300, 250, 2, 15, -11], [120, 840, 2.6, 12, -5], [330, 470, 2.2, 14, -1], [224, 760, 2, 13, -10]].map(([x, y, r, d, dl]) => `<circle class="mu-mote" cx="${x}" cy="${y}" r="${r}" fill="#fffbe0" style="animation-duration:${d}s;animation-delay:${dl}s"/>`).join("")}
      ${[[118, 168, 0], [250, 150, -1.5], [316, 232, -3], [64, 262, -2.2], [196, 292, -4], [62, 508, -1], [336, 606, -3.4], [44, 716, -2.6], [352, 738, -.6]].map(([x, y, dl]) => `<path class="mu-dew" style="transform-origin:${x}px ${y}px;animation-delay:${dl}s" d="M${x},${y - 5} Q${x + 1.2},${y - 1.2} ${x + 5},${y} Q${x + 1.2},${y + 1.2} ${x},${y + 5} Q${x - 1.2},${y + 1.2} ${x - 5},${y} Q${x - 1.2},${y - 1.2} ${x},${y - 5}Z" fill="${CREAM}"/>`).join("")}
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
    // the museum's sound switch (the house icons' speaker, in the museum's line)
    sound: `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 9.2h3.4L12 5.4v13.2l-4.6-3.8H4Z" fill="#ffe08a" ${S(1.9)}/><path d="M15.2 9.2c1.2 1.6 1.2 4 0 5.6M17.8 6.8c2.4 2.8 2.4 7.6 0 10.4" fill="none" ${S(1.9)}/></svg>`,
    soundOff: `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 9.2h3.4L12 5.4v13.2l-4.6-3.8H4Z" fill="${CREAM}" ${S(1.9)}/><path d="M15.4 9.4l5 5.2M20.4 9.4l-5 5.2" fill="none" ${S(1.9)}/></svg>`,
    plaque: `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3" fill="${BRASS}" ${S(2)}/><path d="M7,10 H17 M7,14 H14" fill="none" ${S(2)}/></svg>`,
    // the plaque card's ornaments: a corner rosette and a little flourish to sit under a name
    rosette: `<svg viewBox="-12 -12 24 24" aria-hidden="true"><path d="M3,0 C6,-4 10,-4 11,0 C10,4 6,4 3,0Z M0,3 C-4,6 -4,10 0,11 C4,10 4,6 0,3Z" fill="${GOLD}" ${S(1.6)}/><circle r="5" fill="${GOLD}" ${S(1.9)}/><circle r="1.9" fill="${GOLD2}"/></svg>`,
    flourish: `<svg viewBox="0 0 120 14" width="120" height="14" aria-hidden="true"><path d="M8,7 H46 M74,7 H112" fill="none" stroke="${GOLD2}" stroke-width="2" stroke-linecap="round"/><circle cx="4" cy="7" r="2" fill="${GOLD2}"/><circle cx="116" cy="7" r="2" fill="${GOLD2}"/><path d="M60,1.500 L66,7 L60,12.500 L54,7 Z" fill="${CREAM}" ${S(1.6)}/><circle cx="49.500" cy="7" r="1.600" fill="${GOLD2}"/><circle cx="70.500" cy="7" r="1.600" fill="${GOLD2}"/></svg>`.replace(/(\d\.\d)00/g, "$1"),
  };

  window.MUSEUM_ART = { hall, portrait, framed, frame, PEOPLE, OUTFITS, DRINKS, TREATS, table, stand, cafeRoom, CAFE, tankRoom, tankFront, TANK, zooRoom, ZOO, ICON, HALL: { TOP, END, END_MIN, W: 390 } };
})();
