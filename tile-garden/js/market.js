// Flea Market's own art (2027-01-02): the price-tagged boxes, the evening market behind the board, the lamps for the
// win, and the small icons. What's IN the boxes lives in finds.js. js/art.js is the old Tile Garden art: this game no
// longer loads it, but the racer's flower-bed tie-in and the dress-up build still do, so it stays in the folder.
window.MARKET = (() => {
  const O = "#7a4e32", INK = "#5a3e2a";
  const f1 = n => Math.round(n * 10) / 10;
  const ol = (w = 2) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const prop = (name, o) => (window.HOUSE_PROPS ? HOUSE_PROPS.svg(name, o) : "");
  // a flat shade of a colour: k < 0 towards a warm dark, k > 0 towards cream
  function shade(hex, k) {
    const a = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)), b = k < 0 ? [74, 44, 48] : [255, 248, 232], t = Math.abs(k);
    return "#" + a.map((v, i) => Math.round(v + (b[i] - v) * t).toString(16).padStart(2, "0")).join("");
  }

  // ---------- the boxes ----------
  // box face size in board units; boxes stack up by DEPTH and only a little to the left (DX) per layer, so a raised box
  // hides as little as it can of the free box beside it
  const TW = 40, TH = 50, DEPTH = 6, DX = 3.4, R = 4.5;
  // one box, its lid's top-left at 0,0: two sides you can see (right, then a darker front), the lid in the find's own
  // colour, the find itself, and a paper price tag tied to the top edge (the strip above the find is the tag's own)
  function box(find) {
    const d = DEPTH, e = DX, bg = find.bg, r = shade(bg, -0.3), f = shade(bg, -0.46);
    return `<path d="M${TW - 3},1 L${TW + e - 1.5},${d + 1} Q${TW + e},${d + 2} ${TW + e},${d + 4} V${TH + d - 4} Q${TW + e},${TH + d} ${TW + e - 4},${TH + d} H${e + 4} Q${e + 2},${TH + d} ${e + 1},${TH + d - 1.5} L1,${TH - 3} Z" fill="${r}" ${ol(2)}/>` +
      `<path d="M2,${TH - 2} H${TW - 2} L${TW + e - 1.8},${TH + d - 1.4} Q${TW + e - 2.4},${TH + d - 1} ${TW + e - 4},${TH + d - 1} H${e + 4} Z" fill="${f}"/>` +
      `<path d="M${TW - 1.5},${TH - 1.5} L${TW + e - 1.4},${TH + d - 1.6}" ${ol(1.3)}/>` +
      `<rect width="${TW}" height="${TH}" rx="${R}" fill="${bg}" ${ol(2)}/>` +
      `<g transform="translate(1.6,11.9) scale(.767)">${find.svg}</g>` + TAG;
  }
  const TAG = `<path d="M17.5,.6 C15.5,4 18,7.2 22,6.8" fill="none" ${ol(1.1)}/>` +
    `<path d="M20,6.8 L23.4,2.9 H35.6 Q36.8,2.9 36.8,4.1 V9.5 Q36.8,10.7 35.6,10.7 H23.4 Z" fill="#fff6e2" ${ol(1.3)}/>` +
    `<circle cx="23.6" cy="6.8" r="1" fill="${O}"/><path d="M27.2,5.5 H33.8 M27.2,8.1 H31.6" fill="none" stroke="#c8614d" stroke-width="1.2" stroke-linecap="round"/>`;

  // ---------- the evening market ----------
  const C = {
    sky: ["#8f88b8", "#c99fb0", "#f2bd9a", "#f9d6a4"],
    far: ["#b184a0", "#a67a99", "#c39098"],
    awn: "#c8614d", awnL: "#d67a62", awnD: "#a84c40", trim: "#f4d9a4",
    cloth: "#7187b3", clothD: "#5d719c", clothL: "#8499c2",
    wall: "#dfa868", wallD: "#c98f52", glow1: "#edbf7f", glow2: "#f6d196",
    wood: "#a8743f", woodL: "#c48e58", woodD: "#8a5a3a",
    ground: "#c9a27e", groundD: "#b48b68", groundL: "#dbb994",
    bunt: ["#e07a66", "#f2c04e", "#7fb0cf", "#9cb86a", "#b99ad0", "#ee9f4c"],
  };
  // a far tent: a soft silhouette with a lamp-lit opening, no brown outline (it's a long way off)
  function farTent(x, y, w, h, c, lit = 1) {
    return `<path d="M${x},${y - h} Q${x + w * 0.2},${y - h * 0.62} ${x + w / 2},${y - h * 0.5} L${x + w * 0.44},${y} H${x - w * 0.44} L${x - w / 2},${y - h * 0.5} Q${x - w * 0.2},${y - h * 0.62} ${x},${y - h} Z" fill="${c}"/>` +
      `<path d="M${x},${y - h - 7} V${y - h + 1}" stroke="${c}" stroke-width="1.6"/><path d="M${x},${y - h - 7} l8,2.4 l-8,2.4 Z" fill="#f2c98e"/>` +
      (lit ? `<path d="M${x},${y - h * 0.5} Q${x - w * 0.05},${y - h * 0.2} ${x - w * 0.17},${y} H${x + w * 0.17} Q${x + w * 0.05},${y - h * 0.2} ${x},${y - h * 0.5} Z" fill="#fbdc96"/>` : "");
  }
  // a far stall: a solid awning on two thin posts, a lit counter under it
  function farStall(x, y, w, h, c) {
    const n = Math.max(3, Math.round(w / 9)), s = w / n;
    return `<rect x="${x - w / 2 + 3}" y="${y - h + 8}" width="${w - 6}" height="${h - 8}" fill="#f6cf94"/><path d="M${x - w / 2 + 3},${y} V${y - h + 6} M${x + w / 2 - 3},${y} V${y - h + 6}" stroke="${C.far[1]}" stroke-width="2"/>` +
      `<path d="M${x - w / 2 + 5},${y - h} H${x + w / 2 - 5} L${x + w / 2},${y - h + 10} ${Array.from({ length: n }, () => `q${-s / 2},5 ${-s},0`).join(" ")} Z" fill="${c}"/>` +
      `<rect x="${x - w / 2 + 2}" y="${y - h * 0.36}" width="${w - 4}" height="${h * 0.36}" fill="${C.far[1]}"/>`;
  }
  // The whole backdrop, W x H in CSS pixels, drawn round the page's own lines (game.js measures them):
  //   sky0..awn0  the evening sky and the far stalls     awn0..awn1  our stall's canvas roof, with the pickers on it
  //   awn1..counter  the stall, lit warm inside: boards at the back, a cloth laid out, a wooden post at each side
  //   counter..edge  the stall's front, draped in blue, with the buttons on it      edge..H  the ground before it
  // L.things = [x0, x1, y, size]: where the bric-a-brac stands (on the counter at the left on wide screens)
  const pool = (x, y, rx, ry, c) => `<path d="M${f1(x - rx)},${y} A${f1(rx)},${f1(ry)} 0 0 0 ${f1(x + rx)},${y} Z" fill="${c}"/>`;   // light falling from a line: a half ellipse
  function scene(W, H, L) {
    const { awn0, awn1, counter, edge, things, posts, glow } = L;
    let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true">`;
    s += `<defs><linearGradient id="mk-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.sky[0]}"/><stop offset=".45" stop-color="${C.sky[1]}"/><stop offset=".8" stop-color="${C.sky[2]}"/><stop offset="1" stop-color="${C.sky[3]}"/></linearGradient></defs>`;
    s += `<rect width="${W}" height="${awn0 + 12}" fill="url(#mk-sky)"/>`;
    // the far market: a low skyline of stalls and tents, the biggest tent lit from inside
    const u = Math.max(0.75, Math.min(1.5, awn0 / 120)), n = Math.ceil(W / (92 * u)) + 1;
    for (let i = 0; i < n; i++) {
      const x = (i + 0.1) * 92 * u;
      s += i % 3 === 1 ? farTent(x, awn0 + 4, 84 * u, 62 * u, C.far[0]) : farStall(x, awn0 + 4, 62 * u, (30 + (i % 2) * 8) * u, [C.far[2], C.far[0]][i % 2]);
    }
    // inside the stall: warm lamplit boards (wide planks lying flat, close in tone, so the boxes stay the busy part)
    s += `<rect y="${awn1 - 14}" width="${W}" height="${counter - awn1 + 20}" fill="${C.wall}"/>`;
    let gaps = "", nails = ""; const ph = Math.max(44, (counter - awn1) / Math.round((counter - awn1) / 62));
    for (let y = awn1 + ph, j = 0; y < counter - 14; y += ph, j++) { gaps += `M0,${f1(y)} H${W} `; for (const x of posts) nails += `<circle cx="${f1(x + (x > W / 2 ? -16 : 16))}" cy="${f1(y - ph / 2)}" r="1.300"/>`; }
    s += `<path d="${gaps}" stroke="${C.wallD}" stroke-width="1.6"/><g fill="${C.wallD}">${nails}</g>`;
    // the lamplight: two flat steps of brighter wall under the string of bulbs
    const [g0, g1, gk] = glow, gm = (g0 + g1) / 2, gw = g1 - g0, gh = counter - awn1;
    s += `${pool(gm, awn1 - 6, gw * 0.56, gh * 0.9, C.glow1)}${pool(gm, awn1 - 6, gw * 0.46, gh * 0.52, C.glow2)}`;
    s += `<rect y="${awn1 - 14}" width="${W}" height="${26}" fill="${C.awnD}" opacity=".28"/>`;
    // the posts, and the counter with its front draped in blue
    const pw = gk > 1 ? 16 : 9;
    for (const x of posts) s += `<rect x="${f1(x - pw / 2)}" y="${awn1 - 12}" width="${pw}" height="${counter - awn1 + 16}" fill="${C.woodL}" ${ol(1.8)}/><rect x="${f1(x + pw / 2 - pw * 0.36)}" y="${awn1 - 11}" width="${f1(pw * 0.36 - 1)}" height="${counter - awn1 + 14}" fill="${C.wood}"/>`;
    s += `<rect y="${counter + 8}" width="${W}" height="${(edge || H) - counter}" fill="${C.cloth}"/><rect y="${counter + 12}" width="${W}" height="8" fill="${C.clothD}"/>`;
    let st = "";
    for (let y = counter + 40, j = 0; y < (edge || H) - 10; y += 34, j++) for (let x = (j % 2 ? 23 : 0) + 12; x < W; x += 46) st += `M${x - 3},${y} h6 M${x},${y - 3} v6 `;
    s += `<path d="${st}" stroke="${C.clothL}" stroke-width="1.5" stroke-linecap="round"/>`;
    s += `<rect x="-4" y="${counter}" width="${W + 8}" height="13" fill="${C.woodL}" ${ol(2)}/><rect x="0" y="${counter + 8.500}" width="${W}" height="3.500" fill="${C.wood}"/>`;
    let grain = ""; for (let x = 20, i = 0; x < W; x += 74, i++) grain += `M${x},${counter + 4 + (i % 2) * 2} h${30 + (i % 3) * 8} `;
    s += `<path d="${grain}" stroke="${C.wood}" stroke-width="1.2" stroke-linecap="round"/>`;
    // the canvas roof: one solid colour, a light ridge, panel seams, then a scalloped edge with cream piping
    const sw = W / Math.round(W / 34), m = Math.round(W / sw);
    s += `<path d="M-4,${awn0} H${W + 4} V${awn1 - 8} H-4 Z" fill="${C.awn}" ${ol(2.2)}/><rect y="${awn0 + 1}" width="${W}" height="6" fill="${C.awnL}"/>`;
    let seams = ""; for (let i = 3; i < m; i += 3) seams += `M${f1(i * sw)},${awn0 + 8} V${awn1 - 12} `;
    s += `<path d="${seams}" stroke="${C.awnD}" stroke-width="1.3" opacity=".55"/>`;
    s += `<path d="M0,${awn1 - 10} H${W} V${awn1 - 2} ${Array.from({ length: m }, () => `q${f1(-sw / 2)},${17} ${f1(-sw)},0`).join(" ")} Z" fill="${C.awnD}" ${ol(2)}/>`;
    s += `<path d="M0,${awn1 - 10} H${W}" stroke="${C.trim}" stroke-width="3.4"/><path d="M0,${awn1 - 12} H${W} M0,${awn1 - 8} H${W}" stroke="${O}" stroke-width="1.2"/>`;
    if (edge) {   // the table's front: a hemmed cloth hanging over the edge, then the trodden ground
      const gy = H - Math.max(22, Math.min(40, (H - edge) * 0.26));
      s += `<rect y="${edge}" width="${W}" height="${H - edge}" fill="${C.clothD}"/>`;
      let folds = ""; for (let x = 26; x < W; x += 58) folds += `M${x},${edge + 12} Q${x + 3},${(edge + gy) / 2} ${x - 2},${gy - 7} `;
      s += `<path d="${folds}" stroke="#51648d" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
      s += `<path d="M0,${edge} H${W}" stroke="${O}" stroke-width="2"/><rect y="${edge + 1}" width="${W}" height="6" fill="${C.clothL}"/><path d="M0,${edge + 7.5} H${W}" stroke="#51648d" stroke-width="1.4"/>`;
      s += `<path d="M0,${gy - 8} H${W}" stroke="${C.trim}" stroke-width="3"/>`;
      s += `<rect y="${gy}" width="${W}" height="${H - gy}" fill="${C.ground}"/><path d="M0,${gy} H${W}" stroke="${O}" stroke-width="2"/>`;
      let peb = ""; for (let x = 8, i = 0; x < W; x += 21, i++) peb += `<ellipse cx="${x + (i % 3) * 4}" cy="${gy + 7 + (i * 7) % Math.max(8, H - gy - 10)}" rx="${4 + (i % 2) * 2}" ry="2" fill="${i % 2 ? C.groundD : C.groundL}"/>`;
      s += peb;
    }
    if (things) s += bricabrac(...things);
    return s + `</svg>`;
  }

  // ---------- bric-a-brac: a row of market things standing on one line, as many as fit ----------
  // each draws with its base at 0,0; w is its width at size 1
  const shadow = w => `<ellipse cx="0" cy="1" rx="${w / 2}" ry="3" fill="${INK}" opacity=".18"/>`;
  const THINGS = {
    records: { w: 62, draw: () => {   // a slatted crate of records, one pulled up for a look
      let s = shadow(66);
      s += `<circle cx="9" cy="-36" r="15" fill="#4a4150" ${ol(2)}/><circle cx="9" cy="-36" r="10" fill="none" stroke="#8d8396" stroke-width="1.1"/><circle cx="9" cy="-36" r="5" fill="#f2c04e" ${ol(1.3)}/>`;
      const cov = ["#e07a66", "#f2c04e", "#7fb0cf", "#b99ad0", "#ee9f4c", "#9cb86a"];
      cov.forEach((c, i) => { s += `<path d="M${-26 + i * 9},-8 L${-24 + i * 9},${-34 + (i % 3) * 2} h8 L${-17 + i * 9},-8 Z" fill="${c}" ${ol(1.5)}/>`; });
      s += `<rect x="-30" y="-25" width="60" height="25" rx="2" fill="${C.woodD}" ${ol(2)}/>`;
      for (const y of [-24, -12]) s += `<rect x="-30" y="${y}" width="60" height="10" rx="1.5" fill="${C.woodL}" ${ol(1.6)}/><path d="M-20,${y + 6.5} H2 M10,${y + 4} H20" stroke="${C.wood}" stroke-width="1.1"/>`;
      return s + `<g fill="${O}"><circle cx="-26" cy="-19" r="1.1"/><circle cx="26" cy="-19" r="1.1"/><circle cx="-26" cy="-7" r="1.1"/><circle cx="26" cy="-7" r="1.1"/></g>`;
    } },
    cases: { w: 62, draw: () => {   // two travelling cases with straps, a globe on top
      let s = shadow(64);
      const kase = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${c}" ${ol(2)}/><path d="M${x + 1},${y + h * 0.36} H${x + w - 1}" stroke="${O}" stroke-width="1.4"/><rect x="${x + 1.2}" y="${y + h - 5}" width="${w - 2.4}" height="3.8" fill="${shade(c, -0.2)}"/>` +
        [0.2, 0.72].map(k => `<rect x="${f1(x + w * k)}" y="${y}" width="5" height="${h}" fill="#8a5a3a" ${ol(1.2)}/><rect x="${f1(x + w * k - 1)}" y="${f1(y + h * 0.36 - 2)}" width="7" height="5" rx="1" fill="#f2c04e" ${ol(1)}/>`).join("");
      s += kase(-30, -24, 60, 24, "#c9774f") + kase(-24, -42, 50, 18, "#6f9ab8");
      s += `<path d="M-8,-44 h16 l-3,-4 h-10 Z" fill="${C.wood}" ${ol(1.5)}/><path d="M12,-74 A16,16 0 0 1 2,-49" fill="none" stroke="${O}" stroke-width="4"/><path d="M12,-74 A16,16 0 0 1 2,-49" fill="none" stroke="#e0bd72" stroke-width="1.6"/>`;
      return s + `<circle cx="0" cy="-62" r="13" fill="#7fb0cf" ${ol(1.9)}/><path d="M-9,-69 q5,-5 9,-3 q1,4 -3,5 q2,5 -3,6 q-5,-2 -3,-8 Z M3,-61 q6,-4 8,0 q-1,7 -6,8 q-3,-3 -2,-8 Z" fill="#9cb86a" stroke="#6e8a48" stroke-width="1"/>`;
    } },
    gramophone: { w: 58, draw: () => {   // a wind-up gramophone on a little stool
      let s = shadow(50);
      s += `<path d="M-17,0 L-13,-20 M17,0 L13,-20" stroke="${O}" stroke-width="6" stroke-linecap="round"/><path d="M-17,0 L-13,-20 M17,0 L13,-20" stroke="${C.wood}" stroke-width="2.6" stroke-linecap="round"/><path d="M-15,-8 H15" ${ol(2)}/>`;
      s += `<rect x="-22" y="-24" width="44" height="5" rx="2" fill="${C.woodL}" ${ol(1.8)}/><rect x="-18" y="-39" width="36" height="15" rx="2" fill="#9e5f3c" ${ol(1.9)}/><rect x="-13" y="-35" width="26" height="7.500" rx="1.5" fill="#b9754a" ${ol(1.1)}/><ellipse cx="0" cy="-40" rx="16" ry="3.4" fill="#4a4150" ${ol(1.6)}/>`;
      s += `<path d="M19,-31 h6 v6" fill="none" ${ol(2)}/><path d="M10,-41 C18,-46 14,-54 6,-58" fill="none" stroke="${O}" stroke-width="5.4" stroke-linecap="round"/><path d="M10,-41 C18,-46 14,-54 6,-58" fill="none" stroke="#e0bd72" stroke-width="2.4" stroke-linecap="round"/>`;
      s += `<path d="M9,-56 C2,-58 -8,-64 -16,-79 C-25,-74 -30,-62 -28,-52 C-16,-56 -4,-54 5,-54 Z" fill="#e8b04c" ${ol(2)}/><path d="M6,-56 C-6,-58 -16,-64 -22,-75 M5,-55 C-8,-57 -20,-58 -29,-57" fill="none" stroke="#c48a2e" stroke-width="1.3"/>`;
      return s + `<ellipse cx="-22.500" cy="-65.500" rx="5" ry="14.500" transform="rotate(25 -22.500 -65.500)" fill="#c9793a" ${ol(1.8)}/>`;
    } },
    frames: { w: 54, draw: () => {   // two old pictures leaning on each other
      let s = shadow(54);
      s += `<g transform="rotate(-5 -12 0)"><rect x="-27" y="-54" width="38" height="54" rx="2" fill="#e0b458" ${ol(2)}/><rect x="-22" y="-49" width="28" height="44" fill="#fbe7c4" ${ol(1.3)}/><path d="M-21.300,-18 q8,-9 14,-3 q6,-7 12.600,-2 V-5.700 H-21.300 Z" fill="#9cb86a"/><circle cx="-2" cy="-38" r="5" fill="#ee9f4c"/></g>`;
      return s + `<g transform="rotate(6 16 0)"><rect x="2" y="-34" width="28" height="34" rx="14" fill="#9e5f3c" ${ol(2)}/><rect x="6.500" y="-29.500" width="19" height="25" rx="9.500" fill="#cfe0ea" ${ol(1.3)}/><path d="M10,-17 v4" stroke="#fffaf0" stroke-width="1.6" stroke-linecap="round"/></g>`;
    } },
    books: { w: 52, draw: () => shadow(52) + `<g transform="translate(0,-2)">${prop("book-row", { x: 0, y: -8, size: 46 })}</g><rect x="-26" y="-14" width="52" height="14" rx="2" fill="${C.woodL}" ${ol(2)}/><path d="M-18,-8 H4 M10,-5 H18" stroke="${C.wood}" stroke-width="1.2"/><g fill="${O}"><circle cx="-22" cy="-7" r="1.1"/><circle cx="22" cy="-7" r="1.1"/></g>` },
    lamp: { w: 46, draw: () => shadow(28) + prop("floor-lamp", { size: 82 }) },
    chair: { w: 64, draw: () => shadow(56) + prop("rocking-chair", { size: 66 }) },
    sewing: { w: 44, draw: () => shadow(42) + prop("sewing-basket", { size: 42 }) },
    plant: { w: 40, draw: () => shadow(28) + prop("pot-plant", { size: 46 }) },
  };
  const LINE = ["records", "lamp", "cases", "gramophone", "books", "chair", "frames", "plant", "sewing"];
  function bricabrac(x0, x1, y, size) {
    const gap = 12, room = (x1 - x0) / size, pick = [];
    let used = -gap;
    for (const id of LINE) { const w = THINGS[id].w; if (used + gap + w > room) continue; pick.push(id); used += gap + w; }
    if (!pick.length) return "";
    const sp = pick.length > 1 ? Math.min(46, (room - used - 12) / pick.length) : 0;   // spread out a little when there's room
    let x = (room - used - sp * (pick.length - 1)) / 2, s = "";
    for (const id of pick) { const w = THINGS[id].w; s += `<g transform="translate(${f1(x0 + (x + w / 2) * size)},${y}) scale(${f1(size * 100) / 100})">${THINGS[id].draw()}</g>`; x += w + gap + sp; }
    return s;
  }

  // ---------- the parts that move: each is its own small layer, so the phone only slides or fades it ----------
  // a string of flags across W, hung between two points (drawn W x 46)
  function bunting(W) {
    const n = Math.max(2, Math.round(W / 190)), span = W / n, per = Math.round(span / 30), sag = 15;
    let cord = `M0,5`, flags = "";
    for (let i = 0; i < n; i++) {
      cord += ` Q${f1((i + 0.5) * span)},${5 + sag * 2} ${f1((i + 1) * span)},5`;
      for (let j = 0; j < per; j++) {
        const t = (j + 0.5) / per, hw = 9 / span, yy = q => 5 + 4 * sag * q * (1 - q), x = (i + t) * span;
        flags += `<path d="M${f1(x - 9)},${f1(yy(t - hw))} L${f1(x + 9)},${f1(yy(t + hw))} L${f1(x)},${f1(yy(t) + 17)} Z" fill="${C.bunt[(i * per + j) % C.bunt.length]}" ${ol(1.6)}/>`;
      }
    }
    return `<svg viewBox="0 0 ${W} 46" width="${W}" height="46"><path d="${cord}" fill="none" ${ol(1.6)}/>${flags}</svg>`;
  }
  // ---------- the win's pieces ----------
  // the string of bulbs under our own stall's roof, W across, in two loops or more; lit = just the lights and their glow
  function bulbString(W, k, lit) {
    const loops = Math.max(2, Math.round(W / (190 * k))), span = W / loops, per = Math.max(3, Math.round(span / (44 * k))), sag = 9 * k, H = Math.round(46 * k);
    let cord = "M0,2", b = "";
    for (let i = 0; i < loops; i++) {
      cord += ` Q${f1((i + 0.5) * span)},${f1(2 + sag * 2)} ${f1((i + 1) * span)},2`;
      for (let j = 0; j < per; j++) { const t = (j + 0.5) / per; b += `<g transform="translate(${f1((i + t) * span)},${f1(2 + 4 * sag * t * (1 - t))}) scale(${f1(k * 10) / 10})">${lit ? bulbOn(["#ffc65c", "#ffd98a"][(i * per + j) % 2]) : bulbOff()}</g>`; }
    }
    return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${lit ? "" : `<path d="${cord}" fill="none" ${ol(1.7)}/>`}${b}</svg>`;
  }
  // the fairy lights along our own stall's roof, lit at the very end
  function roofBulbs(W) {
    const n = Math.round(W / 26), s = W / n;
    let h = "";
    for (let i = 0; i < n; i++) { const x = f1((i + 0.5) * s), c = GLOWS[i % GLOWS.length]; h += `<circle cx="${x}" cy="12" r="10" fill="${c}" opacity=".3"/><circle cx="${x}" cy="12" r="4.6" fill="${shade(c, 0.45)}" ${ol(1.4)}/>`; }
    return `<svg viewBox="0 0 ${W} 24" width="${W}" height="24">${h}</svg>`;
  }
  // a bulb on the string, unlit and lit; hangs from 0,0
  const SOCKET = `<rect x="-2.600" y="-1" width="5.200" height="5" rx="1" fill="#6b4a3a" ${ol(1)}/>`;
  const bulbOff = () => `<path d="M0,4 C6,6 6.500,15 0,16 C-6.500,15 -6,6 0,4 Z" fill="#b9b6c8" ${ol(1.4)}/>` + SOCKET;
  const bulbOn = c => `<circle cx="0" cy="10" r="15" fill="${c}" opacity=".22"/><circle cx="0" cy="10" r="10.500" fill="${c}" opacity=".34"/><path d="M0,4 C6,6 6.500,15 0,16 C-6.500,15 -6,6 0,4 Z" fill="${shade(c, 0.35)}" ${ol(1.4)}/>` + SOCKET;
  // one little stall for a row of the board: awning, posts and counter; x, y = top left, w x h; c = its colour
  function stall(x, y, w, h, c) {
    const n = Math.round(w / 21), s = w / n, d = shade(c, -0.22);
    return `<path d="M${x + 7},${y + 12} V${y + h - 12} M${x + w - 7},${y + 12} V${y + h - 12}" stroke="${O}" stroke-width="6"/><path d="M${x + 7},${y + 12} V${y + h - 12} M${x + w - 7},${y + 12} V${y + h - 12}" stroke="${C.woodL}" stroke-width="2.600"/>` +
      `<rect x="${x + 1}" y="${y + h - 18}" width="${w - 2}" height="17" rx="2.500" fill="${C.wood}" ${ol(2.2)}/><rect x="${x - 2}" y="${y + h - 21}" width="${w + 4}" height="6" rx="2" fill="${C.woodL}" ${ol(1.8)}/><path d="M${x + 12},${y + h - 7} H${x + w * 0.4} M${x + w * 0.55},${y + h - 9} H${x + w - 14}" stroke="${C.woodD}" stroke-width="1.200" stroke-linecap="round"/>` +
      `<path d="M${x + 6},${y} H${x + w - 6} L${x + w},${y + 11} ${Array.from({ length: n }, () => `q${f1(-s / 2)},9 ${f1(-s)},0`).join(" ")} Z" fill="${c}" ${ol(2.200)}/><path d="M${x + 3},${y + 9} H${x + w - 3}" stroke="${d}" stroke-width="2"/>`;
  }
  // what floats up at the win: a little paper lantern, and a spark of light
  const lantern = c => `<path d="M6,4 H14 L16.500,8 V14 L14,17 H6 L3.500,14 V8 Z" fill="${c}" stroke="${O}" stroke-width="1.500" stroke-linejoin="round"/><path d="M8,7.500 H12 V14 H8 Z" fill="#ffeeb0"/><path d="M6.500,3 H13.500 M7,18 H13" stroke="${O}" stroke-width="1.800" stroke-linecap="round"/>`;
  const spark = c => `<path d="M10,2 Q11,9 18,10 Q11,11 10,18 Q9,11 2,10 Q9,9 10,2 Z" fill="${c}" stroke="${O}" stroke-width="1.200" stroke-linejoin="round"/>`;
  const GLOWS = ["#ffc65c", "#ff9a6b", "#ffd98a", "#f4a3b8", "#c9b2f0"];

  // ---------- small UI icons (no emoji anywhere in the game): 24-unit, flat fill, brown outline ----------
  const IL = `stroke="${O}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`;
  const ICONS = {
    shuffle: `<path d="M19 9.500 A7.400 7.400 0 0 0 5.400 8" fill="none" ${IL} stroke-width="2.400"/><path d="M5 14.500 A7.400 7.400 0 0 0 18.600 16" fill="none" ${IL} stroke-width="2.400"/><path d="M19.600 4.600 V9.800 H14.400" fill="none" ${IL} stroke-width="2.400"/><path d="M4.400 19.400 V14.200 H9.600" fill="none" ${IL} stroke-width="2.400"/>`,
    check: `<circle cx="12" cy="12" r="9" fill="#c6dc9a" ${IL}/><path d="M7.800 12.300 L10.900 15.300 L16.400 9.100" fill="none" ${IL} stroke-width="2.400"/>`,
    next: `<path d="M9 5.500 L15.500 12 L9 18.500" fill="none" ${IL} stroke-width="2.600"/>`,
  };
  const icon = name => `<svg class="ic ic-${name}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICONS[name]}</svg>`;
  // the small ornament for the title plate: a price tag on its string
  const ornament = () => `<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg"><path d="M20,1 C12,4 13,10 19,13" fill="none" ${ol(1.800)}/><path d="M12,16 L19,8 L27,15 V36 Q27,38 25,38 H14 Q12,38 12,36 Z" transform="rotate(14 20 22)" fill="#f2c04e" ${ol(2.200)}/><g transform="rotate(14 20 22)"><circle cx="19.500" cy="14.500" r="2" fill="#fffaf0" ${ol(1.400)}/><path d="M16,23 H23 M16,28 H23 M16,33 H20.500" stroke="#c8614d" stroke-width="2" stroke-linecap="round"/></g></svg>`;

  return { O, TW, TH, DEPTH, DX, R, C, GLOWS, shade, box, scene, bunting, bulbOff, bulbOn, stall, bulbString, roofBulbs, lantern, spark, icon, ornament };
})();
