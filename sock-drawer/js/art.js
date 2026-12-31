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
    gridLine: "#e8d6c2", dot: "#c9a987", button: "#fdf3e4", wood: "#e8b676", woodLight: "#f8dba6", knob: "#d6964f", bad: "#ffd0d0", basket: "#e7b57e", basketDark: "#c99560"
  };
  // Each pair gets a colour and a pattern so the two socks visibly match.
  // Jaime's picks (2026-12-20), in her order. Together they cover the rainbow; the three blues are
  // kept apart: sky (hearts), pale baby blue (gingham) and deep periwinkle (starry night).
  const PAIRS = [
    { c: "#a5d98c", k: "#fffdf6", k2: "#ffd86a", cu: "#fffdf6", pat: "daisies" },        // 0 meadow daisies
    { c: "#6fb9ec", k: "#fffdf6", pat: "hearts" },                                        // 1 sky hearts
    { c: "#b9a3f2", k: "#fff3ea", k2: "#7f68c9", cu: "#fff3ea", pat: "argyle" },          // 2 lavender argyle
    { c: "#ff9e8c", k: "#fff3ea", he: "#fff3ea", pat: "zigzag" },                         // 3 coral zigzag
    { c: "#bfe1f8", k: "#6fa8de", cu: "#fffdf6", he: "#fffdf6", pat: "gingham" },          // 4 baby-blue gingham
    { c: "#7a7fde", k: "#fffdf6", cu: "#fffdf6", pat: "stars" },                          // 5 starry night (deep periwinkle)
    { c: "#ffd86a", k: "#fffaf0", cu: "#fff6dc", pat: "dots" },                           // 6 butter polka dots (no red)
    { c: "#fff8ee", k: "#ff9a9a", ks: ["#ff9a9a", "#ffbf86", "#ffe680", "#a6e3a1", "#9ccdf2", "#c9b3f5"], cu: "#ff9a9a", toe: false, pat: "rainbow" } // 7 full rainbow
  ];
  const LONE = { c: "#ece6f4", k: "#b9b0cc", pat: "plain" };
  // Pastel drawer linings for regions.
  const DRAWERS = ["#fff6ea", "#f0f8f1", "#fdf0f3", "#eff6fc", "#f6f1fb", "#fffbe8", "#fcf1ea", "#edf7f6", "#f8f3ec", "#f2f3fc"];

  // ---------- sock (in a 40-unit cell, centred; foot points right unless flip) ----------
  const SOCK = "M12 6 C12 4 14 3 16 3 H26 C28 3 29 4 29 6 V21 C29 24 31 25 34 25.5 C37.5 26 39 29 39 31.5 C39 35.5 36 37.5 31.5 37.5 H18 C13.5 37.5 11 34.5 11 30 V6 Z";
  // glow-up (2026-12-25): every sock gets a ribbed, rolled cuff, a heel patch and a toe seam in its pair's colours
  const shade = (hex, t) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * t).toString(16).padStart(2, "0")).join("");
  const rib = (pr) => shade(pr.cu || pr.k, 0.8);
  const heelOf = (pr) => pr.he ? "" : `<path d="M8 31.4 C12.6 30.8 15.8 33 16.4 38 H8 Z" fill="${pr.cu || pr.k}" opacity="${pr.pat === "rainbow" ? 0 : 0.9}"/>`;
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
      <g clip-path="url(#${c})">${heelOf(pr)}<path d="M13.4 4.6 V9 M16.6 4.4 V9 M19.8 4.4 V9 M23 4.4 V9 M26.2 4.4 V9" stroke="${rib(pr)}" stroke-width="1.05" stroke-linecap="round"/><path d="M8 2 H42 V4.6 H8 Z" fill="${rib(pr)}" opacity=".55"/>${pr.toe === false ? "" : `<path d="M30.4 25.8 C33.6 29 33.8 33.8 31.6 37.6" fill="none" stroke="${rib(pr)}" stroke-width="1.05" stroke-linecap="round" stroke-dasharray="1.6 1.4"/>`}</g>
      <path d="${SOCK}" fill="none" ${s(2.2)}/><path d="M12 10 H29" fill="none" ${s(1.6)}/></g>`;
    return `<g transform="translate(${cx - size / 2} ${cy - size / 2}) scale(${sc}) ${tilt}">${body}<g transform="${o.flip ? "translate(1 0)" : ""}">${face}</g></g>`;
  }
  // A spring clothes peg (glow-up 2026-12-31): two wooden jaws, a lit edge and a steel spring coil.
  function peg(x, y, size, vertical) {
    const sc = size / 40;
    return `<g transform="translate(${x} ${y}) scale(${sc}) ${vertical ? "rotate(90)" : ""}">` +
      `<path d="M-6 -11 Q-6 -12.5 -4.5 -12.5 H-.8 V12 Q-.8 13 -2 13 H-4.2 Q-6 13 -6 11 Z" fill="${P.peg}" ${s(1.8)}/>` +
      `<path d="M.8 -12.5 H4.5 Q6 -12.5 6 -11 V11 Q6 13 4.2 13 H2 Q.8 13 .8 12 Z" fill="#d29c5e" ${s(1.8)}/>` +
      `<path d="M-4.2 -10 V-2 M-4.2 4.5 V10.5" stroke="${P.pegLight}" stroke-width="1.5" stroke-linecap="round"/>` +
      `<path d="M-6 6.5 Q-3.4 5 -.8 6.5" fill="none" stroke="${O}" stroke-width="1.1"/>` +
      `<rect x="-7.6" y="-.6" width="15.2" height="4.2" rx="2.1" fill="#c9cdd6" ${s(1.4)}/><path d="M-4.6 -.4 V3.4 M-1.6 -.4 V3.4 M1.4 -.4 V3.4 M4.4 -.4 V3.4" stroke="#8e94a3" stroke-width="1"/>` +
      `</g>`;
  }

  // ---------- Tumble the raccoon ----------
  // Now on the shared mascot body (js/mascots.js). Same call as before: tumble(mood, o), mood "idle" | "happy" |
  // "worried". Happy is the ta-da pose. He holds a Sky Hearts sock in his paw (o.basket is kept for old calls);
  // o.sockHat (the win) swaps that for one of the board's socks worn as a hat. Same 224 x 256 frame as before.
  function tumble(mood = "idle", o = {}) {
    const hat = o.sockHat ? `<g transform="translate(64 6) rotate(-12) scale(1.6)">${sock(20, 20, 40, { pair: PAIRS[7], mood: "happy" })}</g>` : "";
    // he holds one of the board's own socks, the Sky Hearts (Jaime, 2026-12-22: "makes more sense"), foot in, as before
    // (its lines thickened to his outline weight, since the board's socks are drawn for a much smaller cell)
    const held = `<g transform="translate(166,196) rotate(-14)">${sock(-7, -2, 46, { pair: PAIRS[1], flip: true })
      .replace(/stroke-width="([\d.]+)"/g, (m, v) => `stroke-width="${(v * 1.45).toFixed(2)}"`)}</g>`;
    return MASCOTS.build({ ...MASCOTS.A.tumble, item: held }, mood === "happy" ? "tada" : "idle", {
      mood: mood === "happy" || mood === "worried" ? mood : "idle", vb: "-12 -4 224 256",
      attrs: 'class="tumble"', noItem: !!o.sockHat, hatExtra: hat,
    });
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
    // glow-up (2026-12-25): each drawer has a fabric liner in its own tint: tiny polka dots, tiny flowers or plain
    // (never stripes). The print is a soft darker shade of whatever colour is under it, so the tints still read.
    const pd = id("lnd"), pf = id("lnf"), q = cs / 2;
    let fl = "";
    for (const [fx, fy] of [[q * 0.5, q * 0.5], [q * 1.5, q * 1.5]]) fl += [0, 72, 144, 216, 288].map((a) => `<circle cx="${(fx + cs * 0.045 * Math.cos(a * Math.PI / 180)).toFixed(2)}" cy="${(fy + cs * 0.045 * Math.sin(a * Math.PI / 180)).toFixed(2)}" r="${(cs * 0.03).toFixed(2)}"/>`).join("") + `<circle cx="${fx}" cy="${fy}" r="${(cs * 0.022).toFixed(2)}" fill="#fffaf3"/>`;
    g += `<defs><pattern id="${pd}" width="${q}" height="${q}" patternUnits="userSpaceOnUse" x="${pad}" y="${pad}"><circle cx="${q / 4}" cy="${q / 4}" r="${(cs * 0.032).toFixed(2)}"/><circle cx="${q * 0.75}" cy="${q * 0.75}" r="${(cs * 0.032).toFixed(2)}"/></pattern>` +
      `<pattern id="${pf}" width="${cs}" height="${cs}" patternUnits="userSpaceOnUse" x="${pad}" y="${pad}">${fl}</pattern></defs>`;
    let liner = { 0: "", 1: "" };
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      const k = regions[r][c] % 3; if (k === 2) continue;
      liner[k] += `M${pad + c * cs} ${pad + r * cs} h${cs} v${cs} h-${cs} Z `;
    }
    g += `<path d="${liner[0]}" fill="url(#${pd})" fill-opacity=".14"/><path d="${liner[1]}" fill="url(#${pf})" fill-opacity=".17"/>`;
    // the drawer sides cast a soft shadow on the liner along each drawer's back (top) and left wall: an open drawer, seen from above
    let shadow = "";
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      const x = pad + c * cs, y = pad + r * cs, t = cs * 0.1;
      if (R(r - 1, c) !== R(r, c)) shadow += `M${x} ${y} h${cs} v${t} h-${cs} Z `;
      if (R(r, c - 1) !== R(r, c)) shadow += `M${x} ${y} h${t} v${cs} h-${t} Z `;
    }
    g += `<path d="${shadow}" fill="${O}" opacity=".08"/>`;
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
    // the drawer sides are honey-wood rails: an outline, the wood, and a lit top edge
    g += `<path d="${walls}" stroke="${O}" stroke-width="${(cs * 0.17).toFixed(1)}" stroke-linecap="round" fill="none"/>`;
    g += `<path d="${walls}" stroke="${P.wood}" stroke-width="${(cs * 0.1).toFixed(1)}" stroke-linecap="round" fill="none"/>`;
    g += `<path d="${walls}" stroke="${P.woodLight}" stroke-width="${(cs * 0.022).toFixed(1)}" stroke-linecap="round" fill="none"/>`;
    const frame = `M${pad} ${pad} H${W - pad} V${W - pad} H${pad} Z`;
    g += `<path d="${frame}" fill="none" stroke="${O}" stroke-width="${pad * 2 - 1}" stroke-linejoin="round"/>`;
    g += `<path d="${frame}" fill="none" stroke="${P.wood}" stroke-width="${pad * 2 - 5}" stroke-linejoin="round"/>`;
    g += `<path d="${frame}" fill="none" stroke="${P.woodLight}" stroke-width="1.4" stroke-linejoin="round" transform="translate(0 -1.2)"/>`;
    // glow-up 4: brass corner caps on the chest, each with one screw
    const cap = pad * 2.6;
    for (const [qx, qy] of [[pad, pad], [W - pad, pad], [pad, W - pad], [W - pad, W - pad]]) g += `<rect x="${qx - cap / 2}" y="${qy - cap / 2}" width="${cap}" height="${cap}" rx="${cap * 0.28}" fill="#f2c25e" ${s(1.8)}/><circle cx="${qx}" cy="${qy}" r="${cap * 0.13}" fill="#c9923a"/>`;
    // a round wooden knob on each drawer's front (its lowest edge, in the middle)
    const low = {};
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) { const k = regions[r][c]; if (!low[k] || r > low[k].r) low[k] = { r, cs: [c] }; else if (r === low[k].r) low[k].cs.push(c); }
    for (const k in low) {
      const L = low[k], c = L.cs[Math.floor((L.cs.length - 1) / 2)], half = L.cs.length % 2 === 0 && L.cs.includes(c + 1);
      const kx = pad + c * cs + (half ? cs : cs / 2), ky = pad + (L.r + 1) * cs, kr = cs * 0.085;
      g += `<circle cx="${kx}" cy="${ky}" r="${kr.toFixed(1)}" fill="${P.knob}" ${s(1.6)}/><circle cx="${(kx - kr * 0.32).toFixed(1)}" cy="${(ky - kr * 0.32).toFixed(1)}" r="${(kr * 0.32).toFixed(1)}" fill="${P.woodLight}"/>`;
    }
    // contents
    let pegs = "";
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      const cell = cells[r + "," + c]; if (!cell) continue;
      const cx = pad + c * cs + cs / 2, cy = pad + r * cs + cs / 2;
      // a dot is a tiny spare button: no sock here
      if (cell.t === "dot") { const br = cs * 0.095, h = br * 0.34; g += `<circle cx="${cx}" cy="${cy}" r="${br.toFixed(1)}" fill="${P.button}" stroke="${P.dot}" stroke-width="1.4"/><circle cx="${(cx - h).toFixed(1)}" cy="${cy}" r="${(br * 0.17).toFixed(1)}" fill="${P.dot}"/><circle cx="${(cx + h).toFixed(1)}" cy="${cy}" r="${(br * 0.17).toFixed(1)}" fill="${P.dot}"/>`; }
      if (cell.t === "sock" || cell.t === "bad") g += cell.cls ? `<g class="${cell.cls}">${sock(cx, cy, cs * 1.0, cell)}</g>` : sock(cx, cy, cs * 1.0, cell);
    }
    return { svg: g + pegs + (o.extra || ""), size: W, pad, cs };
  }

  // ---------- scenery ----------
  function clothesline(w, socks = [], o = {}) {
    // The wire is a quadratic curve whose control point is in the middle, so x = w*t and
    // y = 26 + 52*t*(1-t) exactly: every peg sits on the wire and grips the top of its sock's cuff.
    const onWire = (x) => { const t = Math.min(1, Math.max(0, x / w)); return 26 + 52 * t * (1 - t); };
    let g = `<path d="M0 26 Q${w / 2} 52 ${w} 26" fill="none" stroke="${O}" stroke-width="3"/>`;
    // glow-up (2026-12-25): spare pegs clipped on the wire, waiting for the next pair
    (o.pegs || []).forEach((x, k) => { g += `<g transform="rotate(${k % 2 ? 5 : -5} ${x} ${onWire(x)})">${peg(x, onWire(x) + 1, 22, false)}</g>`; });
    socks.forEach((q, k) => {
      const x = q.x, y = onWire(x);
      const cuff = q.flip ? -0.5 : 0.5;
      // each sock sways a little from its peg, in its own time
      g += `<g class="sway" style="transform-origin:${(x + cuff).toFixed(1)}px ${(y + 1).toFixed(1)}px;animation-delay:${(-(k * 0.7) % 3.4).toFixed(2)}s"><g transform="translate(${x} ${y - 4})">${sock(0, 20, 40, { pair: q.pair, mood: "happy", flip: q.flip, tilt: q.flip ? 4 : -4 })}</g></g>${peg(x + cuff, y + 1, 24, false)}`;
    });
    return g;
  }
  // ---------- the laundry corner under the board (glow-up 2026-12-25) ----------
  // a 390 x 120 picture, drawn from its bottom: a round-door washer with a sudsy window, a wicker basket with
  // two odd socks peeking out, and a stack of folded towels
  function corner() {
    const cw = id("cw");
    let g = `<ellipse cx="195" cy="117" rx="190" ry="4" fill="${O}" opacity=".07"/>`;
    // the washer
    g += `<rect x="20" y="22" width="84" height="94" rx="10" fill="#fffaf3" ${s(3)}/><path d="M23 42 H101" ${s(2.4)} fill="none"/>` +
      `<rect x="28" y="28" width="30" height="9" rx="4" fill="#bfe1f8" ${s(1.8)}/><circle cx="74" cy="32.5" r="4.4" fill="#ffd45e" ${s(1.8)}/><circle cx="89" cy="32.5" r="3" fill="#a5d98c" ${s(1.6)}/>` +
      `<circle cx="62" cy="78" r="28" fill="#e7b57e" ${s(3)}/><circle cx="62" cy="78" r="20" fill="#9ccdf2" ${s(2.4)}/>` +
      `<clipPath id="${cw}"><circle cx="62" cy="78" r="20"/></clipPath><g clip-path="url(#${cw})"><g class="drum"><circle cx="62" cy="78" r="20" fill="none"/><g transform="translate(60 74) rotate(-24)">${sock(0, 0, 30, { pair: PAIRS[3], mood: "happy" }).replace(/stroke-width="([\d.]+)"/g, (m, v) => `stroke-width="${(v * 1.5).toFixed(2)}"`)}</g></g></g>` +
      `<path d="M42.5 82 C47 76 52 84 57 78 C62 72 67 82 72 77 C76 73 79 78 81.5 80 A20 20 0 0 1 42.5 82 Z" fill="#6fa8de"/>` +
      `<circle cx="48" cy="86" r="3.6" fill="#f8fcfa" ${s(1.3)}/><circle cx="76" cy="88" r="2.8" fill="#f8fcfa" ${s(1.1)}/>` +
      `<path d="M49 66 C52 62.5 56 61 60 61" fill="none" stroke="#fffdf6" stroke-width="2.6" stroke-linecap="round"/>`;
    // the wicker basket with two odd socks
    g += `<g transform="translate(150 66) rotate(-18)">${sock(0, 0, 40, { pair: PAIRS[4], mood: "idle" })}</g><g transform="translate(190 62) rotate(14)">${sock(0, 0, 40, { pair: PAIRS[0], mood: "happy", flip: true })}</g>`;
    g += `<path d="M126 78 H224 L214 116 H136 Z" fill="${P.basket}" ${s(3)}/>`;
    let weave = "";
    for (let i = 0; i < 8; i++) weave += `M${(134 + i * 11.5).toFixed(1)} 84 V110 `;
    g += `<path d="${weave}" stroke="${P.basketDark}" stroke-width="2.2" stroke-linecap="round"/><path d="M131 92 H219 M133.5 102 H216.5" stroke="${P.basketDark}" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="6 5"/>`;
    g += `<rect x="120" y="72" width="110" height="11" rx="5.5" fill="${P.basketDark}" ${s(3)}/>`;
    // folded towels, stacked
    const towel = (y, w, c, d) => `<rect x="${310 - w / 2}" y="${y}" width="${w}" height="17" rx="7" fill="${c}" ${s(2.6)}/><path d="M${310 - w / 2 + 10} ${y + 17} V${y + 5} C${310 - w / 2 + 10} ${y + 2} ${310 - w / 2 + 13} ${y} ${310 - w / 2 + 16} ${y}" fill="none" stroke="${d}" stroke-width="2"/><path d="M${310 + w / 2 - 16} ${y + 12.5} H${310 + w / 2 - 6}" stroke="${d}" stroke-width="2" stroke-linecap="round"/>`;
    g += towel(99, 92, "#ffd0dc", "#f2a2b6") + towel(82, 86, "#c9ecd7", "#91cfa9") + towel(65, 80, "#fff1c2", "#eccf78");
    g += `<path d="M300 58 C300 52 306 50 310 54 C314 50 320 52 320 58 C320 62 313 64 310 66 C307 64 300 62 300 58 Z" fill="#ff9fb8" ${s(2)}/>`;
    return g;
  }
  // ---------- the laundry room behind everything (glow-up 4, 2026-12-29) ----------
  // A flat sea-glass wall with a panelled wainscot, a skirting board and a honey plank floor, plus soap bubbles
  // placed at runtime only in open wall (never behind a button, chip, the board or Tumble's tip).
  //   room(w, h, floorTop, holes, o)  holes: [[x, y, w, h], ...] screen rects to keep clear; o.corner: [x, y, w, h]
  const ROOM = { wall: "#e2efe8", wain: "#cde3d8", panel: "#d8eadf", rail: "#f6e6c8", railDark: "#e2c79c", floor: "#e6b67c", floorDark: "#d29c5e", floorLight: "#f0c991" };
  function bubble(x, y, r) {
    let g = `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="#f8fcfa" ${s(r > 7 ? 2 : 1.6)}/>`;
    if (r > 4.5) g += `<path d="M${(x - r * 0.5).toFixed(1)} ${(y - r * 0.08).toFixed(1)} q${(r * 0.08).toFixed(1)} ${(-r * 0.42).toFixed(1)} ${(r * 0.46).toFixed(1)} ${(-r * 0.46).toFixed(1)}" fill="none" stroke="#a9d3ea" stroke-width="${r > 8 ? 2 : 1.5}" stroke-linecap="round"/>`;
    return g;
  }
  // a little wall shelf, 140 x 58 from its top-left: a box of soap flakes, a fabric-softener jug and the house fern
  // (props.js) on a honey plank with two brackets. Drawn at room() time, only where it fits in open wall.
  const SHELF_W = 140, SHELF_H = 58;
  function shelf(x, y, k = 1) {
    let g = `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${k})">`;
    // brackets, then the plank
    g += `<path d="M22 44 V54 Q22 58 26 58 H30 Z M118 44 V54 Q118 58 114 58 H110 Z" fill="${P.basketDark}" ${s(2)}/>`;
    g += `<rect x="4" y="42" width="132" height="8" rx="3" fill="${P.wood}" ${s(2.4)}/><path d="M8 44.6 H132" stroke="${P.woodLight}" stroke-width="1.4"/>`;
    // soap flakes: a box with a blue band and a drawn bubble badge
    g += `<rect x="12" y="14" width="30" height="28" rx="3" fill="#ffd0dc" ${s(2.2)}/><path d="M12.5 20 H41.5" stroke="${O}" stroke-width="1.6"/><rect x="13" y="26" width="28" height="9" fill="#9ccdf2"/><path d="M12.5 26 H41.5 M12.5 35 H41.5" stroke="${O}" stroke-width="1.4"/>` +
      `<circle cx="27" cy="30.5" r="3.2" fill="#f8fcfa" ${s(1.2)}/><circle cx="33.4" cy="29" r="1.8" fill="#f8fcfa" ${s(1)}/><path d="M14 14 L19 9 H35 L40 14" fill="#f2a2b6" ${s(2)}/>`;
    // the softener jug: mint, a cap and a handle loop, a cream label with a heart
    g += `<path d="M54 42 V22 C54 18 57 16 60 15 H70 C73 16 76 18 76 22 V42 Z" fill="#a5d98c" ${s(2.2)}/><path d="M71 20 C79 20 80 32 74 33" fill="none" ${s(2.2)}/>` +
      `<rect x="60" y="8" width="10" height="7" rx="2" fill="#6fb9ec" ${s(1.8)}/><rect x="57" y="25" width="15" height="12" rx="3" fill="#fffaf3" ${s(1.4)}/>` +
      `<path d="M64.5 34 C61 31.6 59.6 30 60.8 28.6 C61.8 27.5 63.4 27.9 64.5 29.4 C65.6 27.9 67.2 27.5 68.2 28.6 C69.4 30 68 31.6 64.5 34 Z" fill="#ff9fb8"/>`;
    // the house fern
    if (window.HOUSE_PROPS && HOUSE_PROPS.names().includes("fern-pot")) g += HOUSE_PROPS.svg("fern-pot", { x: 108, y: 42, size: 44 });
    return g + `</g>`;
  }
  function room(w, h, floorTop, holes = [], o = {}) {
    const R = ROOM, ft = Math.round(Math.min(h - 12, Math.max(h * 0.3, floorTop))), wt = Math.round(Math.min(ft, Math.max(o.wainTop || 0, ft - (o.wain || 64))));
    let g = `<rect width="${w}" height="${h}" fill="${R.wall}"/>`;
    // glow-up (2026-12-31): a calm sprig print on the sea-glass wall, low contrast, never stripes
    g += `<g class="paper">`;
    for (let y = 22, r = 0; y < h; y += 58, r++) for (let x = (r % 2) * 38 + 14; x < w + 20; x += 76)
      g += `<g transform="translate(${x} ${y}) rotate(${r % 2 ? 18 : -14})"><path d="M0 6 Q0 0 2 -5" fill="none" stroke="#c4dfcf" stroke-width="1.3" stroke-linecap="round"/><ellipse cx="-2.6" cy="0" rx="2.6" ry="1.4" transform="rotate(-30 -2.6 0)" fill="#cfe7d9"/><ellipse cx="3.4" cy="-2" rx="2.6" ry="1.4" transform="rotate(30 3.4 -2)" fill="#cfe7d9"/><circle cx="2" cy="-6" r="1.9" fill="#f6dfe6"/></g>`;
    g += `</g>`;
    // the wainscot: a band of raised panels under a cream chair rail
    if (ft - wt >= 14) g += `<rect x="-4" y="${wt}" width="${w + 8}" height="${ft - wt}" fill="${R.wain}"/>`;
    const pw = 78, np = Math.max(1, Math.round(w / pw)), step = w / np;
    if (ft - wt >= 44) for (let i = 0; i < np; i++) g += `<rect x="${(i * step + 9).toFixed(1)}" y="${wt + 14}" width="${(step - 18).toFixed(1)}" height="${Math.max(8, ft - wt - 30)}" rx="6" fill="${R.panel}" stroke="#b5d2c4" stroke-width="2"/>`;
    if (ft - wt >= 14) g += `<rect x="-4" y="${wt - 3}" width="${w + 8}" height="9" rx="3" fill="${R.rail}" ${s(2.4)}/><path d="M0 ${wt + 3.6} H${w}" stroke="${R.railDark}" stroke-width="1.6"/>`;
    // skirting board, then the floor: three long planks with staggered joints and a few knots
    g += `<rect x="-4" y="${ft - 10}" width="${w + 8}" height="12" fill="${R.rail}" ${s(2.4)}/>`;
    g += `<rect x="-4" y="${ft + 2}" width="${w + 8}" height="${Math.max(0, h - ft + 4)}" fill="${R.floor}" ${s(2.4)}/>`;
    const fh = h - ft - 2, rows = Math.max(1, Math.min(4, Math.round(fh / 30))), rh = fh / rows;
    for (let r = 0; r < rows; r++) {
      const y = ft + 2 + r * rh;
      if (r) g += `<path d="M0 ${y.toFixed(1)} H${w}" stroke="${R.floorDark}" stroke-width="2"/>`;
      g += `<path d="M0 ${(y + 3).toFixed(1)} H${w}" stroke="${R.floorLight}" stroke-width="1.6" opacity="${r ? 1 : 0}"/>`;
      for (let x = (r % 2 ? 70 : 150); x < w; x += 190) g += `<path d="M${x} ${y.toFixed(1)} V${(y + rh).toFixed(1)}" stroke="${R.floorDark}" stroke-width="2"/>`;
      for (let x = (r % 2 ? 128 : 40); x < w; x += 260) g += `<ellipse cx="${x}" cy="${(y + rh / 2).toFixed(1)}" rx="5" ry="2.2" fill="none" stroke="${R.floorDark}" stroke-width="1.6"/>`;
    }
    // the wall shelf, in the roomiest open spot of the wall (more than 12 px clear of everything), if there is one
    const clear = (x, y, bw, bh) => Math.min(x, w - x - bw, y, wt - 6 - y - bh, ...holes.map(([hx, hy, hw, hh]) => Math.max(hx - (x + bw), x - (hx + hw), hy - (y + bh), y - (hy + hh))));
    let best = null; const sk = w < 500 ? 0.84 : 1, SW = SHELF_W * sk, SH = SHELF_H * sk;   // a little smaller on phones
    if (o.shelf !== false) for (let y = 4; y + SH < wt - 6; y += 2) for (let x = 4; x + SW < w - 4; x += 6) {
      const c = Math.min(clear(x, y, SW, SH), 40), score = c * 4 - Math.abs(x + SW / 2 - w * 0.5) * 0.05;
      if (c >= 14 && y < h * 0.55 && (!best || score > best[2])) best = [x, y, score];   // high on the wall, never down by the tip
    }
    g += `<g class="decor">`;
    if (best) { g += shelf(best[0], best[1], sk); holes = holes.concat([[best[0], best[1], SW, SH]]); }
    // soap bubbles in the open wall: a few small clusters (one big bubble, one or two little ones), seeded so they
    // never jump about between redraws
    let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const keep = holes.map(([x, y, hw, hh]) => [x - 10, y - 10, x + hw + 10, y + hh + 10]);
    const free = (x, y, r) => y - r > 4 && y + r < wt - 10 && x - r > 4 && x + r < w - 4 && !keep.some(([a, b, c, d]) => x + r > a && x - r < c && y + r > b && y - r < d);
    const placed = [], want = !best ? 0 : o.bubbles != null ? o.bubbles : 3,   // the bubbles only ever keep the shelf company
      near = best ? [best[0] + SW / 2, best[1] + SH / 2] : null;
    for (let t = 0; t < 900 && placed.length < want; t++) {
      const r = 11 + rnd() * 6, x = rnd() * w, y = rnd() * wt;
      const kids = [[x + r + 8, y + r * 0.7, r * 0.45], [x - r * 0.6, y + r + 7, r * 0.32]].slice(0, 1 + (t % 2));
      if (!free(x, y, r) || kids.some(([a, b, c]) => !free(a, b, c))) continue;
      if (near && Math.hypot(x - near[0], (y - near[1]) * 1.6) > 260) continue;
      if (placed.some(([px, py]) => Math.hypot(px - x, py - y) < 84)) continue;
      placed.push([x, y, r, kids]);
    }
    placed.forEach(([x, y, r, kids]) => { g += bubble(x, y, r) + kids.map(([a, b, c]) => bubble(a, b, c)).join(""); });
    g += `</g>`;
    if (o.corner) { const [cx, cy, cw, chh] = o.corner, k = Math.min(cw / 390, chh / 120); g += `<g transform="translate(${(cx + (cw - 390 * k) / 2).toFixed(1)} ${(cy + chh - 120 * k).toFixed(1)}) scale(${k.toFixed(3)})">${corner()}</g>`; }
    return g + rug(w, h, ft);
  }
  // a braided rug on the floor (glow-up 2026-12-31): concentric braids, lit from the window side
  function rug(w, h, ft) {
    if (h - ft <= 50) return "";
    const f = (v) => +v.toFixed(2), cy = ft + (h - ft) * 0.56, rx = Math.min(w * .44, 200), ry = Math.max(16, (h - ft) * .3);
    let g = `<ellipse cx="${w / 2}" cy="${f(cy + 3)}" rx="${f(rx + 3)}" ry="${f(ry + 2)}" fill="${O}" opacity=".12"/>`;
    [["#f2b8c6", "#e595a9"], ["#fff1d2", "#f0d8a8"], ["#b9dfe9", "#94c6d6"], ["#ffd98a", "#eab95c"], ["#f2b8c6", "#e595a9"]].forEach(([c, d], k) => {
      const kx = rx - k * (rx * .17), ky = ry - k * (ry * .19);
      if (kx < 10 || ky < 4) return;
      g += `<ellipse cx="${w / 2}" cy="${f(cy)}" rx="${f(kx)}" ry="${f(ky)}" fill="${c}" ${s(k ? 1.2 : 2)}/>`;
      const N = Math.round(kx / 7);
      let br = "";
      for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, px = w / 2 + Math.cos(a) * (kx - 3.5), py = cy + Math.sin(a) * (ky - 2.6); br += `M${f(px - 1.6)} ${f(py - 1.2)} L${f(px + 1.6)} ${f(py + 1.2)} `; }
      g += `<path d="${br}" stroke="${d}" stroke-width="1.6" stroke-linecap="round"/>`;
    });
    g += `<path d="M${f(w / 2 - rx * .8)} ${f(cy - ry * .55)} Q${f(w / 2 - rx * .3)} ${f(cy - ry * 1.02)} ${f(w / 2 + rx * .2)} ${f(cy - ry * .98)}" fill="none" stroke="#fffaf0" stroke-width="2" stroke-linecap="round" opacity=".8"/>`;
    return g;
  }
  function basket(cx, by, w) {
    const h = w * 0.5;
    return `<path d="M${cx - w / 2} ${by - h} H${cx + w / 2} L${cx + w / 2 - 14} ${by} H${cx - w / 2 + 14} Z" fill="${P.basket}" ${s(4)}/>
      <path d="M${cx - w / 2 + 6} ${by - h * 0.62} H${cx + w / 2 - 6} M${cx - w / 2 + 10} ${by - h * 0.3} H${cx + w / 2 - 10}" stroke="${P.basketDark}" stroke-width="4"/>
      <path d="M${cx - w / 2 - 6} ${by - h - 8} H${cx + w / 2 + 6} C${cx + w / 2 + 10} ${by - h - 8} ${cx + w / 2 + 10} ${by - h + 4} ${cx + w / 2 + 6} ${by - h + 4} H${cx - w / 2 - 6} C${cx - w / 2 - 10} ${by - h + 4} ${cx - w / 2 - 10} ${by - h - 8} ${cx - w / 2 - 6} ${by - h - 8} Z" fill="${P.basketDark}" ${s(4)}/>`;
  }

  return { O, CH, P, PAIRS, LONE, DRAWERS, s, sock, peg, tumble, board, clothesline, basket, corner, room, bubble, shelf, ROOM };
})();
