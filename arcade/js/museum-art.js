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
  // Marble veins that behave like real marble (Jaime, 2026-12-31: "actually touching stuff, not floating wiggles"):
  // every vein runs from one edge of the slab to another, each branch forks off a vein and runs on to an edge, and the
  // thin gold vein forks off a grey one. Drawn inside the slab's clip, so every end meets an edge. x, y, w, h: the
  // slab's box; o.clip: the slab's own shape (default the box); o.every: one main vein per this many units of width.
  let veinN = 0;
  function veins(x, y, w, h, seed, o = {}) {
    let s = (seed * 9301 + 49297) % 233280; const r = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
    const id = "muVein" + (veinN++), n = Math.max(1, Math.round(w / (o.every || 64))), grey = [], gold = [];
    const run = (h * (o.slant || 4.2)), f = (v) => v.toFixed(1);
    const line = (x0, y0, x1, y1) => { const k = 3, pts = [[x0, y0]];   // a slightly wandering line in k steps
      for (let i = 1; i < k; i++) pts.push([x0 + (x1 - x0) * i / k + (r() - .5) * run * .25, y0 + (y1 - y0) * i / k + (r() - .5) * h * .12]);
      pts.push([x1, y1]); return pts; };
    const d = (pts) => "M" + pts.map((p) => f(p[0]) + "," + f(p[1])).join(" L");
    for (let i = 0; i < n; i++) {
      const dir = r() < .5 ? -1 : 1, x0 = x + (i + .15 + r() * .7) * w / n, len = run * (.8 + r() * .7);
      const main = line(x0, y - 2, x0 + dir * len, y + h + 2); grey.push(d(main));
      const at = main[1 + Math.floor(r() * 2)], up = r() < .4;   // a branch off a bend of the main vein, on to the top or bottom edge
      grey.push(d(line(at[0], at[1], at[0] + dir * run * (.5 + r() * .6), up ? y - 2 : y + h + 2)));
      if (i % 2 === (seed % 2)) { const g = main[2], gu = r() < .5;   // a gold vein forks off this one
        gold.push(d(line(g[0], g[1], g[0] - dir * run * (.6 + r() * .5), gu ? y - 2 : y + h + 2))); }
    }
    return `<clipPath id="${id}">${o.clip || `<rect x="${x}" y="${y}" width="${w}" height="${h}"/>`}</clipPath><g clip-path="url(#${id})" fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d="${grey.join(" ")}" stroke="${o.vein || VEIN}" stroke-width="${o.w || 1.5}"/>${gold.length ? `<path d="${gold.join(" ")}" stroke="${o.gold || "#d0aa52"}" stroke-width="${(o.w || 1.5) * .72}"/>` : ""}</g>`;
  }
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
  // The 2026-12-27 glow-up (the scenery is in museum-glow.js): five arches in a row, each a rich little view into its
  // room (Aquarium, Café, the Jazz Lounge in the middle, Bug Zoo, and the new Dinosaur Hall), the thank-you portraits
  // above, and the red runner up the middle to the middle arch's door (the Lounge's until 2026-12-30, the Conservatory's since). Along the front stand the four statues, one per
  // collection: hand-carved wood until that collection is complete, then gold, each with its brass progress plate.
  // LAYOUTS holds the arch row and the statue spots, so another arrangement is a new entry (?entrance=2 shows the
  // second, the Dinosaur Hall wider in the middle). o: { done: { fish, cupcake, beetle, fossil }, counts: { same: [got, of] }, end, layout }
  const TOP = 84, FLOOR = 470, END = 676, END_MIN = 596, ATOP = 246;
  const LAYOUTS = {
    // (2026-12-30) the Conservatory takes the middle arch, wider; the Jazz Lounge keeps its own small door at the end of
    // the row; five statues, one under each arch's room, behind the ropes either side of the runner
    1: { arches: (() => { const ws = [64, 64, 76, 64, 64]; let x = 4; return [["aquarium", "Aquarium"], ["cafe", "Café"], ["conservatory", "Conservatory"], ["bugzoo", "Bug Zoo"], ["dinohall", "Dinosaurs"]].map(([k, n], i) => { const a = [k, n, x + 5, x + ws[i] - 5]; x += ws[i] + 2; return a; }); })(),
      door: [352, 382], statues: [["fish", 36], ["cupcake", 102], ["plant", 172], ["beetle", 242], ["skull", 308]], sk: .9, ropes: [[5, 69, 136], [208, 275, 341, 385]] },
    2: { arches: (() => { const ws = [69, 69, 94, 69, 69]; let x = 4; return [["aquarium", "Aquarium"], ["cafe", "Café"], ["dinohall", "Dinosaur Hall"], ["bugzoo", "Bug Zoo"], ["lounge", "Lounge"]].map(([k, n], i) => { const a = [k, n, x + 5, x + ws[i] - 5]; x += ws[i] + 2.5; return a; }); })(),
      statues: [["fish", 41], ["cupcake", 118], ["beetle", 272], ["skull", 349]], ropes: [[6, 79.5, 156], [234, 310.5, 384]] },
  };
  const STATUE = { plant: ["plant", "Plants"], fish: ["fish", "Fish"], cupcake: ["pastry", "Pastries", "pastry"], beetle: ["beetle", "Beetles"], skull: ["fossil", "Fossils"] };
  // a flat brass filigree either side of "VERY SPECIAL THANKS": a fine rule, two leaves and a scroll curl (Jaime, 2026-12-27)
  function filigree(c) {
    const B = window.MUSEUM_GLOW.BRASS, D = "#a8823a";
    const half = `<circle cx="12" cy="${c}" r="1.8" fill="${B}"/><path d="M16,${c} H58" stroke="${B}" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M58,${c} C54,${c - 5.6} 47,${c - 6.4} 42,${c - 5} C47,${c - 2.4} 53,${c - 1} 58,${c} Z" fill="${B}" stroke="${D}" stroke-width=".7" stroke-linejoin="round"/>
      <path d="M58,${c} C54,${c + 5.6} 47,${c + 6.4} 42,${c + 5} C47,${c + 2.4} 53,${c + 1} 58,${c} Z" fill="${B}" stroke="${D}" stroke-width=".7" stroke-linejoin="round"/>
      <path d="M58,${c} H70 C76,${c} 80,${c - 6.4} 86,${c - 6.4} C91,${c - 6.4} 94,${c - 3} 93,${c} C92,${c + 3} 88,${c + 3.4} 86.4,${c + 1} C85.4,${c - .6} 86.6,${c - 2.4} 88.4,${c - 2}" fill="none" stroke="${B}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M99,${c - 2.6} L101.6,${c} L99,${c + 2.6} L96.4,${c} Z" fill="${B}"/>`;
    return `<g>${half}</g><g transform="translate(390 0) scale(-1 1)">${half}</g>`;
  }
  // one statue, its base's middle at x, y, at size k
  function statueAt(key, x, y, k, counts, done) {
    // [kind, name, figure]: the café's spot (key "cupcake") shows the pastry statue (2027-01-02: all the café's pastries)
    const GL = window.MUSEUM_GLOW, [kind, name, figKey = key] = STATUE[key], c = counts[kind] || [0, 0];   // c[0] null: a count with no "found" (the Conservatory's own collection)
    return `<g class="mu-statue" data-statue="${key}">${GL.statue(x, +y.toFixed(1), figKey, (() => { try { return GL.FIG[figKey](); } catch (e) { return ""; } })(), !!done[kind], name, c[0], c[1], +k.toFixed(3))}</g>`;
  }
  // a red runner with gold edging, as a four-cornered floor shape: [x, y] top-left, top-right, bottom-right, bottom-left
  function runnerShape(q, inset) {
    const [a, b, c, d] = q, mid = (p, r, t) => [p[0] + (r[0] - p[0]) * t, p[1] + (r[1] - p[1]) * t];
    const P2 = (pts) => pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + "," + p[1].toFixed(1)).join(" ");
    return `<path d="${P2(q)} Z" fill="#e0564a" ${S(2.4)}/>${inset(mid, P2, a, b, c, d)}`;
  }
  const HALL_STYLES = ["a", "b", "c"], HALL_DEFAULT = "b";
  const FLOORS = {
    a(L, end, D, deep, counts, done) {   // the aisle: statues either side of the runner, roped in on two sides
      const mid = L.arches[2], cx = (mid[2] + mid[3]) / 2, rt = Math.min(24, (mid[3] - mid[2]) / 2 - 6), rb = rt + 16 * deep, rEnd = end + 4, y0 = FLOOR + 4;
      const edge = (y, s) => cx + s * (rt + (rb - rt) * (y - y0) / (rEnd - y0));
      const runner = runnerShape([[cx - rt, y0], [cx + rt, y0], [cx + rb, rEnd], [cx - rb, rEnd]], () => `<path d="M${cx - rt + 5},${FLOOR + 6} L${cx - rb + 6},${rEnd} M${cx + rt - 5},${FLOOR + 6} L${cx + rb - 6},${rEnd}" fill="none" stroke="${GOLD}" stroke-width="2.4"/>`);
      const k = .9 * Math.min(1, deep), sy = FLOOR + .79 * D, ry = FLOOR + .985 * D, by = FLOOR + .4 * D, pk = .74 * Math.min(1, deep), bk = pk * .8;
      const xl = +(edge(ry, -1) - 11).toFixed(1), xr = +(edge(ry, 1) + 11).toFixed(1), xlb = +(edge(by, -1) - 9).toFixed(1), xrb = +(edge(by, 1) + 9).toFixed(1);
      const GL = window.MUSEUM_GLOW, side = GL.ropeLine([[xlb, +by.toFixed(1), bk], [xl, +ry.toFixed(1), pk]], pk) + GL.ropeLine([[xrb, +by.toFixed(1), bk], [xr, +ry.toFixed(1), pk]], pk);
      const sts = [["fish", 6 + (xl - 6) * .24], ["cupcake", 6 + (xl - 6) * .72], ["plant", xr + (385 - xr) / 6], ["beetle", xr + (385 - xr) / 2], ["skull", xr + (385 - xr) * 5 / 6]].map(([key, x]) => statueAt(key, x, sy, k, counts, done)).join("");
      const front = GL.ropeLine([[6, +ry.toFixed(1)], [+((6 + xl) / 2).toFixed(1), +ry.toFixed(1)], [xl, +ry.toFixed(1)]], pk) + GL.ropeLine([[xr, +ry.toFixed(1)], [+((xr * 2 + 385) / 3).toFixed(1), +ry.toFixed(1)], [+((xr + 385 * 2) / 3).toFixed(1), +ry.toFixed(1)], [385, +ry.toFixed(1)]], pk);
      return runner + side + sts + front;
    },
    b(L, end, D, deep, counts, done) {   // the gallery: a runner across the doors, the statues up on a long plinth behind a closed rope
      const y0 = FLOOR + 7, y1 = FLOOR + 7 + Math.max(16, .12 * D + 4);
      const runner = runnerShape([[-4, y0], [394, y0], [394, y1], [-4, y1]], () => `<path d="M-4,${y0 + 4} H394 M-4,${(y1 - 4).toFixed(1)} H394" fill="none" stroke="${GOLD}" stroke-width="2"/>${Array.from({ length: 13 }, (_, i) => `<path d="M${15 + i * 30},${((y0 + y1) / 2 - 2.6).toFixed(1)} l3.2,2.6 l-3.2,2.6 l-3.2,-2.6 Z" fill="${GOLD}"/>`).join("")}`);
      const k = .93 * Math.min(1, deep), sy = FLOOR + .76 * D + 6 * Math.min(1, deep), top = sy - 13 * k, face = sy + 4 * k, bot = sy + 20 * k, x0 = 28, x1 = 362;
      const stage = `<ellipse cx="195" cy="${(bot + 2).toFixed(1)}" rx="192" ry="5" fill="#5a3e2a" opacity=".12"/>
        <path d="M${x0 + 8},${top.toFixed(1)} H${x1 - 8} L${x1},${face.toFixed(1)} H${x0} Z" fill="#c9a77e" ${S(2.2)}/>
        <rect x="${x0}" y="${face.toFixed(1)}" width="${x1 - x0}" height="${(bot - face).toFixed(1)}" fill="#efe4cc" ${S(2.2)}/>
        <path d="M${x0},${(face + 3).toFixed(1)} H${x1}" stroke="${WOOD}" stroke-width="2.6"/>
        ${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="${(x0 + 8 + i * 53.6).toFixed(1)}" y="${(face + 6.5).toFixed(1)}" width="45" height="${Math.max(3, bot - face - 10).toFixed(1)}" rx="2" fill="#e9dbbd" stroke="#dccaa6" stroke-width="1"/>`).join("")}`;
      const sts = [["fish", 61], ["cupcake", 128], ["plant", 195], ["beetle", 262], ["skull", 329]].map(([key, x]) => statueAt(key, x, sy, k, counts, done)).join("");
      const ry = +(FLOOR + .985 * D).toFixed(1), pk = .62 * Math.min(1, deep);
      const ropes = window.MUSEUM_GLOW.ropeLine([7, 82.2, 157.4, 232.6, 307.8, 383].map((x) => [x, ry]), pk);   // wall to wall in front of the plinth (Jaime 2026-12-30: the rope should reach both sides)
      return runner + stage + sts + ropes;
    },
    c(L, end, D, deep, counts, done) {   // the round rug: the statues in an arc in front of it, behind an arc of ropes
      const cx = 190, cy = FLOOR + .3 * D, rx = 86, ry = Math.max(16, .17 * D);
      const rug = `<ellipse cx="${cx}" cy="${cy.toFixed(1)}" rx="${rx}" ry="${ry.toFixed(1)}" fill="#e0564a" ${S(2.4)}/>
        <ellipse cx="${cx}" cy="${cy.toFixed(1)}" rx="${rx - 8}" ry="${(ry - 5).toFixed(1)}" fill="none" stroke="${GOLD}" stroke-width="2.4"/>
        <ellipse cx="${cx}" cy="${cy.toFixed(1)}" rx="${rx * .42}" ry="${(ry * .42).toFixed(1)}" fill="#c94a40" stroke="${GOLD}" stroke-width="2"/>
        ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = i * Math.PI / 4; return `<circle cx="${(cx + Math.cos(a) * rx * .66).toFixed(1)}" cy="${(cy + Math.sin(a) * ry * .66).toFixed(1)}" r="2.4" fill="${GOLD}"/>`; }).join("")}`;
      const k = .97 * Math.min(1, deep), spots = [["fish", 38, .64], ["skull", 342, .64], ["cupcake", 108, .76], ["beetle", 272, .76], ["plant", 190, .84]];
      const sts = spots.map(([key, x, f]) => statueAt(key, x, FLOOR + f * D, k * (.94 + .08 * f), counts, done)).join("");
      const pk = .7 * Math.min(1, deep), rp = [[6, .76], [74, .86], [150, .97], [230, .97], [306, .86], [384, .76]].map(([x, f]) => [x, +(FLOOR + f * D).toFixed(1)]);
      return rug + sts + window.MUSEUM_GLOW.ropeLine(rp, pk);
    },
  };
  // the second entrance (?entrance=2): the runner and the four statues as they were
  function oldFloor(L, end, D, deep, counts, done) {
    const mid = L.arches[2], cx = (mid[2] + mid[3]) / 2, rt0 = Math.min(24, (mid[3] - mid[2]) / 2 - 6), rb = rt0 + 16 * deep, rEnd = end + 4;
    const runner = `<path d="M${cx - rt0},${FLOOR + 4} H${cx + rt0} L${cx + rb},${rEnd} H${cx - rb} Z" fill="#e0564a" ${S(2.4)}/><path d="M${cx - rt0 + 5},${FLOOR + 6} L${cx - rb + 6},${rEnd} M${cx + rt0 - 5},${FLOOR + 6} L${cx + rb - 6},${rEnd}" fill="none" stroke="${GOLD}" stroke-width="2.4"/>`;
    const k = 1.1 * (L.sk || 1) * Math.min(1, deep), sy = FLOOR + .81 * D, ry = FLOOR + .96 * D, pk = +(.74 * Math.min(1, deep)).toFixed(3);
    return runner + L.statues.map(([key, x]) => statueAt(key, x, sy, k, counts, done)).join("") + L.ropes.map((xs) => window.MUSEUM_GLOW.ropeLine(xs.map((x) => [x, +ry.toFixed(1)]), pk)).join("");
  }
  function hall(o) {
    const GL = window.MUSEUM_GLOW, L = LAYOUTS[o.layout] || LAYOUTS[1], done = o.done || {}, counts = o.counts || {};
    const end = Math.round(Math.max(END_MIN, Math.min(END, o.end || END))), D = end - FLOOR, deep = D / (END - FLOOR);
    // the wall: panel mouldings behind each portrait, brass sconces between
    let wall = `<rect x="0" y="${TOP}" width="390" height="${FLOOR - TOP}" fill="${WALL}"/>`;
    [68, 195, 322].forEach((cx) => { wall += `<rect x="${cx - 52}" y="110" width="104" height="128" rx="4" fill="#f1dfc0" stroke="#e2cba3" stroke-width="2"/><rect x="${cx - 47}" y="115" width="94" height="118" rx="2.5" fill="none" stroke="#fbf1dd" stroke-width="1.6"/>`; });
    [131.5, 258.5].forEach((x) => { const cand = (cx) => `<rect x="${cx - 2.6}" y="156" width="5.2" height="11" rx="1" fill="${CREAM}" ${S(1.4)}/><path d="M${cx},148 C${cx + 3},152 ${cx + 2.4},155 ${cx},155.6 C${cx - 2.4},155 ${cx - 3},152 ${cx},148 Z" fill="#ffe08a" ${S(1.2)}/><path d="M${cx - 5},167 H${cx + 5} L${cx + 3},171 H${cx - 3} Z" fill="${BRASS}" ${S(1.4)}/>`;
      wall += `<path d="M${x - 11},171 C${x - 11},180 ${x - 2},182 ${x},178 C${x + 2},182 ${x + 11},180 ${x + 11},171" fill="none" stroke="${INK}" stroke-width="4.4" stroke-linecap="round"/><path d="M${x - 11},171 C${x - 11},180 ${x - 2},182 ${x},178 C${x + 2},182 ${x + 11},180 ${x + 11},171" fill="none" stroke="${BRASS}" stroke-width="2" stroke-linecap="round"/>
        <ellipse cx="${x}" cy="176" rx="4" ry="8" fill="${BRASS}" ${S(1.6)}/><circle cx="${x}" cy="186" r="2.4" fill="${GOLD}" ${S(1.2)}/>${cand(x - 11)}${cand(x + 11)}`; });
    wall += `<rect x="0" y="${TOP}" width="390" height="20" fill="${WOOD}"/><path d="M0,${TOP + 20} H390" ${S(2.5)}/>${filigree(TOP + 10)}${txt(195, TOP + 14.2, "VERY SPECIAL THANKS", 9.5, { fill: "#f6dfae", ls: "1.6" })}
      <path d="M0,${ATOP - 14} H390" stroke="#e2cba3" stroke-width="2"/>`;
    const person = (cx, name) => `<g class="mu-tap" data-person="${name}" role="button" tabindex="0" aria-label="${name}: very special thanks">
      ${frame(cx - 31, 126, 62, 72, `<svg x="${cx - 31}" y="126" width="62" height="72" viewBox="0 2 100 116"><rect x="0" y="2" width="100" height="116" fill="${PEOPLE[name].mat}"/>${PEOPLE[name].draw()}</svg>`)}
      <rect x="${cx - 27}" y="216" width="54" height="17" rx="4.5" fill="${INK}"/><rect x="${cx - 27}" y="214" width="54" height="17" rx="4.5" fill="${BRASS}" ${S(1.8)}/>${txt(cx, 226.6, name, 11.5)}
      <rect x="${cx - 46}" y="102" width="92" height="134" fill="transparent"/></g>`;
    const label = { conservatory: "Go into the Conservatory", aquarium: "Go into the Aquarium", cafe: "Go into the Café", lounge: "Go into the Jazz Lounge", bugzoo: "Go into the Bug Zoo", dinohall: "Go into the Dinosaur Hall" };
    const fsOf = (n, w) => +Math.min(10, (w - 4) / (n.length * .62)).toFixed(1);   // the name plate's letters fit its arch
    const arches = L.arches.map(([k, n, x0, x1]) => GL.archAt(x0, x1, ATOP, FLOOR, k === "dinohall" ? "dino" : k, n, fsOf(n, x1 - x0))).join("")
      + (L.door ? GL.jazzDoor(L.door[0], L.door[1], ATOP + 58, FLOOR) : "");
    const doors = L.arches.map(([k, , x0, x1]) => `<path class="mu-tap mu-door" data-room="${k}" role="button" tabindex="0" aria-label="${label[k]}" d="${arch(x0 - 5, x1 + 5, ATOP - 5, FLOOR)}" fill="transparent"/>`).join("")
      + (L.door ? `<path class="mu-tap mu-door" data-room="lounge" role="button" tabindex="0" aria-label="${label.lounge}" d="M${L.door[0] - 5},${FLOOR} V${ATOP + 28} H${L.door[1] + 5} V${FLOOR} Z" fill="transparent"/>` : "");
    // the floor: the rug, the statues and the ropes, in one of three arrangements (2026-12-30, Jaime: with five statues the
    // runner led straight into the middle one). a: the runner up to the middle arch, the statues either side of it
    // behind ropes that turn and run along the runner; b: a runner across the hall along the arch doors, the statues on a
    // long raised plinth in front, behind one closed rope; c: a round rug, the statues in an arc in front of it behind
    // an arc of ropes. ?hall=a|b|c picks one (HALL_DEFAULT otherwise: b, the one both reviewers rated best); ?entrance=2 keeps its own old floor.
    const floorArt = L.door ? FLOORS[HALL_STYLES.includes(o.hall) ? o.hall : HALL_DEFAULT](L, end, D, deep, counts, done) : oldFloor(L, end, D, deep, counts, done);
    return `<svg class="mu-hall" viewBox="0 ${TOP} 390 ${end - TOP}" font-family='${FONT}' role="img" aria-label="The museum's entrance hall">
      ${GL.FILTERS}
      ${wall}${person(68, "Baba")}${person(195, "Carley")}${person(322, "Han")}${arches}
      ${GL.marbleFloor(FLOOR, end + 4)}<path d="M0,${FLOOR} H390" ${S(3)}/>${L.arches.map(([, , x0, x1]) => `<rect x="${(x0 - 3).toFixed(1)}" y="${FLOOR - 2}" width="${x1 - x0 + 6}" height="6" rx="1.5" fill="${MARBLE}" ${S(1.8)}/>`).join("")}
      ${floorArt}
      ${doors}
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
      ${veins(-46, -12.5, 92, 25, 7, { clip: `<ellipse cx="0" cy="0" rx="46" ry="12.5"/>`, every: 40, slant: 1.4, w: 1.4 })}<ellipse cx="0" cy="0" rx="46" ry="12.5" fill="none" ${S(2.3)}/>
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
  // The tall café (Pudding & Co. is out; Jaime's pick 12-31, option A): Pudding & Co.'s vitrine fills the whole back
  // wall (js/museum-patisserie.js draws it, in these same units, the counter top at y 1310: the vitrine is nine shelves, three of them Tartlet's tarts), you come in at the counter
  // and the page scrolls UP to its crown. The cupcakes sit in a glass-fronted counter, the MENUS on an easel on the
  // floor. dyC / dyF: how far the counter and the floor moved down from the short café's (counter 404, floor 490).
  // (12-31 polish: the case is 22 taller, so every cupcake, the birthday one's candle too, stands at the one size;
  // Rosie sits a teacup lower, lift 14; her joke bubble sits up by her over the vitrine's foot, jokeX / jokeY)
  const CAFE_T = (() => { const ct = 1310, ft = ct + 214, h = ft + 232, dyC = ct - 404, dyF = ft - 490, lift = 14;
    return { w: 390, h, ct, ft, dyC, dyF, tall: true, bunting: 6, table: [262, 640 + dyF, 1.12], guest: [316, 676 + dyF, 160], server: [324, 432 + dyC - lift, 150],
      caseFor: () => [18, ct + 25, 354, 140, 6, 2], jar: [250, 352 + dyC], land: ct - 8, tip: [326, 318 + dyC - lift], joke: ct - 4, jokeR: 286, cupH: .88, shelf: 1098,
      toys: [["menus", 111, ft + 38, 1], ["bell", 180, 384 + dyC, 1], ["cup", 300, 606 + dyF, 1], ["food", 238, 612 + dyF, 1], ["jar", 274, 352 + dyC, 1]] }; })();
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
    // o.arch (Pudding & Co. is out): in place of the window and the chalk board, an archway through to the patisserie.
    // Through it: the lit Pudding & Co. vitrine, its middle door and a little of the doors either side, two shelves
    // of cakes (the page fills #muArchCakes from Pudding & Co.'s own drawings). A tap on it walks on to the cabinet.
    const AX0 = 287, AX1 = 373, AT = 150, AM = (AX0 + AX1) / 2, IVO = "#f2e7d1", WAL = "#7e5236", WALR = "#9c6c48", BR = "#c49a48", BRL = "#e2c27a";
    const archway = !o.arch ? "" : `<g data-play="arch" class="mu-play mu-arch"><path d="${arch(AX0 - 12, AX1 + 12, AT - 12, 404)}" fill="transparent"/>
      <path d="${arch(AX0 - 11, AX1 + 11, AT - 11, 404)}" fill="${WOOD2}" ${S(2.4)}/><path d="${arch(AX0 - 5.5, AX1 + 5.5, AT - 5.5, 404)}" fill="none" stroke="${GOLD}" stroke-width="2.2"/>
      <clipPath id="muClipArch"><path d="${arch(AX0, AX1, AT, 404)}"/></clipPath>
      <g clip-path="url(#muClipArch)"><rect x="${AX0}" y="${AT}" width="${AX1 - AX0}" height="${404 - AT}" fill="${IVO}"/>
        <path d="M${AM - 13},${AT + 26} L${AM + 13},${AT + 26} L${AM + 44},${AT + 120} L${AM - 44},${AT + 120} Z" fill="#fff6dc" opacity=".7"/>
        <path d="M${AM},${AT} V${AT + 14}" stroke="${INK}" stroke-width="3.4"/><path d="M${AM},${AT} V${AT + 14}" stroke="${BR}" stroke-width="1.6"/>
        <path d="M${AM - 13},${AT + 26} Q${AM - 13},${AT + 12} ${AM},${AT + 12} Q${AM + 13},${AT + 12} ${AM + 13},${AT + 26} Z" fill="${BR}" ${S(1.8)}/><circle cx="${AM}" cy="${AT + 28}" r="3.4" fill="#fff0c0" ${S(1.3)}/>
        <path d="M${AX0 - 4},${AT + 46} Q${AM},${AT + 30} ${AX1 + 4},${AT + 46} V${AT + 56} H${AX0 - 4} Z" fill="${WAL}" ${S(2)}/>
        <rect x="${AX0 - 4}" y="${AT + 56}" width="${AX1 - AX0 + 8}" height="20" fill="${WAL}" ${S(2)}/>
        <text x="${AM}" y="${AT + 70.5}" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-style="italic" font-weight="700" font-size="10.5" fill="${BRL}">Pudding &amp; Co.</text>
        <rect x="${AX0 - 4}" y="${AT + 76}" width="${AX1 - AX0 + 8}" height="6" fill="${WALR}" ${S(1.6)}/>
        <rect x="${AX0 - 4}" y="${AT + 82}" width="${AX1 - AX0 + 8}" height="${404 - AT - 82}" fill="${WAL}"/>
        <rect x="${AX0 - 4}" y="${AT + 88}" width="${AX1 - AX0 + 8}" height="${404 - AT - 88}" fill="#f6eedd" ${S(1.8)}/>
        ${[AT + 138, AT + 196].map((y, k) => `<rect x="${AX0 - 4}" y="${y}" width="${AX1 - AX0 + 8}" height="8" fill="${MARBLE}" ${S(1.6)}/>${veins(AX0 - 4, y, AX1 - AX0 + 8, 8, 11 + k, { every: 44, w: 1.2 })}<path d="M${AX0 - 4},${y + 8} H${AX1 + 4}" stroke="${BR}" stroke-width="2"/>`).join("")}
        <g id="muArchCakes"></g>
        ${[AM - 26, AM + 26].map((x) => `<rect x="${x - 4}" y="${AT + 88}" width="8" height="${404 - AT - 88}" fill="${WAL}" ${S(1.6)}/><path d="M${x},${AT + 90} V404" stroke="${BR}" stroke-width="1.4"/>`).join("")}
        <path d="M${AM - 18},${AT + 108} L${AM - 8},${AT + 96} M${AM - 17},${AT + 118} L${AM - 12},${AT + 112}" stroke="#fbf6ec" stroke-width="2.6" stroke-linecap="round" opacity=".7"/>
        ${[[AM - 26, -1], [AM + 26, 1]].map(([x, sd]) => `<g transform="translate(${x + sd * 8} ${AT + 196})"><path d="M0,-11 C3,-8 3,-4 2,0 C3,4 3,8 0,11 C-3,8 -3,4 -2,0 C-3,-4 -3,-8 0,-11 Z" fill="${BRL}" ${S(1.2)}/></g>`).join("")}
      </g>
      <path d="${arch(AX0, AX1, AT, 404)}" fill="none" ${S(2.4)}/>
      <path d="M${AM - 8},${AT - 13} H${AM + 8} L${AM + 6},${AT + 5} H${AM - 6} Z" fill="${WOOD2}" ${S(2.2)}/><path d="M${AM - 3},${AT - 7} H${AM + 3}" stroke="${GOLD}" stroke-width="2" stroke-linecap="round"/>
      ${[AX0 - 11, AX1 + 1].map((x) => `<rect x="${x - 2}" y="${AT + 38}" width="14" height="8" rx="2" fill="${GOLD}" ${S(1.8)}/>`).join("")}</g>`;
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
    // the bell and the cookie jar (both tappable), shared by the short café's counter and the tall one's
    const bell = (x) => `<g transform="translate(${x} ${CY})" data-play="bell" class="mu-play"><circle cx="0" cy="-8" r="20" fill="transparent"/><path class="mu-bell" d="M-9,0 C-9,-10 9,-10 9,0 Z" fill="${GOLD}" ${S(2.2)}/><circle cx="0" cy="-9.5" r="2.2" fill="${GOLD}" ${S(1.6)}/><path d="M-11,0 H11" ${S(2.4)}/></g>`;
    const jar = (x) => `<g transform="translate(${x} ${CY})" data-play="jar" class="mu-play"><rect x="-23" y="-46" width="46" height="46" rx="10" fill="#f4fbfb" ${S(2.4)}/>
        <g id="muJar">${cookie(-10, -9, 7)}${cookie(8, -10, 7)}${cookie(-2, -21, 7)}${cookie(-11, -32, 6.500)}${cookie(9, -33, 6.500)}</g>
        <rect x="-23" y="-46" width="46" height="46" rx="10" fill="none" ${S(2.4)}/><path d="M-17,-36 V-14" stroke="${CREAM}" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>
        <g id="muJarLid"><rect x="-19" y="-52" width="38" height="8" rx="3.500" fill="${GOLD}" ${S(2.2)}/><circle cx="0" cy="-54.500" r="3" fill="${GOLD}" ${S(2)}/></g></g>`;
    const plaque = `<rect x="147" y="${CY + 50}" width="96" height="22" rx="5" fill="${BRASS}" ${S(2)}/><rect x="150" y="${CY + 53}" width="90" height="16" rx="3" fill="none" stroke="${BRASS2}" stroke-width="1.2"/>${txt(195, CY + 65.400, "THE CAFÉ", 10.500, { ls: "1.6" })}`;
    const counter = `<g>
      <rect x="-4" y="${CY + 12}" width="398" height="86" fill="${WOOD}"/><path d="M-4,${CY + 24} H394" stroke="${BRASS}" stroke-width="2.6"/>
      ${[20, 112, 204, 296].map((x) => `<rect x="${x}" y="${CY + 34}" width="76" height="50" rx="6" fill="${WOOD2}" ${S(2.2)}/><rect x="${x + 8}" y="${CY + 42}" width="60" height="34" rx="3" fill="none" stroke="#8a5c40" stroke-width="2"/>`).join("")}
      <rect x="-6" y="${CY}" width="402" height="14" rx="4" fill="${MARBLE}" ${S(2.6)}/>${veins(-6, CY, 402, 14, 3, { clip: `<rect x="-6" y="${CY}" width="402" height="14" rx="4"/>`, every: 80 })}<rect x="-6" y="${CY}" width="402" height="14" rx="4" fill="none" ${S(2.6)}/>
      ${dome}
      <g transform="translate(132 ${CY})"><rect x="-22" y="-22" width="44" height="22" rx="4" fill="#f39a8b" ${S(2.4)}/><path d="M-18,-22 L-12,-40 H12 L18,-22 Z" fill="#f6b3a6" ${S(2.4)}/><rect x="-9" y="-36" width="18" height="9" rx="2" fill="#fff1dc" ${S(1.8)}/>
        <g fill="${CREAM}" stroke="${INK}" stroke-width="1.4"><circle cx="-12" cy="-15" r="2.6"/><circle cx="-4" cy="-15" r="2.6"/><circle cx="4" cy="-15" r="2.6"/><circle cx="12" cy="-15" r="2.6"/><circle cx="-12" cy="-7.5" r="2.6"/><circle cx="-4" cy="-7.5" r="2.6"/><circle cx="4" cy="-7.5" r="2.6"/></g><rect x="8.5" y="-10" width="8" height="5" rx="1.5" fill="${GOLD}" ${S(1.4)}/><path d="M22,-12 h5 v-8" fill="none" ${S(2.2)}/><circle cx="27" cy="-22" r="2.8" fill="${GOLD}" ${S(1.6)}/></g>
      ${bell(182)}
      <g transform="translate(276 ${CY})">${cup(0, 0, CREAM)}${cup(0, -9, CREAM)}</g>
      <g transform="translate(366 ${CY}) scale(.8)"><path d="M-2,-3 V-12 M2,-3 V-12" stroke="${INK}" stroke-width="2"/><ellipse cx="0" cy="-2" rx="16" ry="4" fill="${CREAM}" ${S(2.2)}/><ellipse cx="0" cy="-13" rx="24" ry="5" fill="${CREAM}" ${S(2.2)}/>
        <path d="M-15,-15 C-15,-24 -4,-24 -4,-15 Z" fill="#8a5c40" ${S(2)}/><path d="M-3,-15 C-3,-25 9,-25 9,-15 Z" fill="${CH}" ${S(2)}/><path d="M10,-15 C10,-23 19,-23 19,-15 Z" fill="#ffe08a" ${S(2)}/><circle cx="3" cy="-23.5" r="2" fill="#e8604e" ${S(1.2)}/></g>
      ${jar(228)}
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
    if (o.tall != null) return cafeTall(o, { flags: got >= CAFE.bunting ? flags : "", menu, plaque, trolley, chair, bell, jar, full });
    return `<svg class="mu-bg" viewBox="0 0 390 700" font-family='${FONT}' aria-hidden="true">
      <rect width="390" height="700" fill="#f2d9b6"/>
      <path d="M0,344 H390" stroke="#ecd0a8" stroke-width="3"/>
      <rect x="0" y="0" width="390" height="16" fill="${WOOD}"/><path d="M0,16 H390" ${S(2.5)}/><path d="M0,10 H390" stroke="${BRASS}" stroke-width="2.4"/>
      ${got >= CAFE.bunting ? flags : ""}
      ${menu}${lamp}${shelf}${o.arch ? archway : win + special}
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

  // The café's glint (Jaime's pick 12-31): now and then a soft cream sheen slides across a pane of glass, the vitrine's
  // doors (in the room's own drawing, so the friend behind the counter stays in front of it) or the cupcake counter's
  // front (cafeSheen(), an overlay laid over the cupcakes). Each is clipped to its panes; museum.js adds .go to sweep it.
  // panes: [[x0, y0, x1, y1], ...] in the café's units; data-y0 / data-y1 say where it is, for the on-screen check.
  function sheen(key, panes) {
    const x0 = Math.min(...panes.map((p) => +p[0])), x1 = Math.max(...panes.map((p) => +p[2])), y0 = Math.min(...panes.map((p) => +p[1])), y1 = Math.max(...panes.map((p) => +p[3]));
    const lean = Math.round((y1 - y0) * .42), w = key === "v" ? 38 : 26, gap = 9, thin = key === "v" ? 12 : 8, sx = x0 - lean - w - gap - thin - 4;
    const band = (a, b) => `M${a},${y1} L${b},${y1} L${b + lean},${y0} L${a + lean},${y0} Z`;
    return `<g class="mu-glint" data-glint="${key}" data-y0="${y0}" data-y1="${y1}" aria-hidden="true"><clipPath id="muGlint${key}">${panes.map((p) => `<rect x="${p[0]}" y="${p[1]}" width="${(p[2] - p[0]).toFixed(1)}" height="${p[3] - p[1]}"/>`).join("")}</clipPath>
      <g clip-path="url(#muGlint${key})"><path class="mu-glint-band" style="--d:${Math.round(x1 - sx + 4)}px" d="${band(sx, sx + thin)} ${band(sx + thin + gap, sx + thin + gap + w)}" fill="#fffaf3"/></g></g>`;
  }
  // the cupcake counter's glint: a see-through overlay over the whole tall café, laid after the cupcakes
  const cafeSheen = () => { const T = CAFE_T; return `<svg class="mu-glint-top" viewBox="0 0 390 ${T.h}" aria-hidden="true">${sheen("c", [[16, T.ct + 24, 374, T.ct + 170]])}</svg>`; };
  // the tall café: o.tall is the vitrine's drawing (the patisserie fills #muPatWall again once the cakes have loaded)
  function cafeTall(o, k) {
    const T = CAFE_T, { ct: CT, ft: FT, h: H, dyC, dyF } = T, [tx, ty, tk] = T.table;
    const PL = "#f4e4c8", PL2 = "#ead3ad", WAL = "#7e5236", WALR = "#9c6c48", WALS = "#62402a";
    // the wall: cream plaster with a fine flat lozenge pattern, a coved cornice under the ceiling, panelled pilasters either side
    const wall = `<defs><pattern id="muCafeWallPat" width="26" height="26" patternUnits="userSpaceOnUse"><rect width="26" height="26" fill="${PL}"/>
        <path d="M13,7.5 L15.2,13 L13,18.5 L10.8,13 Z" fill="${PL2}"/><circle cx="0" cy="0" r="1.6" fill="${PL2}"/><circle cx="26" cy="0" r="1.6" fill="${PL2}"/><circle cx="0" cy="26" r="1.6" fill="${PL2}"/><circle cx="26" cy="26" r="1.6" fill="${PL2}"/></pattern></defs>
      <rect width="390" height="${H}" fill="url(#muCafeWallPat)"/>
      ${[[3, 19], [371, 387]].map(([a, b]) => `<rect x="${a}" y="40" width="${b - a}" height="${CT - 40}" rx="2" fill="${PL}" stroke="#dcc29a" stroke-width="1.6"/><rect x="${a + 3}" y="46" width="${b - a - 6}" height="${CT - 52}" rx="1.5" fill="none" stroke="#e6cfa8" stroke-width="1.2"/>`).join("")}
      <rect x="0" y="16" width="390" height="10" fill="#ecd3ab"/><path d="M0,26 H390" stroke="#d6b88c" stroke-width="1.6"/><path d="M0,21 H390" stroke="#f6e9d2" stroke-width="1.4"/>
      <rect x="0" y="0" width="390" height="16" fill="${WOOD}"/><path d="M0,16 H390" ${S(2.5)}/><path d="M0,10 H390" stroke="${BRASS}" stroke-width="2.4"/>`;
    // the floor: a herringbone parquet in honey and cream, a walnut border band along the counter
    let floor = `<clipPath id="muCafeFloor"><rect x="0" y="${FT}" width="390" height="${H - FT}"/></clipPath><rect x="0" y="${FT}" width="390" height="${H - FT}" fill="#e8d0a8"/><g clip-path="url(#muCafeFloor)" stroke="#d3b17f" stroke-width=".9">`;
    for (let r = 0; r * 13 < H - FT + 26; r++) for (let c = -1; c < 15; c++) { const x = c * 30 + (r % 2) * 15, y = FT + 10 + r * 13; floor += `<path d="M${x},${y} l15,6.5 l-4.5,6.5 l-15,-6.5 Z" fill="${(r + c) % 2 ? "#e4c79b" : "#eedcbb"}"/>`; }
    floor += `</g><rect x="0" y="${FT}" width="390" height="10" fill="${WALR}"/><path d="M0,${FT + 10} H390" ${S(2)}/><path d="M0,${FT + 5} H390" stroke="${BRASS2}" stroke-width="1.4"/><path d="M0,${FT} H390" ${S(2.8)}/>`;
    // the rug under the table: a coral border with a cream scallop and gold ring, a blush field and a rosette medallion, fringed ends
    const rx = tx + 14, ry = ty + 50, rug = `<g>${[-1, 1].map((sd) => `<path d="${[-6, -3, 0, 3, 6].map((d) => `M${rx + sd * 96},${ry + d} h${sd * 7}`).join(" ")}" stroke="#e8c069" stroke-width="2" stroke-linecap="round"/>`).join("")}
      <ellipse cx="${rx}" cy="${ry}" rx="96" ry="19" fill="#e8826f" ${S(2.2)}/>
      <ellipse cx="${rx}" cy="${ry}" rx="88" ry="15.5" fill="none" stroke="#fbe7d6" stroke-width="3.2" stroke-dasharray="2.6 4.4" stroke-linecap="round"/>
      <ellipse cx="${rx}" cy="${ry}" rx="80" ry="12.5" fill="#f6c9b8" stroke="${GOLD}" stroke-width="2"/>
      <ellipse cx="${rx}" cy="${ry}" rx="68" ry="9.5" fill="none" stroke="#f39a8b" stroke-width="1.6"/>
      <g transform="translate(${rx} ${ry}) scale(1 .3)">${[0, 45, 90, 135].map((r) => `<ellipse rx="22" ry="7" transform="rotate(${r})" fill="#f39a8b"/>`).join("")}<circle r="9" fill="${GOLD}"/><circle r="4" fill="#e8826f"/></g></g>`;
    // the MENUS on a carved walnut easel: tapered legs with brass shoes, a scrolled crest with a brass finial, a brass-railed ledge
    const leg = (x0, x1) => `<path d="M${x0 - 3},34 L${x0 + 3},34 L${x1 + 4},146 L${x1 - 4},146 Z" fill="${WAL}" ${S(2.2)}/><path d="M${x0},40 L${x1},140" stroke="${WALS}" stroke-width="1.2"/><rect x="${x1 - 5.5}" y="142" width="11" height="8" rx="2" fill="${GOLD}" ${S(1.8)}/>`;
    const easel = `<g transform="translate(8 ${FT + 32})">
      <path d="M56,-14 L56,146" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M56,-14 L56,146" stroke="${WALS}" stroke-width="3.6" stroke-linecap="round"/>
      ${leg(22, 8)}${leg(90, 104)}
      <rect x="10" y="108" width="92" height="7" rx="3" fill="${WALR}" ${S(2)}/>${[16, 96].map((x) => `<circle cx="${x}" cy="111.5" r="3.6" fill="${GOLD}" ${S(1.5)}/>`).join("")}
      <g transform="translate(0 -34)"><path d="M34,30 C34,14 46,8 56,8 C66,8 78,14 78,30 Z" fill="${WAL}" ${S(2.2)}/><path d="M44,28 C42,18 50,14 56,14 C62,14 70,18 68,28" fill="none" stroke="${GOLD}" stroke-width="1.8"/>
      <path d="M34,30 C26,30 24,22 30,20" fill="none" ${S(2.4)}/><path d="M78,30 C86,30 88,22 82,20" fill="none" ${S(2.4)}/>
      <path d="M56,8 V2" ${S(2)}/><circle cx="56" cy="-2" r="4.6" fill="${GOLD}" ${S(1.8)}/></g>
      <g transform="translate(-4 -6) scale(.86) translate(-22 -52)">${k.menu}</g>
      <rect x="-2" y="64" width="116" height="9" rx="3" fill="${WALR}" ${S(2.2)}/><path d="M2,68.5 H110" stroke="${GOLD}" stroke-width="1.8"/></g>`;
    // the glass-fronted counter, the cupcakes inside on two glass shelves
    const glint = (x, y) => `<path d="M${x},${y + 18} L${x + 14},${y + 4} M${x + 1},${y + 28} L${x + 8},${y + 21}" stroke="#fbf6ec" stroke-width="3" stroke-linecap="round" opacity=".8"/>`;
    const counter = `<rect x="-4" y="${CT + 12}" width="398" height="${FT - CT - 12}" fill="${WOOD}"/>
      <rect x="10" y="${CT + 18}" width="370" height="158" rx="6" fill="${WOOD2}" ${S(2.4)}/>
      <rect x="16" y="${CT + 24}" width="358" height="146" rx="3" fill="#fdfaf2" ${S(2.2)}/>
      <path d="M17,${CT + 97} h356" stroke="${BRASS2}" stroke-width="5"/><path d="M17,${CT + 94.5} h356" stroke="${INK}" stroke-width="1.4"/>
      ${glint(26, CT + 30)}${glint(330, CT + 106)}
      ${[16, 374].map((x) => `<circle cx="${x}" cy="${CT + 24}" r="3.2" fill="${GOLD}" ${S(1.4)}/><circle cx="${x}" cy="${CT + 170}" r="3.2" fill="${GOLD}" ${S(1.4)}/>`).join("")}
      <path d="M-4,${CT + 182} H394" stroke="${BRASS}" stroke-width="2.6"/>
      <rect x="-6" y="${CT}" width="402" height="14" rx="4" fill="${MARBLE}" ${S(2.6)}/>${veins(-6, CT, 402, 14, 3, { clip: `<rect x="-6" y="${CT}" width="402" height="14" rx="4"/>`, every: 80 })}<rect x="-6" y="${CT}" width="402" height="14" rx="4" fill="none" ${S(2.6)}/>`;
    // the counter top's things (12-31 polish: quiet cream, walnut and gold, so the cakes and cupcakes stay the stars).
    // Left to right: a footed cake stand under a glass cloche (a three-tier stand once every cupcake is found), a brass
    // register, the bell, the cookie jar, a rose-sprig teacup on two saucers and a little plate of petits fours.
    const CHI = "#f5ecd6", CHS = "#e2d3b4", CHL = "#fffaf0", TRIM = "#c9a050", BRL = "#e2c27a", BRD = "#a47c34", WOODS = "#62402a";
    const In = (c, w) => `fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
    // a footed china cake stand: foot, gold stem, a plate with a gold band under its rim (its top at y -h)
    const footed = (rx, h) => `<ellipse cx="0" cy="-2.6" rx="${rx * .42}" ry="2.6" fill="${CHS}" ${S(1.8)}/><path d="M-3,-3 L-2,${-h + 3} H2 L3,-3 Z" fill="${GOLD}" ${S(1.6)}/>
      <ellipse cx="0" cy="${-h + 2.2}" rx="${rx}" ry="3.4" fill="${CHS}" ${S(1.8)}/><ellipse cx="0" cy="${-h}" rx="${rx}" ry="3.4" fill="${CHI}" ${S(1.8)}/><path d="M${-rx + 2.4},${-h + 1.6} C${-rx * .5},${-h + 4} ${rx * .5},${-h + 4} ${rx - 2.4},${-h + 1.6}" ${In(TRIM, 1.1)}/>`;
    // a petit four: a little iced cube with a drip edge and a gold or berry dot (quiet colours)
    const pf = (x, y, c, cs, top) => `<g transform="translate(${x} ${y})"><path d="M-5,0 V-7 H5 V0 Z" fill="${c}" ${S(1.4)}/><path d="M-5,-7 H5 V-4.6 C3.6,-3.6 2.6,-5.4 1.4,-4.4 C.2,-3.4 -1,-5.2 -2.4,-4.2 C-3.4,-3.6 -4.4,-4.4 -5,-4.6 Z" fill="${cs}"/><path d="M-5,-7 H5" ${S(1.4)}/><circle cx="0" cy="-8.6" r="1.4" fill="${top}" ${S(.9)}/></g>`;
    const cloche = k.full
      ? `<g transform="translate(54 404)">${footed(16, 8)}<path d="M-2,-8 V-48 H2 V-8 Z" fill="${GOLD}" ${S(1.6)}/>
          ${[[-22, 24], [-36, 18], [-50, 12]].map(([y, r]) => `<ellipse cx="0" cy="${y + 1.8}" rx="${r}" ry="${(r * .16).toFixed(1)}" fill="${CHS}" ${S(1.7)}/><ellipse cx="0" cy="${y}" rx="${r}" ry="${(r * .16).toFixed(1)}" fill="${CHI}" ${S(1.7)}/><path d="M${-r + 2},${y + 1} C${-r * .5},${y + 2.4} ${r * .5},${y + 2.4} ${r - 2},${y + 1}" ${In(TRIM, 1)}/>`).join("")}
          ${pf(-15, -24, "#f3e3c4", "#fbf2de", "#c0564a")}${pf(0, -24, "#9a6440", "#b98256", GOLD)}${pf(15, -24, "#e0b47a", "#f0d3a2", "#c0564a")}${pf(-8, -38, "#b98256", "#d8b08a", GOLD)}${pf(8, -38, "#f3e3c4", "#fbf2de", GOLD)}${pf(0, -52, "#d6a35e", "#ecc98e", "#c0564a")}
          <circle cx="0" cy="-58" r="2.6" fill="${GOLD}" ${S(1.4)}/></g>`
      : `<g transform="translate(54 404)">${footed(30, 9)}
          <g transform="translate(0 -2) scale(.86)"><g id="muDomeCake"><path d="M-19,-8 V-22 C-19,-28 19,-28 19,-22 V-8 Z" fill="#f9e3c4" ${S(2.2)}/><path d="M-19,-21 C-19,-28 19,-28 19,-21 C13,-16 9,-21 3,-17 C-3,-21 -9,-16 -19,-21 Z" fill="#fbf2de" ${S(1.8)}/><circle cx="0" cy="-29" r="3" fill="#c0564a" ${S(1.4)}/></g></g>
          <path d="M-27,-10 C-28,-64 28,-64 27,-10" fill="#e3efea" fill-opacity=".35" ${S(2.2)}/><path d="M-27,-10 C-14,-7 14,-7 27,-10" ${In(INK, 1.6)}/>
          <path d="M-20,-24 C-20,-36 -14,-45 -6,-49" ${In(CHL, 2.6)}/><circle cx="-21" cy="-17" r="1.6" fill="${CHL}"/><path d="M14,-46 C17,-44 19,-41 20,-38" ${In(CHL, 1.4)}/>
          <path d="M-4,-52 C-4,-57 4,-57 4,-52 Z" fill="${GOLD}" ${S(1.4)}/><circle cx="0" cy="-58.4" r="3" fill="${GOLD}" ${S(1.6)}/><circle cx="-.9" cy="-59.4" r=".9" fill="${BRL}"/></g>`;
    // the brass register: a walnut cash drawer with a brass pull, a sloped brass keyboard of cream keys, a framed
    // read-out with a little "sale" flag, a crank at the side and a scroll engraved on the front
    const keys = [[-29.5, [-9, -3, 3, 9]], [-23.5, [-11, -4, 3, 10]], [-17.5, [-13, -5, 3, 11]]].map(([y, xs], r) => xs.map((x, i) => `<circle cx="${x}" cy="${y}" r="${2.2 + r * .2}" fill="${r === 2 && i === 3 ? WOOD2 : "#f6ecd6"}" stroke="${INK}" stroke-width="1.1"/>`).join("")).join("");
    const register = `<g transform="translate(122 404)">
      <path d="M24,-21 H29.5 V-31" fill="none" ${S(2)}/><circle cx="29.5" cy="-32.5" r="2.6" fill="${WOOD2}" ${S(1.4)}/>
      <rect x="-26" y="-12" width="52" height="12" rx="2.5" fill="${WOOD2}" ${S(2)}/><path d="M-22,-6 H22" stroke="${WOODS}" stroke-width="1.1"/><rect x="-5" y="-8" width="10" height="3.6" rx="1.6" fill="${GOLD}" ${S(1.1)}/>
      <path d="M-24,-12 L-18,-35 H18 L24,-12 Z" fill="${GOLD}" ${S(2.2)}/><path d="M-20.4,-14.4 L-15.6,-32.6 H15.6 L20.4,-14.4" ${In(BRD, 1.1)}/>${keys}
      <rect x="-12" y="-46" width="24" height="12" rx="2.5" fill="${GOLD}" ${S(1.9)}/><rect x="-8.6" y="-43.2" width="17.2" height="6.4" rx="1.2" fill="#f4ead2" stroke="${INK}" stroke-width="1"/>
      <path d="M-5.6,-40 h2.4 M-1.2,-40 h2.4 M3.2,-40 h2.4" stroke="${WOODS}" stroke-width="1.3" stroke-linecap="round"/>
      <path d="M-9,-46 C-9,-50 -4,-51 0,-51 C4,-51 9,-50 9,-46" fill="${GOLD}" ${S(1.6)}/><circle cx="0" cy="-48.4" r="1.2" fill="${BRL}"/></g>`;
    // a china teacup (house/js/props.js "teacup", the rose sprig with a gold rim, adapted) on two stacked saucers
    const rose = (x, y, r) => { let d = ""; for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 - Math.PI / 2, a2 = (i + 1) / 6 * Math.PI * 2 - Math.PI / 2, am = (a + a2) / 2, f = (n) => n.toFixed(2);
        d += (i ? "" : `M${f(x + Math.cos(a) * r * .86)},${f(y + Math.sin(a) * r * .86)}`) + ` Q${f(x + Math.cos(am) * r * 1.22)},${f(y + Math.sin(am) * r * 1.22)} ${f(x + Math.cos(a2) * r * .86)},${f(y + Math.sin(a2) * r * .86)}`; }
      return `<path d="M${x - r * 1.5},${y + r * .7} q${r * .6},-${r * .9} ${r * 1.2},-${r * .3}" ${In("#6e9a52", 1.2)}/><path d="${d}Z" fill="#c98478" stroke="${INK}" stroke-width=".7"/>`; };
    const saucer = (y) => `<ellipse cx="0" cy="${y + .8}" rx="19" ry="3.6" fill="${CHS}" stroke="${INK}" stroke-width="1.4"/><ellipse cx="0" cy="${y}" rx="19" ry="3.9" fill="${CHI}" stroke="${INK}" stroke-width="1.4"/><path d="M-16.6,${y - .6} C-10,${y + 2.4} 10,${y + 2.4} 16.6,${y - .6}" ${In(TRIM, 1)}/>`;
    const cupBody = "M-15,-27 C-15,-17 -10,-9.6 -5,-8.6 H1 C6,-9.6 11,-17 11,-27 Z", cupHandle = "M10.4,-23.6 C19.4,-25.4 19.6,-12.6 7.6,-13.6";
    const teacup = `<g transform="translate(291 404) scale(.8)">${saucer(-3.2)}<g transform="translate(0 -3.4)">${saucer(-3.2)}
      <ellipse cx="-1" cy="-4.8" rx="9.5" ry="2" fill="${CHS}"/><path d="M-6.4,-9 L-7.2,-5.4 H3.2 L2.4,-9 Z" fill="${CHS}" stroke="${INK}" stroke-width="1.2"/>
      <path d="${cupHandle}" fill="none" stroke="${INK}" stroke-width="4.8" stroke-linecap="round"/><path d="${cupHandle}" fill="none" stroke="${CHI}" stroke-width="2" stroke-linecap="round"/>
      <path d="${cupBody}" fill="${CHI}"/><path d="M11,-27 C11,-17 6,-9.6 1,-8.6 H-.6 C3.6,-10.4 7.4,-17 7.6,-25.6 Z" fill="${CHS}"/>${rose(-2.6, -17.4, 3.4)}${rose(6.2, -19.4, 1.9)}
      <path d="M-14.6,-24.6 C-8,-22.2 4,-22.2 10.6,-24.6" ${In(TRIM, 1.3)}/><path d="M-12.6,-22.4 C-12.2,-18 -10.4,-14.2 -7.8,-11.8" ${In(CHL, 1.5)}/><path d="${cupBody}" fill="none" ${S(1.8)}/>
      <ellipse cx="-2" cy="-27" rx="13" ry="3.2" fill="${CHL}" stroke="${INK}" stroke-width="1.4"/><ellipse cx="-2" cy="-26.5" rx="10.8" ry="2.3" fill="#a8642e"/><path d="M-8.6,-27.2 C-6,-28 -3,-28.1 -.6,-27.8" ${In("#c98a52", 1)}/></g></g>`;
    // a little footed plate of petits fours, at the counter's end
    const petits = `<g transform="translate(366 404)">${footed(19, 7)}${pf(-9, -8, "#f3e3c4", "#fbf2de", "#c0564a")}${pf(3, -8, "#9a6440", "#b98256", GOLD)}${pf(-3, -15.5, "#e0b47a", "#f0d3a2", GOLD)}</g>`;
    const tops = cloche + register + k.bell(166) + teacup + petits + k.jar(250);
    const up = (x) => `<g transform="translate(${x} ${H - 700})"><circle r="8.5" cy="2" fill="${INK}"/><circle r="8.5" fill="${BRASS}" ${S(2)}/><path d="M-4.5,2 L0,-2.5 L4.5,2" fill="none" ${S(2.4)}/></g>`;
    return `<svg class="mu-bg" viewBox="0 0 390 ${H}" font-family='${FONT}' aria-hidden="true">
      ${wall}${k.flags}
      <g id="muPatWall">${o.tall}</g>${o.glass ? sheen("v", o.glass) : ""}
      <g class="mu-upcue">${up(11)}${up(379)}</g>
      <g id="muCafeServer"></g>
      ${counter}<g transform="translate(0 ${dyC})">${tops}</g><g transform="translate(0 ${CT + 186 - 454})">${k.plaque}</g>
      ${floor}${rug}${easel}
      ${k.chair(tx + 60, ty + 14)}
      <g transform="translate(30 ${dyF})">${k.trolley}</g>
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

  window.MUSEUM_ART = { veins, HALL_STYLES, hall, portrait, framed, frame, PEOPLE, OUTFITS, DRINKS, TREATS, table, stand, cafeRoom, cafeSheen, CAFE, CAFE_T, tankRoom, tankFront, TANK, zooRoom, ZOO, ICON, HALL: { TOP, END, END_MIN, W: 390, LAYOUTS } };
})();
