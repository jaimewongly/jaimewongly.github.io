// Hamster Tubes: the room round the cage (glow-up 2026-12-31). A cream wall with a soft seed-sprig paper, a shelf over
// the cage (a seed jar, books, a little standing photo of Carley, a pot of pea shoots), a framed sunflower on a nail,
// and the cage standing on a honey-wood dresser with a spare wheel and a seed sack on its top.
// Drawn into one SVG behind #app, laid out from where the board and the buttons really are, so it fits every
// screen: the shelf and the props follow the board, and grow a little with it on bigger screens.
// Hamster Tubes was really Carley's game: her photo is her "very special thanks" chibi portrait, COPIED from
// arcade/js/thanks-art.js (keep her look in step if that portrait ever changes).
(() => {
  "use strict";
  const O = "#7a4e32", f = (x) => +(+x).toFixed(2);
  const S = (w) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const NS = "http://www.w3.org/2000/svg";
  // flat contact shadows (no see-through): one on the shelf top, one on the dresser top
  const SH_SHELF = "#d49d63", SH_DRESSER = "#d29c5e";

  // ---------------- Carley's portrait (a copy of arcade/js/thanks-art.js, 100 x 116 units) ----------------
  const CARLEY = (() => {
    const INK = O, CH = "#ffb0c0", SKIN = "#fde0c6", CREAM = "#fffdf8";
    const SS = (w = 2.5) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
    const P = (d, fill, w = 2.5) => `<path d="${d}" fill="${fill}" ${SS(w)}/>`;
    const Ln = (d, col = INK, w = 1.6) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
    const eyes = [40.5, 59.5].map((x, i) => { const d = i ? 1 : -1;
      return `<ellipse cx="${x}" cy="57.5" rx="3.5" ry="5.5" fill="#fffaf2"/><ellipse cx="${x}" cy="57.5" rx="2.4" ry="4.5" fill="${INK}"/><circle cx="${x + .8}" cy="55.2" r=".9" fill="#fff"/>${Ln(`M${x + d * 2.7},53.6 l${d * 3},-2.4`, INK, 1.8)}`; }).join("");
    const cheeks = `<ellipse cx="31" cy="66.5" rx="5" ry="3" fill="${CH}"/><ellipse cx="69" cy="66.5" rx="5" ry="3" fill="${CH}"/>`;
    const mouth = `<path d="M46,67 Q50,71 54,67" fill="none" ${SS(2.2)}/>`;
    const brows = (col) => Ln("M36.5,48.5 Q40.5,46.6 44.5,48.2 M55.5,48.2 Q59.5,46.6 63.5,48.5", col, 1.8);
    const neck = `<path d="M43,76 V94 H57 V76Z" fill="${SKIN}" ${SS(2.6)}/>`;
    const head = `<circle cx="20.5" cy="58" r="5" fill="${SKIN}" ${SS(2.6)}/><circle cx="79.5" cy="58" r="5" fill="${SKIN}" ${SS(2.6)}/><ellipse cx="50" cy="53" rx="30" ry="28" fill="${SKIN}" ${SS(2.8)}/>`;
    const torso = (c) => `<path d="M9,122 C9,101 25,92 43,90 Q50,99 57,90 C75,92 91,101 91,122 Z" fill="${c}" ${SS(2.8)}/>`;
    // her hand-knit sweater: dusty blue, lavender zigzag, pink ribs
    const knit = (c, c2, c3) => { let zig = ""; for (let x = 10; x < 90; x += 8) zig += ` l4,-5 l4,5`; let dots = ""; for (let x = 16; x < 90; x += 8) dots += `<circle cx="${x}" cy="113.5" r="1.2" fill="${c3}"/>`;
      return `${torso(c)}<clipPath id="htKnit"><path d="M9,122 C9,101 25,92 43,90 Q50,99 57,90 C75,92 91,101 91,122 Z"/></clipPath><g clip-path="url(#htKnit)">${Ln("M10,109" + zig, c2, 2.4)}${Ln("M10,104.5" + zig, c3, 1.5)}${dots}</g>${torso("none")}
        <path d="M38,91 C38,85 62,85 62,91 V95 C62,101 38,101 38,95 Z" fill="${c}" ${SS(2.4)}/>${Ln("M42.5,89 V97.5 M47.5,88 V98.5 M52.5,88 V98.5 M57.5,89 V97.5", c3, 1.6)}`; };
    // the little golden hamster she holds
    const hamster = `<circle cx="-13" cy="-25" r="5.6" fill="#f0a95a" ${SS(2.2)}/><circle cx="13" cy="-25" r="5.6" fill="#f0a95a" ${SS(2.2)}/><circle cx="-13" cy="-25" r="2.4" fill="${CH}"/><circle cx="13" cy="-25" r="2.4" fill="${CH}"/>
      <path d="M-21,-10 C-21,-24 -11,-30 0,-30 C11,-30 21,-24 21,-10 C21,-1 12,3 0,3 C-12,3 -21,-1 -21,-10Z" fill="#f0a95a" ${SS(2.4)}/>
      <path d="M-13,-8 C-13,-16 -6,-18 0,-14 C6,-18 13,-16 13,-8 C13,-1 7,2 0,2 C-7,2 -13,-1 -13,-8Z" fill="#fff4e0"/>
      <ellipse cx="-7.5" cy="-17.5" rx="2" ry="2.6" fill="${INK}"/><ellipse cx="7.5" cy="-17.5" rx="2" ry="2.6" fill="${INK}"/><circle cx="-6.8" cy="-18.5" r=".7" fill="${CREAM}"/><circle cx="8.2" cy="-18.5" r=".7" fill="${CREAM}"/>
      <ellipse cx="-12.5" cy="-11.5" rx="3.2" ry="2" fill="${CH}"/><ellipse cx="12.5" cy="-11.5" rx="3.2" ry="2" fill="${CH}"/>
      <path d="M-1.6,-13.5 H1.6 L0,-11.7Z" fill="#e58a8a" ${SS(1.2)}/><path d="M0,-11.7 V-10 M-2.6,-9.3 Q-1.3,-8.2 0,-10 Q1.3,-8.2 2.6,-9.3" fill="none" ${SS(1.4)}/>
      <ellipse cx="-6" cy="1" rx="3.4" ry="2.4" fill="#ffd9b8" ${SS(1.8)}/><ellipse cx="6" cy="1" rx="3.4" ry="2.4" fill="#ffd9b8" ${SS(1.8)}/>`;
    const H = "#f6cf6e", H2 = "#dba63c";
    return `<rect x="0" y="2" width="100" height="116" fill="#dcebf7"/>
      ${P("M15,56 C11,22 32,9 50,9 C68,9 89,22 85,56 C88,70 88,82 84,90 C80,95 72,94 70,89 L30,89 C28,94 20,95 16,90 C12,82 12,70 15,56 Z", H, 2.8)}
      ${neck}${knit("#a9c4e6", "#b7a3dc", "#f2a5bf")}${head}
      ${P("M19.5,59 C16,27 35,13.5 50,13.5 C66,13.5 84,27 80.5,59 C79,48 73,39 63,34 C52,45 35,49 19.5,59 Z", H, 2.6)}
      ${Ln("M62,19 C58,27 52,33 44,38", H2, 1.5)}
      ${brows(H2)}${eyes}${cheeks}${mouth}
      <g transform="translate(79 97) scale(.7)">${hamster}</g>`;
  })();
  // a little standing photo frame (honey wood, a brass corner on the back stand), base centre at (x, y), 34 wide
  function photo(x, y) {
    const w = 34, h = 40, b = 4.2, X = x - w / 2, Y = y - h - 1.2;
    let g = `<g id="ht-photo">`;
    // the stand behind: a strut leaning back to the right, its foot flat on the shelf
    g += `<path d="M${x + 6} ${Y + 12} L${x + 21} ${y} L${x + 25} ${y} L${x + 10} ${Y + 11} Z" fill="#a8743f" ${S(1.3)}/>`;
    g += `<ellipse cx="${x + 4}" cy="${y - .4}" rx="${w / 2 + 7}" ry="1.9" fill="${SH_SHELF}"/>`;
    // the frame, standing on its bottom edge
    g += `<rect x="${X}" y="${Y}" width="${w}" height="${h}" rx="3" fill="#d9a066" ${S(1.6)}/>`;
    g += `<path d="M${X + 2.4} ${Y + 1.9} H${X + w - 2.4}" stroke="#f1c890" stroke-width="1.3" stroke-linecap="round"/><path d="M${X + w - 1.9} ${Y + 3.4} V${Y + h - 2.6}" stroke="#b97f45" stroke-width="1.4" stroke-linecap="round"/>`;
    // the portrait inside, with its own thin edge, and a glint on the glass
    g += `<svg x="${X + b}" y="${Y + b}" width="${w - 2 * b}" height="${h - 2 * b}" viewBox="0 2 100 116" preserveAspectRatio="xMidYMid slice">${CARLEY}</svg>`;
    g += `<rect x="${X + b}" y="${Y + b}" width="${w - 2 * b}" height="${h - 2 * b}" rx=".8" fill="none" ${S(1.1)}/>`;
    g += `<path d="M${X + b + 2} ${Y + b + 8} L${X + b + 8} ${Y + b + 2}" stroke="#fff" stroke-width="1.3" stroke-linecap="round" opacity=".75"/>`;
    // two little brass corners on the bottom edge
    g += `<path d="M${X + .8} ${y - 6} V${y - 2} Q${X + .8} ${y - 1} ${X + 2} ${y - 1} H${X + 6}" fill="none" stroke="#e8c069" stroke-width="1.4" stroke-linecap="round"/><path d="M${X + w - .8} ${y - 6} V${y - 2} Q${X + w - .8} ${y - 1} ${X + w - 2} ${y - 1} H${X + w - 6}" fill="none" stroke="#e8c069" stroke-width="1.4" stroke-linecap="round"/>`;
    return g + `</g>`;
  }

  // ---------------- props ----------------
  const seed = (x, y, r, k = 1) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${r}) scale(${k})"><ellipse rx="3.4" ry="1.8" fill="#7d6a5c" ${S(.9)}/><path d="M-2.2 -.5 H2.4 M-2 .6 H2" stroke="#e8ddcc" stroke-width=".7" stroke-linecap="round"/></g>`;
  // a glass seed jar, base point (x, y): ribbed pink lid, seeds inside, a label, a glass shine and a shade side
  function jar(x, y) {
    let g = `<g transform="translate(${x} ${y})"><ellipse cx="0" cy="-.4" rx="19" ry="1.9" fill="${SH_SHELF}"/>`;
    g += `<path d="M-16 -4 V-36 Q-16 -41 -11 -42 H11 Q16 -41 16 -36 V-4 Q16 0 12 0 H-12 Q-16 0 -16 -4 Z" fill="#e9f3f8" ${S(1.8)}/>`;
    g += `<path d="M-14.6 -24 Q-8 -28 -2 -25 Q5 -29 14.6 -24 V-4 Q14.6 -1.5 12 -1.5 H-12 Q-14.6 -1.5 -14.6 -4 Z" fill="#c9a77e"/>`;
    for (const [a, b, r] of [[-9, -20, 20], [-2, -16, -30], [6, -21, 40], [9, -11, -10], [-8, -8, 60], [1, -6, 10], [-3, -23, -60]]) g += seed(a, b, r, .9);
    g += `<rect x="-10" y="-19" width="20" height="11" rx="2" fill="#fffaf0" ${S(1.2)}/>${seed(-4, -13.5, -20, .8)}<path d="M1 -14.8 H7 M1 -11.8 H5.5" stroke="#b08a6a" stroke-width="1.1" stroke-linecap="round"/>`;
    g += `<path d="M-12.4 -33 V-8" stroke="#fffdf8" stroke-width="2.6" stroke-linecap="round"/><path d="M-12.4 -36.5 V-35" stroke="#fffdf8" stroke-width="2.6" stroke-linecap="round"/><path d="M13 -34 V-6" stroke="#c4d9e4" stroke-width="2.2" stroke-linecap="round"/>`;
    g += `<rect x="-14" y="-49" width="28" height="8" rx="2.4" fill="#ff9fb3" ${S(1.8)}/><path d="M-9 -48 V-42 M-4 -48 V-42 M1 -48 V-42 M6 -48 V-42 M10.5 -48 V-42" stroke="#e8798f" stroke-width="1.1"/><path d="M-12 -47.2 H12" stroke="#ffc4d0" stroke-width="1"/>`;
    return g + `</g>` + seed(x + 24, y - 1.6, 15, .8);
  }
  // books standing on a shelf: banded spines, one leaning
  function books(x, y) {
    const one = (bx, w, h, c, d, band, tilt) => `<g transform="translate(${bx} ${y}) rotate(${tilt || 0})"><rect x="0" y="${-h}" width="${w}" height="${h}" rx="1.4" fill="${c}" ${S(1.6)}/><path d="M${w - 2.4} ${-h + 1.5} V-1.5" stroke="${d}" stroke-width="2.2"/><path d="M1.8 ${-h + 1.5} V-1.5" stroke="#fffaf0" stroke-width="1.2" opacity=".7"/><path d="M0 ${-h + 6} H${w} M0 ${-h + 9} H${w} M0 -6 H${w}" stroke="${band}" stroke-width="1.2"/></g>`;
    return `<ellipse cx="${x + 18}" cy="${y - .4}" rx="21" ry="1.9" fill="${SH_SHELF}"/>` + one(x, 9, 36, "#9fd0e6", "#7bb4cf", "#fffaf0") + one(x + 9, 10, 40, "#ffcf7a", "#e8ad52", "#c98238") + one(x + 19.4, 8, 33, "#c8ecd7", "#9fd4b6", "#7a4e32") + one(x + 30, 8.5, 34, "#ffb8c8", "#ef93a8", "#fffaf0", 14);
  }
  // a framed sunflower on a nail, the frame inside its mat
  function picture(cx, top) {
    let g = `<circle cx="${cx}" cy="${top - 8}" r="1.6" fill="#b08a6a" ${S(1)}/><path d="M${cx} ${top - 8} L${cx - 16} ${top + 3} M${cx} ${top - 8} L${cx + 16} ${top + 3}" stroke="${O}" stroke-width="1.1" fill="none"/>`;
    g += `<rect x="${cx - 23}" y="${top}" width="46" height="38" rx="3" fill="#c99560" ${S(1.8)}/><path d="M${cx - 21} ${top + 2.2} H${cx + 21}" stroke="#e8bd85" stroke-width="1.4" stroke-linecap="round"/><path d="M${cx + 21} ${top + 4} V${top + 35}" stroke="#a8743f" stroke-width="1.6" stroke-linecap="round"/>`;
    g += `<rect x="${cx - 17}" y="${top + 6}" width="34" height="26" rx="1" fill="#fff6e4" ${S(1.2)}/><rect x="${cx - 12}" y="${top + 10}" width="24" height="18" fill="#cfe6f2"/>`;
    g += `<path d="M${cx} ${top + 28} V${top + 19}" stroke="#7cc46a" stroke-width="1.6"/><path d="M${cx} ${top + 24} q5 -4 7 0 q-4 2 -7 0" fill="#9bd583" stroke="${O}" stroke-width=".8"/>`;
    for (let i = 0; i < 10; i++) { const a = i * 36 * Math.PI / 180; g += `<ellipse cx="${f(cx + Math.cos(a) * 4.6)}" cy="${f(top + 17 + Math.sin(a) * 4.6)}" rx="2.4" ry="1.3" transform="rotate(${i * 36} ${f(cx + Math.cos(a) * 4.6)} ${f(top + 17 + Math.sin(a) * 4.6)})" fill="#ffd166" stroke="${O}" stroke-width=".6"/>`; }
    return g + `<circle cx="${cx}" cy="${top + 17}" r="3.1" fill="#9b6a43" stroke="${O}" stroke-width=".8"/><path d="M${cx - 1.4} ${top + 16} h.1 M${cx + 1} ${top + 17.6} h.1" stroke="#c9a07a" stroke-width="1" stroke-linecap="round"/>`;
  }
  // a spare exercise wheel on its A-frame stand. The legs stand on a flat base board, and the board sits right on
  // the dresser top with a flat contact shadow under it (Jaime: it was floating). A seed lies on the dresser beside it.
  function wheel(cx, base, R) {
    const cy = base - R - 9, foot = R * .72, bt = base - 4;   // bt: the top of the base board, where the legs land
    let g = `<ellipse cx="${cx}" cy="${base}" rx="${f(foot + 13)}" ry="2.6" fill="${SH_DRESSER}"/>`;
    g += `<rect id="ht-wheel" x="${f(cx - foot - 9)}" y="${bt}" width="${f(2 * foot + 18)}" height="4.6" rx="1.6" fill="#b59be8" ${S(1.5)}/><path d="M${f(cx - foot - 6.5)} ${bt + 1.4} H${f(cx + foot + 6.5)}" stroke="#ddd0fa" stroke-width="1.1" stroke-linecap="round"/>`;
    g += `<path d="M${f(cx - foot)} ${bt} L${cx} ${f(cy)} L${f(cx + foot)} ${bt}" fill="none" stroke="${O}" stroke-width="6.4" stroke-linecap="butt" stroke-linejoin="round"/><path d="M${f(cx - foot)} ${bt - .8} L${cx} ${f(cy)} L${f(cx + foot)} ${bt - .8}" fill="none" stroke="#c9b3f5" stroke-width="3.6" stroke-linecap="butt" stroke-linejoin="round"/>`;
    g += `<circle cx="${cx}" cy="${f(cy)}" r="${R}" fill="#8fd3b6" ${S(1.8)}/><circle cx="${cx}" cy="${f(cy)}" r="${R - 5}" fill="#e7f6ef" ${S(1.4)}/>`;
    for (let i = 0; i < 20; i++) { const a = i * 18 * Math.PI / 180; g += `<path d="M${f(cx + Math.cos(a) * (R - 5))} ${f(cy + Math.sin(a) * (R - 5))} L${f(cx + Math.cos(a) * (R - 1.4))} ${f(cy + Math.sin(a) * (R - 1.4))}" stroke="#5fb393" stroke-width="1.1"/>`; }
    g += `<path d="M${f(cx - R * .62)} ${f(cy - R * .62)} A${R - 2.6} ${R - 2.6} 0 0 1 ${f(cx + R * .1)} ${f(cy - R + 2.4)}" fill="none" stroke="#c6eedd" stroke-width="1.8" stroke-linecap="round"/>`;
    g += `<path d="M${f(cx + R * .7)} ${f(cy + R * .5)} A${R - 2.6} ${R - 2.6} 0 0 1 ${f(cx - R * .1)} ${f(cy + R - 2.4)}" fill="none" stroke="#5fb393" stroke-width="1.8" stroke-linecap="round"/>`;
    for (const a of [-90, 30, 150]) { const r = a * Math.PI / 180; g += `<path d="M${cx} ${f(cy)} L${f(cx + Math.cos(r) * (R - 5))} ${f(cy + Math.sin(r) * (R - 5))}" stroke="#8fd3b6" stroke-width="2.8" stroke-linecap="round"/><path d="M${cx} ${f(cy)} L${f(cx + Math.cos(r) * (R - 5))} ${f(cy + Math.sin(r) * (R - 5))}" stroke="${O}" stroke-width=".9" stroke-linecap="round" opacity=".55"/>`; }
    g += `<circle cx="${cx}" cy="${f(cy)}" r="4" fill="#ffd166" ${S(1.4)}/><circle cx="${cx - 1.1}" cy="${f(cy - 1.1)}" r="1.1" fill="#fff2c4"/>`;
    return g + seed(cx + foot + 17, base - 1, -20, .85);
  }
  // a paper seed sack with its top rolled down and a scoop in it. A squared, flat bottom with a folded base seam
  // sits right on the dresser top over a flat contact shadow (Jaime: it was floating); a few seeds spilled round it.
  function sack(cx, base) {
    let g = `<ellipse cx="${cx + 1}" cy="${base}" rx="25" ry="2.8" fill="${SH_DRESSER}"/>`;
    g += `<path id="ht-sack" d="M${cx - 18} ${base} L${cx - 20} ${base - 40} L${cx + 20} ${base - 40} L${cx + 18} ${base} Z" fill="#e6c08c" ${S(1.8)}/>`;
    g += `<path d="M${cx + 12} ${base - 38} L${cx + 12.8} ${base - 7}" stroke="#cfa26a" stroke-width="3" stroke-linecap="round"/><path d="M${cx - 14.5} ${base - 34} L${cx - 13.8} ${base - 8}" stroke="#f3d6aa" stroke-width="2" stroke-linecap="round"/>`;
    // the folded paper base: a darker band along the bottom, its corners squared on the dresser
    g += `<path d="M${cx - 18.4} ${base - 5} H${cx + 18.4} L${cx + 18} ${base} H${cx - 18} Z" fill="#d6ab73" ${S(1.4)}/>`;
    g += `<path d="M${cx + 3} ${base - 48} L${cx + 16} ${base - 64}" stroke="${O}" stroke-width="5.6" stroke-linecap="round"/><path d="M${cx + 3} ${base - 48} L${cx + 16} ${base - 64}" stroke="#ff9fb3" stroke-width="3" stroke-linecap="round"/>`;
    g += `<path d="M${cx - 16} ${base - 40} Q${cx - 6} ${base - 52} ${cx + 4} ${base - 46} Q${cx + 12} ${base - 51} ${cx + 16} ${base - 40} Z" fill="#c9a77e" ${S(1.4)}/>`;
    for (const [a, b, r] of [[-9, -43, 20], [-1, -46, -30], [8, -43, 50]]) g += seed(cx + a, base + b, r, .8);
    g += `<path d="M${cx - 6} ${base - 49} q6 -6 12 -2 l-1 6 q-6 -3 -11 2 z" fill="#ff9fb3" ${S(1.3)}/>`;
    g += `<path d="M${cx - 21} ${base - 40} L${cx + 21} ${base - 40} L${cx + 20} ${base - 33} L${cx - 20} ${base - 33} Z" fill="#d6ab73" ${S(1.6)}/><path d="M${cx - 19} ${base - 36.6} H${cx + 19}" stroke="#ecca97" stroke-width="1.2"/>`;
    g += `<rect x="${cx - 11}" y="${base - 27}" width="22" height="16" rx="3" fill="#fffaf0" ${S(1.2)}/>${seed(cx - 4, base - 19, -25, .9)}${seed(cx + 4, base - 18, 30, .9)}`;
    return g + seed(cx - 26, base - 1.2, 30, .85) + seed(cx - 33, base - 1.6, -40, .8) + seed(cx + 26, base - 1, 70, .8);
  }
  // a terracotta pot of pea shoots (a hamster treat), with a rim, a chip and a drip tray
  function plant(x, y) {
    let g = `<g transform="translate(${x} ${y})"><ellipse cy="-.4" rx="18" ry="1.9" fill="${SH_SHELF}"/>`;
    const leaf = (lx, ly, r, c) => `<path d="M0 0 q6 -6 12 0 q-6 5 -12 0z" transform="translate(${lx} ${ly}) rotate(${r})" fill="${c}" ${S(1.1)}/>`;
    g += `<path d="M-2 -26 Q-5 -38 -11 -44 M1 -26 Q2 -40 7 -50 M3 -26 Q10 -34 15 -38" fill="none" stroke="#6ea85a" stroke-width="1.8" stroke-linecap="round"/>`;
    g += leaf(-11, -44, 200, "#9bd583") + leaf(-6, -36, 160, "#7cc46a") + leaf(7, -50, -70, "#9bd583") + leaf(4, -41, -20, "#7cc46a") + leaf(15, -38, -30, "#9bd583") + leaf(9, -32, 10, "#7cc46a");
    g += `<path d="M-15 -4 H15 L13 0 H-13 Z" fill="#c9774f" ${S(1.4)}/>`;
    g += `<path d="M-12 -24 H12 L10 -4 H-10 Z" fill="#dd9670" ${S(1.6)}/><path d="M7.4 -22 L6 -6" stroke="#c9774f" stroke-width="2.4" stroke-linecap="round"/><path d="M-8.6 -21 L-7.4 -7" stroke="#efb894" stroke-width="1.6" stroke-linecap="round"/>`;
    g += `<rect x="-14" y="-29" width="28" height="7" rx="2" fill="#dd9670" ${S(1.6)}/><path d="M-12 -26.8 H11" stroke="#efb894" stroke-width="1.2" stroke-linecap="round"/><path d="M8 -29 l2.4 2.6 l2.2 -2.6" fill="#fbe8cd" ${S(1)}/>`;
    return g + `<path d="M-11 -29 Q-4 -32 0 -29.5 Q6 -32 11 -29" fill="#8a5a3a" stroke="${O}" stroke-width="1.1"/></g>`;
  }
  // scale a drawing k times about its base point
  const at = (x, y, k, inner) => k === 1 ? inner : `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k)}) translate(${f(-x)} ${f(-y)})">${inner}</g>`;

  // ---------------- the room ----------------
  const svg = document.createElementNS(NS, "svg");
  svg.id = "ht-room"; svg.setAttribute("aria-hidden", "true");
  document.body.insertBefore(svg, document.body.firstChild);
  const $ = (q) => document.querySelector(q);

  function draw() {
    const board = $("#board");
    if (!board) return;
    const sx = scrollX, sy = scrollY;
    const box = (el) => { const r = el.getBoundingClientRect(); return { l: r.left + sx, r: r.right + sx, t: r.top + sy, b: r.bottom + sy, w: r.width, h: r.height }; };
    const br = box(board);
    if (!br.w) return;
    const Wd = document.documentElement.clientWidth, H = Math.max(innerHeight, document.documentElement.scrollHeight);
    // the props grow a little with the board on big screens (an iPad's pen is far bigger than a phone's)
    const k = Math.max(1, Math.min(1.75, br.w / 380));
    const over = (b) => b.w && b.r > br.l + 10 && b.l < br.r - 10;   // a thing above or below the board, not beside it
    const above = Math.max(sy, ...[".hf", ".optrow", ".hs-strip"].map((q) => $(q)).filter(Boolean).map(box).filter((b) => over(b) && b.t < br.t).map((b) => b.b));
    const belows = [".controls", ".hint"].map((q) => $(q)).filter(Boolean).map(box).filter((b) => over(b) && b.h && b.t > br.b - 4);
    const below = belows.length ? Math.min(...belows.map((b) => b.t)) : null;

    let g = `<rect width="${Wd}" height="${H}" fill="#fbe8cd"/>`;
    // the wall: a calm cream with a soft seed-sprig paper
    for (let y = 18, r = 0; y < H; y += 64, r++) for (let x = (r % 2) * 40 + 10; x < Wd; x += 80) g += `<g transform="translate(${x} ${y}) rotate(${(x * 7 + y) % 50 - 25})"><ellipse rx="3.2" ry="1.6" fill="#f4dcbd"/><ellipse cx="6" cy="3" rx="2.4" ry="1.2" fill="#f6e3c7"/></g>`;

    // the shelf, with the props standing on it and the sunflower above: L..R wide, its top edge at yS, `space` px of
    // free wall above it. Returns where Carley's photo went (or null).
    let photoBox = null;
    function shelf(L, R, yS, space, k) {
      const top = yS - 5 * k, ft = 9 * k;
      g += `<path d="M${f(L + 4)} ${f(top)} H${f(R - 4)} L${f(R)} ${yS} H${f(L)} Z" fill="#ecc28c" ${S(1.6)}/>`;
      g += `<rect x="${f(L)}" y="${yS}" width="${f(R - L)}" height="${f(ft)}" rx="2.5" fill="#d8a874" ${S(1.8)}/><path d="M${f(L + 4)} ${f(yS + 2.6)} H${f(R - 4)}" stroke="#f1cd98" stroke-width="1.3" stroke-linecap="round"/>`;
      // two brackets under it
      for (const bx of [L + 28 * k, R - 28 * k]) g += `<path d="M${f(bx - 3)} ${f(yS + ft)} V${f(yS + ft + 14 * k)} L${f(bx + 3)} ${f(yS + ft + 4)} V${f(yS + ft)} Z" fill="#c99560" ${S(1.4)}/>`;
      const base = yS - 2.2 * k, span = (R - L) / k;
      g += at(L + 36 * k, base, k * 1.15, jar(L + 36 * k, base));
      g += at(L + 84 * k, base, k * 1.1, books(L + 84 * k, base));
      g += at(R - 42 * k, base, k * 1.12, plant(R - 42 * k, base));
      // Carley's photo stands next to the plant
      if (span > 250) { const px = R - 92 * k; g += at(px, base, k * 1.12, photo(px, base)); photoBox = [px, base, k * 1.12]; }
      if (space > 74 * k) {
        const cx = span > 250 ? (L + 140 * k + R - 116 * k) / 2 : (L + R) / 2;
        const pt = Math.max(yS - space + 18, yS - 104 * k);
        g += at(cx, pt, Math.min(k, 1.4), picture(cx, pt));
      }
    }
    const top = Math.round(br.b - 10);   // the dresser top, where the cage stands
    const kp = Math.min(k, 1.45), yA = Math.round(br.t - 14 * kp);   // the shelf props stop growing a little sooner
    let kw = k;   // the wheel and the sack's size
    // where the shelf goes: over the cage when there's wall there (phones, iPad upright), else on the wall beside it:
    // left of the cage (a wide computer screen), or under the buttons on the right (an iPad on its side)
    const col = [".optrow", ".hs-strip", ".controls", ".hint"].map((q) => $(q)).filter(Boolean).map(box).filter((b) => b.w && b.h && b.l >= br.r);
    const colBottom = col.length ? Math.max(...col.map((b) => b.b)) : null;
    if (yA - above > 50 * kp) shelf(Math.max(10, br.l - 30 * kp), Math.min(Wd - 10, br.r + 30 * kp), yA, yA - above, kp);
    else if (br.l - 70 > 260 * kp) {
      const R = br.l - 40, L = Math.max(20, R - 340 * kp), yS = Math.round(br.t + br.h * .42);
      shelf(L, R, yS, yS - above, kp);
    } else if (colBottom != null && Wd - br.r - 50 > 260 && top - colBottom > 120) {
      // under the buttons: the shelf, and under it room for the wheel and the sack standing on the dresser
      const kk = Math.min(kp, (top - colBottom - 12) / 135), cL = br.r + 30, cR = Wd - 20, w = Math.min(340 * kk, cR - cL), L = (cL + cR - w) / 2;
      const yS = Math.round(colBottom + 6 + 58 * kk);
      shelf(L, L + w, yS, yS - colBottom - 10, kk); kw = Math.min(k, kk);
    } else {
      // no wall to spare (a small phone): Carley's photo stands on the cage's top edge, in the gap in the status strip
      const lc = $(".hs-left"), ck = $("#clock");
      if (lc && ck) {
        const a = box(lc), c = box(ck), gapW = c.l - a.r, h = br.t - Math.min(a.t, c.t) + 2;
        const s = Math.min(1.12 * k, (gapW - 10) / 36, h / 42);
        if (s > .55) { const px = (a.r + c.l) / 2, base = br.t + 2; g += at(px, base, s, photo(px, base)); photoBox = [px, base, s]; }
      }
    }

    // the dresser the cage stands on: its top seen a little from above, a lit front edge, then drawers
    const bottomRoom = H - top - 24;
    const edge = Math.round(below != null ? Math.max(top + 34, Math.min(below - 12, top + 80 * k)) : top + Math.max(26, Math.min(80 * k, bottomRoom)));
    g += `<rect x="-4" y="${top}" width="${Wd + 8}" height="${edge - top}" fill="#e6b984" ${S(2)}/>`;
    g += `<path d="M0 ${top + 14} Q${Wd * .3} ${top + 11} ${Wd * .55} ${top + 15} T${Wd} ${top + 13}" fill="none" stroke="#d29c5e" stroke-width="1.6" stroke-linecap="round"/><ellipse cx="${f(Wd * .82)}" cy="${top + 24}" rx="6" ry="2.2" fill="none" stroke="#d29c5e" stroke-width="1.4"/>`;
    g += `<rect x="-4" y="${edge}" width="${Wd + 8}" height="10" fill="#d29c5e" ${S(2)}/><path d="M0 ${edge + 2.6} H${Wd}" stroke="#f0c991" stroke-width="1.4"/>`;
    g += `<rect x="-4" y="${edge + 10}" width="${Wd + 8}" height="${H - edge}" fill="#e2ad73" ${S(2)}/>`;
    // drawers side by side (one on a phone, more on a wide screen), brass pulls, grain lines
    const dTop = edge + 22, n = below != null ? 1 : Math.max(1, Math.round((Wd - 24) / 460)), gap = 12, dw = (Wd - 24 - (n - 1) * gap) / n;
    for (let i = 0; i < n; i++) {
      const x = 12 + i * (dw + gap);
      g += `<rect x="${f(x)}" y="${dTop}" width="${f(dw)}" height="${H - dTop + 10}" rx="6" fill="#e9b97f" ${S(1.8)}/><path d="M${f(x + 5)} ${dTop + 3} H${f(x + dw - 5)}" stroke="#f6d5a4" stroke-width="1.4" stroke-linecap="round"/><path d="M${f(x + dw - 3.5)} ${dTop + 6} V${H}" stroke="#cf9a5c" stroke-width="1.8"/>`;
      for (const px of [x + 20, x + dw - 20]) g += `<rect x="${f(px - 3)}" y="${dTop + 9}" width="6" height="22" rx="2.5" fill="#e0bd72" ${S(1.4)}/><path d="M${f(px - 1)} ${dTop + 12} V${dTop + 27}" stroke="#f2d79a" stroke-width="1.2" stroke-linecap="round"/>`;
      if (H - dTop > 60 && below == null) g += `<path d="M${f(x + 40)} ${H - 12} q${f(dw * .25)} -4 ${f(dw * .5)} 1" fill="none" stroke="#d6a165" stroke-width="1.5" stroke-linecap="round"/>`;
    }
    // the cage's own shadow on the dresser top
    g += `<rect x="${f(br.l + 6)}" y="${top + 4}" width="${f(br.w - 12)}" height="10" rx="5" fill="${SH_DRESSER}"/>`;
    // the wheel and the sack stand on the dresser top: beside the cage when there's room, else in front of it
    const floor = edge - 3, sideL = br.l - 12, sideR = Wd - br.r - 12;
    let wheelAt = null, sackAt = null;
    if (sideL > 120 * k && sideR > 110 * k) {
      wheelAt = [br.l - 62 * k, floor, k]; sackAt = [br.r + 56 * k, floor, k];
    } else if (sideR > 250 * kw) {
      wheelAt = [br.r + 66 * kw, floor, kw]; sackAt = [br.r + 180 * kw, floor, kw];
    } else if (edge - top > 46) {
      wheelAt = [54, floor, 1, Math.min(23, (edge - top - 22) * .42)]; sackAt = [Wd - 50, floor, 1];
    }
    if (wheelAt) g += at(wheelAt[0], wheelAt[1], wheelAt[2], wheel(wheelAt[0], wheelAt[1], wheelAt[3] || 23));
    if (sackAt) g += at(sackAt[0], sackAt[1], sackAt[2], sack(sackAt[0], sackAt[1]));

    svg.setAttribute("width", Wd); svg.setAttribute("height", H);
    svg.setAttribute("viewBox", `0 0 ${Wd} ${H}`);
    svg.innerHTML = g;
    // where the props are, for the zoom check
    const zr = [];
    const add = (label, x, y, w, h) => zr.push({ label, x: f(x - sx), y: f(y - sy), w: f(w), h: f(h) });
    if (photoBox) { const q = photoBox[2]; add("Carley photo", photoBox[0] - 30 * q, photoBox[1] - 50 * q, 60 * q, 56 * q); }
    if (wheelAt) { const s = wheelAt[2], R = (wheelAt[3] || 23) * s; add("wheel", wheelAt[0] - R - 30 * s, wheelAt[1] - 2 * R - 24 * s, 2 * R + 60 * s, 2 * R + 34 * s); }
    if (sackAt) { const s = sackAt[2]; add("seed sack", sackAt[0] - 44 * s, sackAt[1] - 74 * s, 88 * s, 84 * s); }
    window.__zoomRegions = zr;
  }
  let queued = 0;
  const later = () => { cancelAnimationFrame(queued); queued = requestAnimationFrame(() => setTimeout(draw, 0)); };
  addEventListener("load", later);
  addEventListener("resize", later);
  if (document.fonts) document.fonts.ready.then(later);
  if (window.ResizeObserver) { const ro = new ResizeObserver(later); addEventListener("DOMContentLoaded", () => { for (const q of ["#board", "#app", ".controls"]) { const el = $(q); if (el) ro.observe(el); } }); }
  window.__htRoom = draw;
})();
