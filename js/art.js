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
  const PAIRS = [
    { c: "#ff8a75", k: "#fff3ea", pat: "stripes" }, { c: "#6fcf97", k: "#eefaf2", pat: "dots" },
    { c: "#6fb9ec", k: "#ffffff", pat: "hearts" }, { c: "#ffd04a", k: "#ff8a75", pat: "plain" },
    { c: "#b294f0", k: "#fff3ea", pat: "stripes" }, { c: "#ff8fb4", k: "#ffffff", pat: "dots" },
    { c: "#ffa95e", k: "#6fb9ec", pat: "hearts" }, { c: "#4fc4bd", k: "#fff3ea", pat: "plain" }
  ];
  const LONE = { c: "#ece6f4", k: "#b9b0cc", pat: "plain" };
  // Pastel drawer linings for regions.
  const DRAWERS = ["#fff6ea", "#f0f8f1", "#fdf0f3", "#eff6fc", "#f6f1fb", "#fffbe8", "#fcf1ea", "#edf7f6", "#f8f3ec", "#f2f3fc"];

  // ---------- sock (in a 40-unit cell, centred; foot points right unless flip) ----------
  const SOCK = "M12 6 C12 4 14 3 16 3 H26 C28 3 29 4 29 6 V21 C29 24 31 25 34 25.5 C37.5 26 39 29 39 31.5 C39 35.5 36 37.5 31.5 37.5 H18 C13.5 37.5 11 34.5 11 30 V6 Z";
  function sock(cx, cy, size, o = {}) {
    const pr = o.pair || PAIRS[0], c = id("sk"), sc = size / 40;
    let pat = "";
    if (pr.pat === "stripes") pat = `<path d="M8 23 H42 V26 H8 Z M8 29 H42 V32 H8 Z" fill="${pr.k}"/>`;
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
      <g clip-path="url(#${c})">${pat}<path d="M8 2 H42 V10 H8 Z" fill="${pr.k}"/><path d="M33 25 C38 26 40 29 40 32 C40 36 36 38 31 38 H29 C32 35 33 30 33 25 Z" fill="${pr.k}"/></g>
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
    const sockHat = o.sockHat ? `<g transform="translate(66 -10) rotate(-12) scale(1.5)">${sock(20, 20, 40, { pair: PAIRS[1], mood: "happy" })}</g>` : "";
    const basket = basketOn ? `<g class="basket"><g transform="translate(62 131) rotate(-14)">${sock(20, 20, 40, { pair: PAIRS[2], mood: "happy", flip: true })}</g><g transform="translate(102 127) rotate(14)">${sock(20, 20, 40, { pair: PAIRS[0], mood: "happy" })}</g>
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
      if (cell.peg === "r") pegs += peg(cx + cs / 2, cy + cs * 0.28, cs * 0.7, false);
      if (cell.peg === "d") pegs += peg(cx + cs * 0.06, cy + cs / 2, cs * 0.75, true);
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
