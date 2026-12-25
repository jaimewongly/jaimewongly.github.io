/* The three "very special thanks" chibi portraits, for the town notice board (Jaime, 2026-12-25: pinned up as
 * polaroids, in the app and on the website). A COPY of the portrait, frame and card-ornament pieces of museum-art.js,
 * so the website's board never loads the museum (which is app only). KEEP IN STEP: a change to a portrait, its line or
 * its frame in museum-art.js is made here too. Ids: "tb" plus a number from each call, so a polaroid and the open card
 * never share one. Exposes window.THANKS_ART = { portrait, framed, PEOPLE, ICON }. */
(function () {
  "use strict";
  const INK = "#7a4e32", SOFT = "#9a6e50", CREAM = "#fffdf8", CH = "#ffb0c0";
  const WOOD = "#8a5c40", WOOD2 = "#a06d4b", BRASS = "#e8c069", BRASS2 = "#cf9f45", GOLD = "#e0b04a", GOLD2 = "#b98a2c";
  const SKIN = "#fde0c6";
  const S = (w = 2.5) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const P = (d, fill, w = 2.5) => `<path d="${d}" fill="${fill}" ${S(w)}/>`;
  const Ln = (d, col = INK, w = 1.6) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const img = (url, x, y, w, o = {}) => `<image href="${url}" x="${x}" y="${y}" width="${w}" height="${o.h || w}"${o.tf ? ` transform="${o.tf}"` : ""}/>`;
  const BEETLE = (id) => `../beetle-match/img/beetles/${id}.svg`;

  let uid = 0;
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
      return `${torso(c)}<clipPath id="tbKnit${++uid}"><path d="M9,122 C9,101 25,92 43,90 Q50,99 57,90 C75,92 91,101 91,122 Z"/></clipPath><g clip-path="url(#tbKnit${uid})">${Ln("M10,109" + zig, c2, 2.4)}${Ln("M10,104.5" + zig, c3, 1.5)}${dots}</g>${torso("none")}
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
      mat: MAT, line: "Chess Tester Extraordinaire.",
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

  const ICON = {
    back: `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M14,5 L7,12 L14,19" fill="none" ${S(3.2)}/></svg>`,
    next: `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M10,5 L17,12 L10,19" fill="none" ${S(3.2)}/></svg>`,
    rosette: `<svg viewBox="-12 -12 24 24" aria-hidden="true"><path d="M3,0 C6,-4 10,-4 11,0 C10,4 6,4 3,0Z M0,3 C-4,6 -4,10 0,11 C4,10 4,6 0,3Z" fill="${GOLD}" ${S(1.6)}/><circle r="5" fill="${GOLD}" ${S(1.9)}/><circle r="1.9" fill="${GOLD2}"/></svg>`,
    flourish: `<svg viewBox="0 0 120 14" width="120" height="14" aria-hidden="true"><path d="M8,7 H46 M74,7 H112" fill="none" stroke="${GOLD2}" stroke-width="2" stroke-linecap="round"/><circle cx="4" cy="7" r="2" fill="${GOLD2}"/><circle cx="116" cy="7" r="2" fill="${GOLD2}"/><path d="M60,1.500 L66,7 L60,12.500 L54,7 Z" fill="${CREAM}" ${S(1.6)}/><circle cx="49.500" cy="7" r="1.600" fill="${GOLD2}"/><circle cx="70.500" cy="7" r="1.600" fill="${GOLD2}"/></svg>`.replace(/(\d\.\d)00/g, "$1"),
  };
  window.THANKS_ART = { portrait, framed, PEOPLE, ICON };
})();
