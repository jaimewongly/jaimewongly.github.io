// Sock Drawer art: flat retro chibi house style, drawn in code.
// One warm-brown outline (#7a4e32), flat fills, dot eyes, pink cheeks. Original characters.
window.ART = (() => {
  const O = "#7a4e32", CH = "#ffb0c0";
  const s = (w) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  let uid = 0;
  const id = (p) => p + (uid++);
  const P = {
    fur: "#cfc6dc", furDark: "#a99fbb", cream: "#fff6ec", pinkIn: "#ffb8c8", nose: "#ff8fa8", collar: "#7fc4c9", bell: "#ffd45e",
    wall: "#f7f0fb", wallStripe: "#efe5f6", line: "#c9a987", peg: "#e7b57e", pegLight: "#f9dfb0",
    gridLine: "#e8d6c2", dot: "#c9a987", bad: "#ffd0d0", basket: "#e7b57e", basketDark: "#c99560"
  };
  // Each pair gets a colour and a pattern so the two socks visibly match.
  const PAIRS = [
    { c: "#ff9f8e", k: "#fff3ea", pat: "stripes" }, { c: "#9fd9b5", k: "#e9f7ee", pat: "dots" },
    { c: "#9fd3f0", k: "#ffffff", pat: "hearts" }, { c: "#ffe38a", k: "#ff9f8e", pat: "plain" },
    { c: "#cdb8ef", k: "#fff3ea", pat: "stripes" }, { c: "#ffb3c8", k: "#ffffff", pat: "dots" },
    { c: "#ffc89a", k: "#9fd3f0", pat: "hearts" }, { c: "#8fd3cf", k: "#fff3ea", pat: "plain" }
  ];
  // Pastel drawer linings for regions.
  const DRAWERS = ["#fff1dc", "#e9f5ea", "#fde8ee", "#e8f2fb", "#f3ecfa", "#fff8d8", "#fbe9dd", "#e6f4f2", "#f6efe4", "#eef0fb"];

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

  // ---------- Tumble the kitten ----------
  const BODY = "M70 128 C62 134 54 140 48 152 C44 160 48 168 56 166 C60 165 62 162 64 158 C62 176 60 192 64 206 C62 214 62 224 72 226 C82 228 88 224 92 218 C96 214 104 214 108 218 C112 224 118 228 128 226 C138 224 138 214 136 206 C140 192 138 176 136 158 C138 162 140 165 144 166 C152 168 156 160 152 152 C146 140 138 134 130 128 Z";
  const TAIL = "M130 204 C160 214 186 200 186 172 C186 152 176 140 164 142 C158 144 158 152 163 154 C171 157 174 166 170 178 C164 192 148 194 132 188 Z";
  const HEAD = "M40 96 C36 72 42 54 52 42 L48 10 C62 14 74 26 80 37 C93 34 107 34 120 37 C126 26 138 14 152 10 L148 42 C158 54 164 72 160 96 C156 122 132 136 100 136 C68 136 44 122 40 96 Z";
  function tumble(mood = "idle", o = {}) {
    const c = id("tt");
    let eyes = mood === "happy" ? `<path d="M70 92 Q77 84 84 92 M116 92 Q123 84 130 92" fill="none" ${s(3.6)}/>`
      : `<circle cx="77" cy="91" r="5" fill="${O}"/><circle cx="123" cy="91" r="5" fill="${O}"/>`;
    if (mood === "worried") eyes += `<path d="M66 80 L82 76 M134 80 L118 76" fill="none" ${s(3)}/>`;
    const mouth = mood === "worried" ? `<ellipse cx="100" cy="114" rx="3.6" ry="4.2" fill="${O}"/>`
      : `<path d="M91 110 Q95.5 115 100 110 Q104.5 115 109 110" fill="none" ${s(3)}/>`;
    const sockHat = o.sockHat ? `<g transform="translate(70 -2) rotate(-12) scale(1.5)">${sock(20, 20, 40, { pair: PAIRS[1], mood: "happy" })}</g>` : "";
    return `<svg viewBox="-12 -18 224 256" xmlns="http://www.w3.org/2000/svg" class="tumble">
  <ellipse cx="100" cy="230" rx="62" ry="8" fill="rgba(0,0,0,.08)"/>
  <g class="tail"><clipPath id="${c}"><path d="${TAIL}"/></clipPath><path d="${TAIL}" fill="${P.fur}"/>
   <g clip-path="url(#${c})" fill="none" stroke="${P.furDark}" stroke-width="7"><path d="M150 180 Q158 196 156 214"/><path d="M168 160 Q178 172 194 172"/></g>
   <path d="${TAIL}" fill="none" ${s(4.6)}/></g>
  <path d="${BODY}" fill="${P.fur}" ${s(5)}/>
  <path d="M84 150 C88 176 112 176 116 150 C112 145 88 145 84 150 Z" fill="${P.cream}"/>
  <path d="M64 206 C62 214 62 224 72 226 C82 228 88 224 92 218 C88 210 78 205 64 206 Z M136 206 C138 214 138 224 128 226 C118 228 112 224 108 218 C112 210 122 205 136 206 Z" fill="${P.cream}"/>
  <path d="M48 152 C44 160 48 168 56 166 C60 165 62 162 64 158 C60 154 54 151 48 152 Z M152 152 C156 160 152 168 144 166 C140 165 138 162 136 158 C140 154 146 151 152 152 Z" fill="${P.cream}"/>
  <path d="M72 132 C88 140 112 140 128 132" fill="none" stroke="${O}" stroke-width="11" stroke-linecap="round"/><path d="M72 132 C88 140 112 140 128 132" fill="none" stroke="${P.collar}" stroke-width="6" stroke-linecap="round"/>
  <path d="M100 140 C106 140 109 144 109 149 C109 154 105 157 100 157 C95 157 91 154 91 149 C91 144 94 140 100 140 Z" fill="${P.bell}" ${s(2.8)}/><path d="M100 150 V156" ${s(2)}/>
  <path d="${HEAD}" fill="${P.fur}" ${s(5)}/>
  <path d="M56 40 L54 22 C62 26 68 31 72 37 Z M144 40 L146 22 C138 26 132 31 128 37 Z" fill="${P.pinkIn}"/>
  <path d="M92 48 L94 60 M100 46 V60 M108 48 L106 60" stroke="${P.furDark}" stroke-width="4" stroke-linecap="round"/>
  <path d="M80 112 C80 100 90 96 100 96 C110 96 120 100 120 112 C120 124 110 130 100 130 C90 130 80 124 80 112 Z" fill="${P.cream}"/>
  ${eyes}
  <ellipse cx="60" cy="106" rx="9.5" ry="5.8" fill="${CH}"/><ellipse cx="140" cy="106" rx="9.5" ry="5.8" fill="${CH}"/>
  <path d="M95 101 L105 101 L100 106.5 Z" fill="${P.nose}" ${s(2.2)}/>
  ${mouth}
  <path d="M42 104 L26 100 M42 112 L26 114 M158 104 L174 100 M158 112 L174 114" ${s(2.6)}/>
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
      g += `<path d="M${x} ${y} h${cs} v${cs} h-${cs} Z" fill="${cell && cell.t === "bad" ? P.bad : DRAWERS[regions[r][c] % DRAWERS.length]}"/>`;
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
      if (cell.t === "sock" || cell.t === "bad") g += sock(cx, cy, cs * 0.9, cell);
      if (cell.peg === "r") pegs += peg(cx + cs / 2, cy + cs * 0.28, cs * 0.7, false);
      if (cell.peg === "d") pegs += peg(cx + cs * 0.06, cy + cs / 2, cs * 0.75, true);
    }
    return { svg: g + pegs, size: W };
  }

  // ---------- scenery ----------
  function clothesline(w, socks = []) {
    let g = `<path d="M0 26 Q${w / 2} 52 ${w} 26" fill="none" stroke="${O}" stroke-width="3"/>`;
    socks.forEach((q, i) => {
      const x = q.x, t = x / w, y = 26 + 26 * 4 * t * (1 - t);
      g += `<g transform="translate(${x} ${y + 2})">${sock(0, 22, 40, { pair: q.pair, mood: "happy", flip: q.flip, tilt: q.flip ? 8 : -8 })}</g>${peg(x + (q.flip ? 3 : -3), y + 2, 26, false)}`;
    });
    return g;
  }
  function basket(cx, by, w) {
    const h = w * 0.5;
    return `<path d="M${cx - w / 2} ${by - h} H${cx + w / 2} L${cx + w / 2 - 14} ${by} H${cx - w / 2 + 14} Z" fill="${P.basket}" ${s(4)}/>
      <path d="M${cx - w / 2 + 6} ${by - h * 0.62} H${cx + w / 2 - 6} M${cx - w / 2 + 10} ${by - h * 0.3} H${cx + w / 2 - 10}" stroke="${P.basketDark}" stroke-width="4"/>
      <path d="M${cx - w / 2 - 6} ${by - h - 8} H${cx + w / 2 + 6} C${cx + w / 2 + 10} ${by - h - 8} ${cx + w / 2 + 10} ${by - h + 4} ${cx + w / 2 + 6} ${by - h + 4} H${cx - w / 2 - 6} C${cx - w / 2 - 10} ${by - h + 4} ${cx - w / 2 - 10} ${by - h - 8} ${cx - w / 2 - 6} ${by - h - 8} Z" fill="${P.basketDark}" ${s(4)}/>`;
  }

  return { O, CH, P, PAIRS, DRAWERS, s, sock, peg, tumble, board, clothesline, basket };
})();
