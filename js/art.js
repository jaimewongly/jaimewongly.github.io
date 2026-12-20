// Sock Drawer art: flat retro chibi house style, drawn in code.
// One warm-brown outline (#7a4e32), flat fills, dot eyes, pink cheeks. Original characters.
window.ART = (() => {
  const O = "#7a4e32", CH = "#ffb0c0";
  const s = (w) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  let uid = 0;
  const id = (p) => p + (uid++);
  const P = {
    fur: "#c9c5d3", furDark: "#8a8398", mask: "#7d7590", cream: "#fff6ec", pinkIn: "#ffb8c8", nose: "#ff8fa8", collar: "#7fc4c9", bell: "#ffd45e",
    wall: "#f7f0fb", wallStripe: "#efe5f6", line: "#c9a987", peg: "#e7b57e", pegLight: "#f9dfb0",
    gridLine: "#e8d6c2", dot: "#c9a987", bad: "#ffd0d0", basket: "#e7b57e", basketDark: "#c99560"
  };
  // Each pair gets a colour and a pattern so the two socks visibly match.
  // Jaime's picks (2026-12-20), in her order. Together they cover the rainbow; the three blues are
  // kept apart: sky (hearts), pale baby blue (gingham) and deep periwinkle (starry night).
  const PAIRS = [
    { c: "#a5d98c", k: "#ffffff", k2: "#ffd86a", cu: "#ffffff", pat: "daisies" },        // 0 meadow daisies
    { c: "#6fb9ec", k: "#ffffff", pat: "hearts" },                                        // 1 sky hearts
    { c: "#b9a3f2", k: "#fff3ea", k2: "#7f68c9", cu: "#fff3ea", pat: "argyle" },          // 2 lavender argyle
    { c: "#ff9e8c", k: "#fff3ea", he: "#fff3ea", pat: "zigzag" },                         // 3 coral zigzag
    { c: "#bfe1f8", k: "#6fa8de", cu: "#ffffff", he: "#ffffff", pat: "gingham" },          // 4 baby-blue gingham
    { c: "#7a7fde", k: "#fffdf6", cu: "#fffdf6", pat: "stars" },                          // 5 starry night (deep periwinkle)
    { c: "#ffd86a", k: "#fffaf0", cu: "#fff6dc", pat: "dots" },                           // 6 butter polka dots (no red)
    { c: "#fff8ee", k: "#ff9a9a", ks: ["#ff9a9a", "#ffbf86", "#ffe680", "#a6e3a1", "#9ccdf2", "#c9b3f5"], cu: "#c9b3f5", toe: false, pat: "rainbow" } // 7 full rainbow
  ];
  const LONE = { c: "#ece6f4", k: "#b9b0cc", pat: "plain" };
  // Pastel drawer linings for regions.
  const DRAWERS = ["#fff6ea", "#f0f8f1", "#fdf0f3", "#eff6fc", "#f6f1fb", "#fffbe8", "#fcf1ea", "#edf7f6", "#f8f3ec", "#f2f3fc"];

  // ---------- sock (in a 40-unit cell, centred; foot points right unless flip) ----------
  const SOCK = "M12 6 C12 4 14 3 16 3 H26 C28 3 29 4 29 6 V21 C29 24 31 25 34 25.5 C37.5 26 39 29 39 31.5 C39 35.5 36 37.5 31.5 37.5 H18 C13.5 37.5 11 34.5 11 30 V6 Z";
  function sock(cx, cy, size, o = {}) {
    const pr = o.pair || PAIRS[0], c = id("sk"), sc = size / 40;
    let pat = "";
    const k2 = pr.k2 || pr.k, star = (x, y, r) => { let d = ""; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.45 : r; d += (i ? "L" : "M") + (x + q * Math.cos(a)).toFixed(2) + " " + (y + q * Math.sin(a)).toFixed(2); } return d + "Z"; };
    // Newer patterns (the sock catalogue). They stay below the face (y > 22) so every sock keeps its smile.
    if (pr.pat === "argyle") pat = [15, 23, 31].map((x) => `<path d="M${x} 24 L${x + 4} 30 L${x} 36 L${x - 4} 30 Z" fill="${pr.k}"/>`).join("") + `<path d="M9 24 L21 38 M17 24 L29 38 M25 24 L37 38 M21 24 L9 38 M29 24 L17 38 M37 24 L25 38" stroke="${k2}" stroke-width="0.9"/>`;
    else if (pr.pat === "stars") pat = `<path d="${star(16, 28.5, 3.2)}${star(26, 33, 3.2)}${star(33.5, 28.6, 2.2)}${star(23, 24.6, 1.8)}" fill="${pr.k}"/>`;
    else if (pr.pat === "paws") pat = [[17, 31], [30, 32]].map(([x, y]) => `<ellipse cx="${x}" cy="${y + 1.4}" rx="2.6" ry="2.1" fill="${pr.k}"/><circle cx="${x - 2.4}" cy="${y - 1.9}" r="1.05" fill="${pr.k}"/><circle cx="${x}" cy="${y - 2.8}" r="1.05" fill="${pr.k}"/><circle cx="${x + 2.4}" cy="${y - 1.9}" r="1.05" fill="${pr.k}"/>`).join("");
    else if (pr.pat === "berries") pat = [[16.5, 29], [29, 32.4]].map(([x, y]) => `<path d="M${x} ${y - 2.6} C${x + 3.6} ${y - 2.8} ${x + 3.4} ${y + 1.4} ${x} ${y + 4} C${x - 3.4} ${y + 1.4} ${x - 3.6} ${y - 2.8} ${x} ${y - 2.6} Z" fill="${pr.k}"/><path d="M${x - 2} ${y - 3} L${x} ${y - 1.6} L${x + 2} ${y - 3} L${x} ${y - 4.2} Z" fill="${k2}"/><circle cx="${x - 1}" cy="${y}" r=".45" fill="#fff6ec"/><circle cx="${x + 1.1}" cy="${y + 1}" r=".45" fill="#fff6ec"/><circle cx="${x}" cy="${y + 2.4}" r=".45" fill="#fff6ec"/>`).join("");
    else if (pr.pat === "pinstripes") pat = `<path d="M8 23.5 H42 M8 27 H42 M8 30.5 H42 M8 34 H42" stroke="${pr.k}" stroke-width="1.2"/>`;
    else if (pr.pat === "gingham") pat = `<g fill="${pr.k}" opacity=".55"><path d="M8 23 H42 V25.6 H8 Z M8 28.2 H42 V30.8 H8 Z M8 33.4 H42 V36 H8 Z"/><path d="M12 22 H14.6 V40 H12 Z M17.2 22 H19.8 V40 H17.2 Z M22.4 22 H25 V40 H22.4 Z M27.6 22 H30.2 V40 H27.6 Z M32.8 22 H35.4 V40 H32.8 Z"/></g>`;
    else if (pr.pat === "daisies") pat = [[17, 29.5], [29.5, 32.5]].map(([x, y]) => [0, 72, 144, 216, 288].map((a) => `<circle cx="${(x + 2.1 * Math.cos(a * Math.PI / 180)).toFixed(2)}" cy="${(y + 2.1 * Math.sin(a * Math.PI / 180)).toFixed(2)}" r="1.45" fill="${pr.k}"/>`).join("") + `<circle cx="${x}" cy="${y}" r="1.15" fill="${k2}"/>`).join("");
    else if (pr.pat === "zigzag") pat = `<path d="M8 26 L12 23.5 L16 26 L20 23.5 L24 26 L28 23.5 L32 26 L36 23.5 L40 26 M8 33 L12 30.5 L16 33 L20 30.5 L24 33 L28 30.5 L32 33 L36 30.5 L40 33" fill="none" stroke="${pr.k}" stroke-width="1.9" stroke-linejoin="round"/>`;
    else if (pr.pat === "lemons") pat = [[16.5, 29.5], [29.5, 32.5]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.2" fill="${pr.k}"/><circle cx="${x}" cy="${y}" r="2.2" fill="${k2}"/><path d="M${x} ${y - 2.2} V${y + 2.2} M${x - 1.9} ${y - 1.1} L${x + 1.9} ${y + 1.1} M${x - 1.9} ${y + 1.1} L${x + 1.9} ${y - 1.1}" stroke="${pr.k}" stroke-width=".6"/>`).join("");
    else if (pr.pat === "rainbow") { const ks = pr.ks || [pr.k], st = ks.length > 3 ? 16 / ks.length : 4, h = ks.length > 3 ? st + 0.05 : 2.6; pat = ks.map((c, i) => `<path d="M8 ${(22 + i * st).toFixed(2)} H42 V${(22 + i * st + h).toFixed(2)} H8 Z" fill="${c}"/>`).join(""); }
    else if (pr.pat === "clouds") pat = [[17, 30], [30, 33]].map(([x, y]) => `<path d="M${x - 4} ${y + 1.6} C${x - 5.4} ${y + 1.6} ${x - 5.4} ${y - 1} ${x - 3.6} ${y - 0.8} C${x - 3.2} ${y - 3} ${x - 0.4} ${y - 3.4} ${x + 0.6} ${y - 1.6} C${x + 2.4} ${y - 2.6} ${x + 4.6} ${y - 1} ${x + 4} ${y + 0.4} C${x + 5.2} ${y + 0.6} ${x + 5} ${y + 1.6} ${x + 3.8} ${y + 1.6} Z" fill="${pr.k}"/>`).join("");
    else if (pr.pat === "bigheart") pat = `<path d="M24 37 c-6 -4.6 -8.6 -7.6 -5.4 -10.4 c2.2 -1.8 4.2 -.4 5.4 1.2 c1.2 -1.6 3.2 -3 5.4 -1.2 c3.2 2.8 .6 5.8 -5.4 10.4 Z" fill="${pr.k}"/>`;
    else if (pr.pat === "stripes") pat = `<path d="M8 23 H42 V26 H8 Z M8 29 H42 V32 H8 Z" fill="${pr.k}"/>`;
    else if (pr.pat === "dots") pat = `<circle cx="15" cy="27" r="1.9" fill="${pr.k}"/><circle cx="22" cy="32.5" r="1.9" fill="${pr.k}"/><circle cx="31" cy="32" r="1.9" fill="${pr.k}"/><circle cx="25" cy="25" r="1.6" fill="${pr.k}"/>`;
    else if (pr.pat === "hearts") pat = `<path d="M17 30 c-2 -2 -3 -3.4 -1.6 -4.6 c1 -.8 1.6 0 1.6 .5 c0 -.5 .6 -1.3 1.6 -.5 c1.4 1.2 .4 2.6 -1.6 4.6 Z M28.5 33.5 c-2 -2 -3 -3.4 -1.6 -4.6 c1 -.8 1.6 0 1.6 .5 c0 -.5 .6 -1.3 1.6 -.5 c1.4 1.2 .4 2.6 -1.6 4.6 Z" fill="${pr.k}"/>`;
    const mood = o.mood || "idle";
    let face;
    if (mood === "happy") face = `<path d="M15.2 15.5 Q16.6 13.6 18 15.5 M22 15.5 Q23.4 13.6 24.8 15.5" fill="none" ${s(1.3)}/>`;
    else face = `<circle cx="16.6" cy="15.2" r="1.45" fill="${O}"/><circle cx="23.4" cy="15.2" r="1.45" fill="${O}"/>`;
    if (mood === "worried") face += `<path d="M14.6 12.2 L17.8 11.4 M25.4 12.2 L22.2 11.4" fill="none" ${s(1)}/><ellipse cx="20" cy="19.6" rx="1.1" ry="1.3" fill="${O}"/>`;
    else face += `<path d="M18.6 18.4 Q20 19.8 21.4 18.4" fill="none" ${s(1.1)}/>`;
    face += `<ellipse cx="14.6" cy="18.4" rx="2.1" ry="1.3" fill="${CH}"/><ellipse cx="25.4" cy="18.4" rx="2.1" ry="1.3" fill="${CH}"/>`;
    const flip = o.flip ? "translate(40 0) scale(-1 1)" : "";
    const tilt = o.tilt ? `rotate(${o.tilt} 20 20)` : "";
    // the face stays un-mirrored so the eyes read the same both ways
    const body = `<g transform="${flip}"><clipPath id="${c}"><path d="${SOCK}"/></clipPath>
      <path d="${SOCK}" fill="${pr.c}"/>
      <g clip-path="url(#${c})">${pat}<path d="M8 2 H42 V10 H8 Z" fill="${pr.cu || pr.k}"/>${pr.he ? `<path d="M8 30 C13 29.6 17 32 17.6 38 H8 Z" fill="${pr.he}"/>` : ""}${pr.toe === false ? "" : `<path d="M33 25 C38 26 40 29 40 32 C40 36 36 38 31 38 H29 C32 35 33 30 33 25 Z" fill="${pr.he || pr.cu || pr.k}"/>`}</g>
      <path d="${SOCK}" fill="none" ${s(2.2)}/><path d="M12 10 H29" fill="none" ${s(1.6)}/></g>`;
    return `<g transform="translate(${cx - size / 2} ${cy - size / 2}) scale(${sc}) ${tilt}">${body}<g transform="${o.flip ? "translate(1 0)" : ""}">${face}</g></g>`;
  }
  // A little wooden peg that clips a pair together across the shared edge.
  function peg(x, y, size, vertical) {
    const sc = size / 40;
    return `<g transform="translate(${x} ${y}) scale(${sc}) ${vertical ? "rotate(90)" : ""}"><path d="M-3.5 -9 H3.5 C5 -9 5.5 -8 5.5 -7 V7 C5.5 8 5 9 3.5 9 H-3.5 C-5 9 -5.5 8 -5.5 7 V-7 C-5.5 -8 -5 -9 -3.5 -9 Z" fill="${P.peg}" ${s(1.8)}/><path d="M0 -8 V8" stroke="${O}" stroke-width="1.3"/><path d="M-5.5 -1 H5.5" stroke="${P.pegLight}" stroke-width="2"/></g>`;
  }

  // ---------- Tumble the raccoon ----------
  const BODY = "M70 128 C62 134 54 140 48 152 C44 160 48 168 56 166 C60 165 62 162 64 158 C62 176 60 192 64 206 C62 214 62 224 72 226 C82 228 88 224 92 218 C96 214 104 214 108 218 C112 224 118 228 128 226 C138 224 138 214 136 206 C140 192 138 176 136 158 C138 162 140 165 144 166 C152 168 156 160 152 152 C146 140 138 134 130 128 Z";
  const TAIL = "M128 206 C152 216 180 206 188 182 C194 162 188 142 174 138 C166 148 164 164 158 176 C150 190 140 192 128 190 Z";
  // Bold rings and a dark tip, each drawn as a band between the tail's two edges, so they sit inside
  // the outline by construction (no clip path that a browser could lose).
  const TAIL_RINGS = "M164.1 206.7 L168.1 204.9 L171.8 202.8 L175.3 200.3 L178.5 197.4 L157 177.6 L155.5 179.8 L153.9 182 L152.1 184 L150 185.8 Z" +
    "M186.8 185.2 L188.3 181.1 L189.3 176.9 L190 172.6 L190.3 168.3 L164.4 158.9 L163.5 161.5 L162.7 164.1 L161.8 166.6 L160.9 169.2 Z" +
    "M188.4 153.7 L186.3 148.6 L183.2 144 L179 140.3 L174 138 L172 140.8 L170.2 143.8 L168.7 147 L167.4 150.2 Z";
  const HEAD = "M40 98 C36 78 42 62 52 52 C47 40 49 27 60 23 C71 20 79 28 83 38 C94 35 106 35 117 38 C121 28 129 20 140 23 C151 27 153 40 148 52 C158 62 164 78 160 98 C156 124 132 138 100 138 C68 138 44 124 40 98 Z";
  const MASK = "M50 94 C52 80 68 74 84 82 C91 86 96 88 100 88 C104 88 109 86 116 82 C132 74 148 80 150 94 C151 104 142 111 130 110 C119 109 110 103 100 103 C90 103 81 109 70 110 C58 111 49 104 50 94 Z";
  function tumble(mood = "idle", o = {}) {
    const basketOn = o.basket !== false && !o.sockHat;
    let eyes;
    if (mood === "happy") eyes = `<path d="M70 95 Q77 87 84 95 M116 95 Q123 87 130 95" fill="none" stroke="${P.cream}" stroke-width="3.8" stroke-linecap="round"/>`;
    else eyes = `<circle cx="77" cy="93" r="6" fill="${P.cream}"/><circle cx="123" cy="93" r="6" fill="${P.cream}"/><circle cx="77.6" cy="93.6" r="4.4" fill="${O}"/><circle cx="123.6" cy="93.6" r="4.4" fill="${O}"/>`;
    if (mood === "worried") eyes += `<path d="M66 74 L82 70 M134 74 L118 70" fill="none" ${s(3)}/>`;
    const mouth = mood === "worried" ? `<ellipse cx="100" cy="122" rx="3.6" ry="4.2" fill="${O}"/>`
      : `<path d="M91 118 Q95.5 123 100 118 Q104.5 123 109 118" fill="none" ${s(3)}/>`;
    const sockHat = o.sockHat ? `<g transform="translate(66 -10) rotate(-12) scale(1.5)">${sock(20, 20, 40, { pair: PAIRS[7], mood: "happy" })}</g>` : "";
    const basket = basketOn ? `<g class="basket"><g transform="translate(62 131) rotate(-14)">${sock(20, 20, 40, { pair: PAIRS[1], mood: "happy", flip: true })}</g><g transform="translate(102 127) rotate(14)">${sock(20, 20, 40, { pair: PAIRS[6], mood: "happy" })}</g>
      <path d="M58 160 H142 L134 198 H66 Z" fill="${P.basket}" ${s(4)}/>
      <path d="M62 176 H138 M64 188 H136" stroke="${P.basketDark}" stroke-width="4"/>
      <path d="M54 154 H146 C150 154 150 164 146 164 H54 C50 164 50 154 54 154 Z" fill="${P.basketDark}" ${s(4)}/>
      <path d="M44 156 C42 150 48 146 56 148 C62 150 62 160 56 163 C50 165 45 162 44 156 Z M156 156 C158 150 152 146 144 148 C138 150 138 160 144 163 C150 165 155 162 156 156 Z" fill="${P.furDark}" ${s(3.4)}/></g>` : "";
    return `<svg viewBox="-12 -18 224 256" xmlns="http://www.w3.org/2000/svg" class="tumble">
  <ellipse cx="100" cy="230" rx="62" ry="8" fill="rgba(0,0,0,.08)"/>
  <g class="tail"><path d="${TAIL}" fill="${P.fur}"/>
   <path d="${TAIL_RINGS}" fill="${P.mask}"/>
   <path d="${TAIL}" fill="none" ${s(4.6)}/></g>
  <path d="${BODY}" fill="${P.fur}" ${s(5)}/>
  <path d="M84 150 C88 176 112 176 116 150 C112 145 88 145 84 150 Z" fill="${P.cream}"/>
  <path d="M64 206 C62 214 62 224 72 226 C82 228 88 224 92 218 C88 210 78 205 64 206 Z M136 206 C138 214 138 224 128 226 C118 228 112 224 108 218 C112 210 122 205 136 206 Z" fill="${P.furDark}"/>
  <path d="M48 152 C44 160 48 168 56 166 C60 165 62 162 64 158 C60 154 54 151 48 152 Z M152 152 C156 160 152 168 144 166 C140 165 138 162 136 158 C140 154 146 151 152 152 Z" fill="${P.furDark}"/>
  <path d="${HEAD}" fill="${P.fur}" ${s(5)}/>
  <path d="M57 46 C54 38 56 31 62 30 C68 30 72 35 74 41 Z M143 46 C146 38 144 31 138 30 C132 30 128 35 126 41 Z" fill="${P.mask}"/>
  <path d="M78 76 C84 68 94 68 98 74 C92 74 86 76 78 76 Z M122 76 C116 68 106 68 102 74 C108 74 114 76 122 76 Z" fill="${P.cream}"/>
  <path d="${MASK}" fill="${P.mask}"/>
  <path d="M80 118 C80 106 90 102 100 102 C110 102 120 106 120 118 C120 128 110 134 100 134 C90 134 80 128 80 118 Z" fill="${P.cream}"/>
  ${eyes}
  <ellipse cx="58" cy="116" rx="9" ry="5.6" fill="${CH}"/><ellipse cx="142" cy="116" rx="9" ry="5.6" fill="${CH}"/>
  <path d="M94 108 C94 105 106 105 106 108 C106 112 102 114 100 114 C98 114 94 112 94 108 Z" fill="${O}"/>
  ${mouth}${basket}
  ${sockHat}
</svg>`;
  }

  // ---------- board ----------
  // regions: array of rows of region ids. cells: map "r,c" -> {t:'sock', pair, mood, flip, tilt} | {t:'dot'} | {t:'bad'}
  function board(regions, cells = {}, o = {}) {
    const n = regions.length, cs = o.cell || 56, pad = 6, W = n * cs + pad * 2;
    const R = (r, c) => (r < 0 || c < 0 || r >= n || c >= n) ? -1 : regions[r][c];
    let g = `<path d="M${pad - 4} ${pad - 4} H${W - pad + 4} V${W - pad + 4} H${pad - 4} Z" fill="${P.cream}" rx="10"/>`;
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      const x = pad + c * cs, y = pad + r * cs, cell = cells[r + "," + c];
      g += `<path d="M${x} ${y} h${cs} v${cs} h-${cs} Z" fill="${(cell && cell.t === "bad") || (o.badRegions && o.badRegions.has(regions[r][c])) ? P.bad : o.colorOf ? o.colorOf(regions[r][c]) : DRAWERS[regions[r][c] % DRAWERS.length]}"/>`;
    }
    // a pair sits on one soft patch in a pale tint of its colour, spanning both squares, so the two
    // socks read as one pair without a clip (cell.peg "r" = partner to the right, "d" = below)
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      const cell = cells[r + "," + c]; if (!cell || !cell.peg) continue;
      const x = pad + c * cs, y = pad + r * cs, w = cell.peg === "r" ? cs * 2 : cs, h = cell.peg === "d" ? cs * 2 : cs, k = cs * 0.07;
      g += `<rect class="join" x="${x + k}" y="${y + k}" width="${w - 2 * k}" height="${h - 2 * k}" rx="${cs * 0.22}" fill="${(cell.pair || PAIRS[0]).c}" opacity=".28"/>`;
    }
    for (let r = 0; r <= n; r++) g += `<path d="M${pad} ${pad + r * cs} H${W - pad}" stroke="${P.gridLine}" stroke-width="1.6"/>`;
    for (let c = 0; c <= n; c++) g += `<path d="M${pad + c * cs} ${pad} V${W - pad}" stroke="${P.gridLine}" stroke-width="1.6"/>`;
    // thick drawer walls between regions
    let walls = "";
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      const x = pad + c * cs, y = pad + r * cs;
      if (R(r, c) !== R(r, c + 1) && c < n - 1) walls += `M${x + cs} ${y} V${y + cs} `;
      if (R(r, c) !== R(r + 1, c) && r < n - 1) walls += `M${x} ${y + cs} H${x + cs} `;
    }
    g += `<path d="${walls}" stroke="${O}" stroke-width="4" stroke-linecap="round" fill="none"/>`;
    g += `<path d="M${pad} ${pad} H${W - pad} V${W - pad} H${pad} Z" fill="none" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>`;
    // contents
    let pegs = "";
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      const cell = cells[r + "," + c]; if (!cell) continue;
      const cx = pad + c * cs + cs / 2, cy = pad + r * cs + cs / 2;
      if (cell.t === "dot") g += `<circle cx="${cx}" cy="${cy}" r="${cs * 0.07}" fill="${P.dot}"/>`;
      if (cell.t === "sock" || cell.t === "bad") g += cell.cls ? `<g class="${cell.cls}">${sock(cx, cy, cs * 1.0, cell)}</g>` : sock(cx, cy, cs * 1.0, cell);
    }
    return { svg: g + pegs + (o.extra || ""), size: W, pad, cs };
  }

  // ---------- scenery ----------
  function clothesline(w, socks = []) {
    // The wire is a quadratic curve whose control point is in the middle, so x = w*t and
    // y = 26 + 52*t*(1-t) exactly: every peg sits on the wire and grips the top of its sock's cuff.
    let g = `<path d="M0 26 Q${w / 2} 52 ${w} 26" fill="none" stroke="${O}" stroke-width="3"/>`;
    socks.forEach((q) => {
      const x = q.x, t = Math.min(1, Math.max(0, x / w)), y = 26 + 52 * t * (1 - t);
      const cuff = q.flip ? -0.5 : 0.5;
      g += `<g transform="translate(${x} ${y - 4})">${sock(0, 20, 40, { pair: q.pair, mood: "happy", flip: q.flip, tilt: q.flip ? 4 : -4 })}</g>${peg(x + cuff, y + 1, 24, false)}`;
    });
    return g;
  }
  function basket(cx, by, w) {
    const h = w * 0.5;
    return `<path d="M${cx - w / 2} ${by - h} H${cx + w / 2} L${cx + w / 2 - 14} ${by} H${cx - w / 2 + 14} Z" fill="${P.basket}" ${s(4)}/>
      <path d="M${cx - w / 2 + 6} ${by - h * 0.62} H${cx + w / 2 - 6} M${cx - w / 2 + 10} ${by - h * 0.3} H${cx + w / 2 - 10}" stroke="${P.basketDark}" stroke-width="4"/>
      <path d="M${cx - w / 2 - 6} ${by - h - 8} H${cx + w / 2 + 6} C${cx + w / 2 + 10} ${by - h - 8} ${cx + w / 2 + 10} ${by - h + 4} ${cx + w / 2 + 6} ${by - h + 4} H${cx - w / 2 - 6} C${cx - w / 2 - 10} ${by - h + 4} ${cx - w / 2 - 10} ${by - h - 8} ${cx - w / 2 - 6} ${by - h - 8} Z" fill="${P.basketDark}" ${s(4)}/>`;
  }

  return { O, CH, P, PAIRS, LONE, DRAWERS, s, sock, peg, tumble, board, clothesline, basket };
})();
