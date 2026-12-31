/* Han's photo (Jaime, 2026-12-31): a little framed chibi photo of Han ("B"), who plays this game every day.
 * Her portrait is COPIED EXACTLY from arcade/js/thanks-art.js (the "Han" entry, also in museum-art.js), with her two
 * beetles inlined from beetle-match/img/beetles (jewel, ladybird) so the photo needs no other folder.
 * KEEP IN STEP: if her portrait changes there, copy it here too. Hanagrams is the only game with her photo (Jaime,
 * 2026-12-31: Hive Five and Comfy Clues took theirs down; the hex and nail kinds stay unused). No name text, ever. HAN_PHOTO.svg(kind, px): the framed photo as one <svg>, px = its width in CSS px.
 *   kind "hex":    a honey-hexagon frame on a back stand
 *   kind "hexhang": the honey-hexagon frame hanging on a nail by a string (Hive Five, on the wall beside the board)
 *   kind "petal":  a blossom-pink wooden frame on a back stand, a cherry blossom on its corner (Hanagrams)
 *   kind "nail":   a teal wooden frame with a mustard mat, hanging on a nail by a string (Comfy Clues) */
(function () {
  "use strict";
  // ---------------- Han's portrait: a copy of arcade/js/thanks-art.js (100 x 116 units) ----------------
  const PORTRAIT = (() => {
    const INK = "#7a4e32", CH = "#ffb0c0", SKIN = "#fde0c6";
    const S = (w = 2.5) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
    const P = (d, fill, w = 2.5) => `<path d="${d}" fill="${fill}" ${S(w)}/>`;
    const Ln = (d, col = INK, w = 1.6) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
    // thanks-art's img(BEETLE(id), x, y, w, { tf }) as an inline copy of the beetle's own svg
    const BEETLES = { jewel: `<g stroke-linejoin="round" stroke-linecap="round"><g transform="translate(100 101) scale(0.9) translate(-100 -100)"><path d="M81.4 70L55 62L45 42" fill="none" stroke="#7a4e32" stroke-width="7.5" /><path d="M80.8 112.8L52 110.8L42 126.8" fill="none" stroke="#7a4e32" stroke-width="7.5" /><path d="M84 141.4L60 159.4L50 179.4" fill="none" stroke="#7a4e32" stroke-width="7.5" /><path d="M118.6 70L145 62L155 42" fill="none" stroke="#7a4e32" stroke-width="7.5" /><path d="M119.2 112.8L148 110.8L158 126.8" fill="none" stroke="#7a4e32" stroke-width="7.5" /><path d="M116 141.4L140 159.4L150 179.4" fill="none" stroke="#7a4e32" stroke-width="7.5" /><path d="M89.2 31.6Q85.6 10 64 16" fill="none" stroke="#7a4e32" stroke-width="4.5" /><circle cx="64" cy="16" r="4.6" fill="#7a4e32" /><path d="M110.8 31.6Q114.4 10 136 16" fill="none" stroke="#7a4e32" stroke-width="4.5" /><circle cx="136" cy="16" r="4.6" fill="#7a4e32" /><path d="M100 78C110 78 124.2 81.3 130 86C135.8 90.7 134.5 98.3 135 106C135.5 113.7 135 123.3 133 132C131 140.7 126.7 150.3 123 158C119.3 165.7 114.8 172.8 111 178C107.2 183.2 103.7 189 100 189C96.3 189 92.8 183.2 89 178C85.2 172.8 80.7 165.7 77 158C73.3 150.3 69 140.7 67 132C65 123.3 64.5 113.7 65 106C65.5 98.3 64.2 90.7 70 86C75.8 81.3 90 78 100 78Z" fill="#35b07c"  /><clipPath id="hanp-jewel-ely"><path d="M100 78C110 78 124.2 81.3 130 86C135.8 90.7 134.5 98.3 135 106C135.5 113.7 135 123.3 133 132C131 140.7 126.7 150.3 123 158C119.3 165.7 114.8 172.8 111 178C107.2 183.2 103.7 189 100 189C96.3 189 92.8 183.2 89 178C85.2 172.8 80.7 165.7 77 158C73.3 150.3 69 140.7 67 132C65 123.3 64.5 113.7 65 106C65.5 98.3 64.2 90.7 70 86C75.8 81.3 90 78 100 78Z"/></clipPath><g clip-path="url(#hanp-jewel-ely)"><rect x="60" y="70" width="80" height="125" rx="0" fill="#4a8fd6" /><rect x="73" y="70" width="54" height="125" rx="0" fill="#e8604e" /><rect x="81" y="70" width="38" height="125" rx="0" fill="#f5c84c" /><rect x="89" y="70" width="22" height="125" rx="0" fill="#35b07c" /><path d="M84 95Q84 104 93 104Q84 104 84 113Q84 104 75 104Q84 104 84 95Z" fill="#fffaf2"  /><path d="M112 144Q112 150 118 150Q112 150 112 156Q112 150 106 150Q112 150 112 144Z" fill="#fffaf2"  /></g><path d="M100 84V185" fill="none" stroke="#7a4e32" stroke-width="3.5" /><path d="M100 78C110 78 124.2 81.3 130 86C135.8 90.7 134.5 98.3 135 106C135.5 113.7 135 123.3 133 132C131 140.7 126.7 150.3 123 158C119.3 165.7 114.8 172.8 111 178C107.2 183.2 103.7 189 100 189C96.3 189 92.8 183.2 89 178C85.2 172.8 80.7 165.7 77 158C73.3 150.3 69 140.7 67 132C65 123.3 64.5 113.7 65 106C65.5 98.3 64.2 90.7 70 86C75.8 81.3 90 78 100 78Z" fill="none" stroke="#7a4e32" stroke-width="6.6" /><path d="M69 70A31 15 0 1 0 131 70A31 15 0 1 0 69 70Z" fill="#35b07c"  /><clipPath id="hanp-jewel-pro"><path d="M69 70A31 15 0 1 0 131 70A31 15 0 1 0 69 70Z"/></clipPath><g clip-path="url(#hanp-jewel-pro)"><rect x="60" y="62" width="80" height="9" rx="0" fill="#f5c84c" /><rect x="60" y="71" width="80" height="4" rx="0" fill="#e8604e" /></g><path d="M69 70A31 15 0 1 0 131 70A31 15 0 1 0 69 70Z" fill="none" stroke="#7a4e32" stroke-width="6.6" /><ellipse cx="100" cy="46" rx="24" ry="18" fill="#3fbd88" stroke="#7a4e32" stroke-width="6.6"/><g class="food-face" data-face="100,48"><ellipse cx="93.2" cy="48" rx="2.6" ry="4.1" fill="#7a4e32"/><circle cx="94" cy="46.3" r="0.9" fill="#fffaf2"/><ellipse cx="86.3" cy="52.7" rx="3.7" ry="2.5" fill="#ffb0c0"/><ellipse cx="106.8" cy="48" rx="2.6" ry="4.1" fill="#7a4e32"/><circle cx="107.7" cy="46.3" r="0.9" fill="#fffaf2"/><ellipse cx="113.7" cy="52.7" rx="3.7" ry="2.5" fill="#ffb0c0"/><path d="M97.1 52.3Q100 55.6 102.9 52.3" fill="none" stroke="#7a4e32" stroke-width="2.4"/></g></g></g>`, ladybird: `<g stroke-linejoin="round" stroke-linecap="round"><g transform="translate(100 101) scale(0.9) translate(-100 -100)"><path d="M79.6 100L52 92L42 72" fill="none" stroke="#7a4e32" stroke-width="7.5" /><path d="M73.6 122L40 120L30 136" fill="none" stroke="#7a4e32" stroke-width="7.5" /><path d="M78 148L48 166L38 186" fill="none" stroke="#7a4e32" stroke-width="7.5" /><path d="M120.4 100L148 92L158 72" fill="none" stroke="#7a4e32" stroke-width="7.5" /><path d="M126.4 122L160 120L170 136" fill="none" stroke="#7a4e32" stroke-width="7.5" /><path d="M122 148L152 166L162 186" fill="none" stroke="#7a4e32" stroke-width="7.5" /><path d="M88.3 65.6Q84.4 44 62 50" fill="none" stroke="#7a4e32" stroke-width="4.5" /><circle cx="62" cy="50" r="4.6" fill="#7a4e32" /><path d="M111.7 65.6Q115.6 44 138 50" fill="none" stroke="#7a4e32" stroke-width="4.5" /><circle cx="138" cy="50" r="4.6" fill="#7a4e32" /><path d="M56 134A44 40 0 1 0 144 134A44 40 0 1 0 56 134Z" fill="#ee5a4c"  /><clipPath id="hanp-ladybird-ely"><path d="M56 134A44 40 0 1 0 144 134A44 40 0 1 0 56 134Z"/></clipPath><g clip-path="url(#hanp-ladybird-ely)"><ellipse cx="100" cy="172" rx="66" ry="18" fill="#d2443a" /><circle cx="76" cy="122" r="9" fill="#4a3a36" /><circle cx="124" cy="122" r="9" fill="#4a3a36" /><circle cx="68" cy="146" r="7.5" fill="#4a3a36" /><circle cx="132" cy="146" r="7.5" fill="#4a3a36" /><circle cx="86" cy="160" r="7" fill="#4a3a36" /><circle cx="114" cy="160" r="7" fill="#4a3a36" /><path d="M73.6 110Q61.3 130 69.2 148Q68.3 130 73.6 110Z" fill="#f9958a"  /></g><path d="M100 100V170" fill="none" stroke="#7a4e32" stroke-width="3.5" /><path d="M56 134A44 40 0 1 0 144 134A44 40 0 1 0 56 134Z" fill="none" stroke="#7a4e32" stroke-width="6.6" /><circle cx="100" cy="106" r="8.5" fill="#4a3a36" /><path d="M66 100A34 14 0 1 0 134 100A34 14 0 1 0 66 100Z" fill="#4a3a36"  /><clipPath id="hanp-ladybird-pro"><path d="M66 100A34 14 0 1 0 134 100A34 14 0 1 0 66 100Z"/></clipPath><g clip-path="url(#hanp-ladybird-pro)"><circle cx="76" cy="100" r="6" fill="#fff6e6" /><circle cx="124" cy="100" r="6" fill="#fff6e6" /></g><path d="M66 100A34 14 0 1 0 134 100A34 14 0 1 0 66 100Z" fill="none" stroke="#7a4e32" stroke-width="6.6" /><ellipse cx="100" cy="80" rx="26" ry="18" fill="#4a3a36" stroke="#7a4e32" stroke-width="6.6"/><g class="food-face" data-face="100,82"><ellipse cx="92.4" cy="82" rx="2.9" ry="4.6" fill="#fffaf2"/><ellipse cx="84.8" cy="87.2" rx="4.2" ry="2.8" fill="#ffb0c0"/><ellipse cx="107.6" cy="82" rx="2.9" ry="4.6" fill="#fffaf2"/><ellipse cx="115.2" cy="87.2" rx="4.2" ry="2.8" fill="#ffb0c0"/><path d="M96.8 86.8Q100 90.4 103.2 86.8" fill="none" stroke="#fffaf2" stroke-width="2.4"/></g></g></g>` };
    const img = (id, x, y, w, o = {}) => `<g${o.tf ? ` transform="${o.tf}"` : ""}><svg x="${x}" y="${y}" width="${w}" height="${o.h || w}" viewBox="0 0 200 200">${BEETLES[id]}</svg></g>`;
    const eyesOf = (o = {}) => [40.5, 59.5].map((x, i) => { const d = i ? 1 : -1;
      return `<ellipse cx="${x}" cy="57.5" rx="3.5" ry="5.5" fill="#fffaf2"/><ellipse cx="${x}" cy="57.5" rx="2.4" ry="4.5" fill="${INK}"/><circle cx="${x + .8}" cy="55.2" r=".9" fill="#fff"/>${o.lash ? Ln(`M${x + d * 2.7},53.6 l${d * 3},-2.4`, INK, 1.8) : ""}`; }).join("");
    const cheeks = `<ellipse cx="31" cy="66.5" rx="5" ry="3" fill="${CH}"/><ellipse cx="69" cy="66.5" rx="5" ry="3" fill="${CH}"/>`;
    const mouth = `<path d="M46,67 Q50,71 54,67" fill="none" ${S(2.2)}/>`;
    const brows = (col) => Ln("M36.5,48.5 Q40.5,46.6 44.5,48.2 M55.5,48.2 Q59.5,46.6 63.5,48.5", col, 1.8);
    const neck = `<path d="M43,76 V94 H57 V76Z" fill="${SKIN}" ${S(2.6)}/>`;
    const head = `<circle cx="20.5" cy="58" r="5" fill="${SKIN}" ${S(2.6)}/><circle cx="79.5" cy="58" r="5" fill="${SKIN}" ${S(2.6)}/><ellipse cx="50" cy="53" rx="30" ry="28" fill="${SKIN}" ${S(2.8)}/>`;
    const torso = (c) => `<path d="M9,122 C9,101 25,92 43,90 Q50,99 57,90 C75,92 91,101 91,122 Z" fill="${c}" ${S(2.8)}/>`;
    const MAT = "#dcebf7";
    const hand = (x, y, r = 6.4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${SKIN}" ${S(2.4)}/>`;
    // her field shirt: open collar, buttons, a chest pocket and a tiny beetle pin
    const explorer = (c, c2) => `${torso(c)}${Ln("M50,100 V122", c2, 1.6)}<circle cx="50" cy="106" r="1.3" fill="${INK}"/><circle cx="50" cy="114" r="1.3" fill="${INK}"/>
      <path d="M43,89.5 L50,99.5 L40,104 L34,93 Z" fill="${c}" ${S(2.2)}/><path d="M57,89.5 L50,99.5 L60,104 L66,93 Z" fill="${c}" ${S(2.2)}/>
      <path d="M19,107 H33 V118 H19 Z" fill="${c}" ${S(1.9)}/><path d="M18,106 H34 L32.5,110.5 H19.5 Z" fill="${c2}" ${S(1.8)}/><circle cx="26" cy="108.3" r="1" fill="${INK}"/>
      <g transform="translate(26 99.5)"><path d="M-3.4,-1.5 l-2,-1.6 M3.4,-1.5 l2,-1.6 M-3.6,1.5 l-2,1.6 M3.6,1.5 l2,1.6" stroke="${INK}" stroke-width="1.1" stroke-linecap="round"/><ellipse rx="3.4" ry="4.2" fill="#e8604e" ${S(1.4)}/><path d="M0,-2 V4.2" stroke="${INK}" stroke-width="1"/><circle cx="-1.6" cy="1" r=".7" fill="${INK}"/><circle cx="1.6" cy="1" r=".7" fill="${INK}"/><path d="M-3,-2 Q0,-5.4 3,-2 Z" fill="${INK}"/></g>`;
    const H = "#4a342b";
    // long, straight and simple: one curtain behind, one soft fringe in front
    return `<rect x="0" y="2" width="100" height="116" fill="${MAT}"/>${P("M15,58 C11,22 32,9 50,9 C68,9 89,22 85,58 C86,80 88,100 90,122 H10 C12,100 14,80 15,58 Z", H, 2.8)}
          ${neck}${explorer("#cdbf8c", "#b5a56e")}${head}
          ${P("M19.5,60 C15,28 34,13.5 50,13.5 C66,13.5 85,28 80.5,60 C80,52 78,46 75,41 C67,45 58,45.5 50,43 C42,45.5 33,45 25,41 C22,46 20,52 19.5,60 Z", H, 2.6)}
          ${brows(H)}${eyesOf({ lash: true })}${cheeks}${mouth}
          <g fill="#c98a5e"><circle cx="35" cy="63" r=".9"/><circle cx="38.5" cy="64.6" r=".9"/><circle cx="42" cy="63" r=".9"/><circle cx="58" cy="63" r=".9"/><circle cx="61.5" cy="64.6" r=".9"/><circle cx="65" cy="63" r=".9"/></g>
          ${hand(69, 111)}${hand(87, 109)}${img("jewel", 55, 68, 48)}${img("ladybird", 55, 9, 19, { tf: "rotate(24 64.5 18.5)" })}`;
  })();

  const O = "#7a4e32";
  const S = (w) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  // the portrait into a box (x, y, w, h), showing her head and shoulders (the whole picture, sliced to fit)
  const pic = (x, y, w, h, vb = "0 2 100 116") => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${vb}" preserveAspectRatio="xMidYMid slice">${PORTRAIT}</svg>`;
  const glint = (x, y) => `<path d="M${x} ${y + 6} L${x + 6} ${y}" stroke="#fff" stroke-width="1.3" stroke-linecap="round" opacity=".75"/>`;

  // ---- a honey-hexagon frame (flat top, so it stands on an edge), a strut behind, a honey drip on top. Box 50 x 44.
  // hang: the same frame hanging on a brass nail by a string instead of standing (Hive Five's honeycomb wall). Box 44 x 53.
  function hex(hang) {
    const cx = 22, cy = hang ? 31.5 : 21.5, R = 20, r = 15.2;
    const pts = (rad) => Array.from({ length: 6 }, (_, i) => { const a = Math.PI / 3 * i; return `${(cx + rad * Math.cos(a)).toFixed(2)},${(cy + rad * Math.sin(a)).toFixed(2)}`; }).join(" ");
    const base = cy + R * Math.sin(Math.PI / 3);   // the bottom edge, where it stands
    const top = cy - R * Math.sin(Math.PI / 3);
    let g = hang ? `<path d="M${cx} 3.4 L${cx - R / 2 + 1.5} ${top + .6} M${cx} 3.4 L${cx + R / 2 - 1.5} ${top + .6}" stroke="${O}" stroke-width="1.1" fill="none" stroke-linecap="round"/>`
      : `<path d="M${cx + 4} ${cy - 4} L${cx + 17} ${base} L${cx + 21} ${base} L${cx + 8} ${cy - 5} Z" fill="#c98a2c" ${S(1.3)}/>`;
    g += `<polygon points="${pts(R)}" fill="#f2b43c" ${S(1.7)}/>`;
    g += `<polygon points="${pts(R - 2.4)}" fill="none" stroke="#f9d27a" stroke-width="1.2" stroke-linejoin="round"/>`;
    g += `<clipPath id="hanpHex"><polygon points="${pts(r)}"/></clipPath><g clip-path="url(#hanpHex)">${pic(cx - r, cy - r * .87, 2 * r, r * 1.74, "3 5 94 82")}</g>`;
    g += `<polygon points="${pts(r)}" fill="none" ${S(1.1)}/>`;
    g += glint(cx - 9, cy - 11);
    // a drip of honey over the top edge
    g += `<path d="M${cx - 8} ${cy - R * .866 - .2} h7 v2.6 q0 3.4 -1.9 3.4 q-1.6 0 -1.6 -2.6 q0 -1.4 -1.7 -1.2 q-1.8 0 -1.8 -2.2 Z" fill="#e89a1c" ${S(1)}/>`;
    if (hang) g += `<circle cx="${cx}" cy="3.4" r="2.2" fill="#e8c069" ${S(1)}/>`;
    return { box: hang ? [44, 53] : [50, 44], g };
  }
  // ---- a blossom-pink wooden frame on a back stand, a little cherry blossom on its top-right corner. Box 46 x 48.
  function petal() {
    const w = 32, h = 38, b = 4, X = 4, Y = 7, y = Y + h;
    let g = `<path d="M${X + w / 2 + 6} ${Y + 12} L${X + w / 2 + 20} ${y} L${X + w / 2 + 24} ${y} L${X + w / 2 + 10} ${Y + 11} Z" fill="#b8705e" ${S(1.3)}/>`;
    g += `<rect x="${X}" y="${Y}" width="${w}" height="${h}" rx="3" fill="#f0a3b8" ${S(1.6)}/>`;
    g += `<path d="M${X + 2.4} ${Y + 1.9} H${X + w - 2.4}" stroke="#f8cad5" stroke-width="1.3" stroke-linecap="round"/><path d="M${X + w - 1.9} ${Y + 3.4} V${Y + h - 2.6}" stroke="#d97c97" stroke-width="1.4" stroke-linecap="round"/>`;
    g += pic(X + b, Y + b, w - 2 * b, h - 2 * b);
    g += `<rect x="${X + b}" y="${Y + b}" width="${w - 2 * b}" height="${h - 2 * b}" rx=".8" fill="none" ${S(1.1)}/>` + glint(X + b + 2, Y + b + 2);
    // the blossom: five notched petals, a deep pink heart
    const bx = X + w - 2, by = Y + 2;
    let fl = "";
    for (let k = 0; k < 5; k++) fl += `<path transform="rotate(${k * 72 + 10} ${bx} ${by})" d="M${bx} ${by} C${bx - 3.4} ${by - 2} ${bx - 2.9} ${by - 5.7} ${bx - 1} ${by - 6} L${bx} ${by - 5} L${bx + 1} ${by - 6} C${bx + 2.9} ${by - 5.7} ${bx + 3.4} ${by - 2} ${bx} ${by} Z" fill="#fbdde4" ${S(1)}/>`;
    g += fl + `<circle cx="${bx}" cy="${by}" r="1.6" fill="#d6607f" ${S(.8)}/>`;
    return { box: [46, 48], g };
  }
  // ---- a teal wooden frame with a mustard mat, hanging on a brass nail by a string. Box 40 x 52.
  function nail() {
    const w = 34, h = 40, X = 3, Y = 10, cx = X + w / 2;
    let g = `<path d="M${cx} 3.2 L${X + 6} ${Y + 1.5} M${cx} 3.2 L${X + w - 6} ${Y + 1.5}" stroke="${O}" stroke-width="1.1" fill="none" stroke-linecap="round"/>`;
    g += `<rect x="${X + 1.5}" y="${Y + 2.5}" width="${w}" height="${h}" rx="3" fill="#e3cfa6"/>`;
    g += `<rect x="${X}" y="${Y}" width="${w}" height="${h}" rx="3" fill="#3f7f7b" ${S(1.6)}/>`;
    g += `<path d="M${X + 2.4} ${Y + 1.9} H${X + w - 2.4}" stroke="#6fa7a0" stroke-width="1.3" stroke-linecap="round"/><path d="M${X + w - 1.9} ${Y + 3.4} V${Y + h - 2.6}" stroke="#2f5f5c" stroke-width="1.4" stroke-linecap="round"/>`;
    g += `<rect x="${X + 3.6}" y="${Y + 3.6}" width="${w - 7.2}" height="${h - 7.2}" rx="1.2" fill="#f2c66d" ${S(1)}/>`;
    g += pic(X + 6.2, Y + 6.2, w - 12.4, h - 12.4);
    g += `<rect x="${X + 6.2}" y="${Y + 6.2}" width="${w - 12.4}" height="${h - 12.4}" rx=".6" fill="none" ${S(1)}/>` + glint(X + 8, Y + 8);
    g += `<circle cx="${cx}" cy="3.2" r="2.2" fill="#e8c069" ${S(1)}/>`;
    return { box: [40, 52], g };
  }
  const KINDS = { hex: () => hex(false), hexhang: () => hex(true), petal, nail };
  // the framed photo as one svg; px = its width in CSS px (height follows the box)
  function svg(kind, px) {
    const k = KINDS[kind](), [bw, bh] = k.box, s = (px || bw) / bw;
    return `<svg viewBox="0 0 ${bw} ${bh}" width="${(bw * s).toFixed(1)}" height="${(bh * s).toFixed(1)}" overflow="visible" aria-hidden="true" focusable="false">${k.g}</svg>`;
  }
  window.HAN_PHOTO = { svg, PORTRAIT };
})();
