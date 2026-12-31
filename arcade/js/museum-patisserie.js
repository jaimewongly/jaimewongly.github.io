/* Cozy Arcade Museum: the café's patisserie, "Pudding & Co." (Jaime's pick 2026-12-31: option A, the one tall vitrine).
 * Through the café's archway and down the page: Icing on Top's 18 cakes, three to a shelf on an ivory back, each one
 * drawn by Icing on Top's own art (icing-on-top/js/theme.js, cake.js, art.js, loaded here when the café opens). A cake
 * not finished yet stands as a tan silhouette. One room: the café's archway frames the patisserie, no second floor.
 *
 * Collecting: a cake is collected once its flavour has been finished in Icing on Top. The save is icing-on-top-v1:
 * cakes = [flavour ids] (kept by the game from 2026-12-31), plus any finished cake still in games[*] (solved, with
 * its puzzle's flavour), so cakes finished before the list existed count too.
 *
 * Hidden games: while "icing-on-top" is in window.ARCADE_HIDDEN the café shows none of this (the window and the chalk
 * board stay). ?cakes=show shows it anyway, for test pictures.
 *
 * MUSEUM_PAT: on(), got() (a Set of flavour ids), mount(scene) (adds #mu-pat after the café scene and fills the
 * café's archway), unmount(), card(i) ({ name, found, art }), count() ({ got, of }), top() (the cabinet's top on the page).
 * Each cake's drawing: [flavour, cake shape, stencils, the order they go on], made once with
 * ICING.make("petite", "medium", 7 + n * 31, flavour) and kept here, so nothing is generated on the phone. */
(function () {
  const A = window.MUSEUM_ART, KEY = "icing-on-top-v1", INK = "#7a4e32";
  const S = (w) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const DATA = [
    ["mango","round",[{k:"scring",r:91.7,n:24,w:11,c:2},{k:"skyline",r:85.73,yo:-8,c:0},{k:"pearls",r:22.77,n:6,dr:8,rot:37,c:1},{k:"curls",r:50.7,n:7,s:13,rot:13.79,c:3},{k:"nuts",r:82.82,n:14,s:8,c:1}],[0,1,3,2]],
    ["pist","tart",[{k:"wreath",r:68.05,n:12,rot:15.97,c:1},{k:"dots",r:56.03,n:16,d0:4.2,d1:7.14,rot:163.06,c:0},{k:"disc",r:22.58,n:10,c:4},{k:"curls",r:43.6,n:7,s:10.92,rot:4.35,c:3},{k:"pearls",r:72.11,n:13,dr:7.14,rot:6.04,c:0}],[2,3,1,0]],
    ["berry","heart",[{k:"wreath",r:59.78,n:10,rot:25.11,c:0},{k:"dots",r:57.98,n:16,d0:4.4,d1:7.48,rot:212.08,c:1},{k:"flower",r:26.9,n:5,rot:36,c:2},{k:"curls",r:44.9,n:7,s:11.44,rot:2.49,c:4},{k:"disc",r:54.72,n:13,c:2}],[2,1,0,3]],
    ["hazel","round",[{k:"petalring",r:91.94,r0:50,n:11,w:13,rot:0,c:2},{k:"skyline",r:86.53,yo:4,c:0},{k:"rosette",r:33.05,n:6,rot:50.23,c:1},{k:"vine",r:60.68,a0:200,a1:340,n:6,c:4},{k:"curls",r:49.9,n:7,s:13,rot:43.34,c:1}],[3,0,1,2]],
    ["coco","round",[{k:"lace",r:98.6,n:16,holes:true,rot:4.8,c:2},{k:"dots",r:66.3,n:16,d0:5,d1:8.5,rot:270.42,c:3},{k:"rosette",r:35.56,n:6,rot:10.9,c:0},{k:"crescent",x:-27,y:-32.17,r:33.5,rot:50,c:4},{k:"curls",r:50.22,n:7,s:13,rot:2.04,c:2}],[2,1,3,0]],
    ["forest","round",[{k:"wreath",r:80.77,n:12,rot:13.89,c:2},{k:"rosette",r:72.09,n:6,rot:27.34,c:3},{k:"medal",r:33.13,n:10,cut:"heart",rot:0,c:1},{k:"curls",r:49,n:7,s:13,rot:28.52,c:0},{k:"dots",r:65.71,n:16,d0:5,d1:8.5,rot:76.02,c:1}],[0,1,3,2]],
    ["montblanc","round",[{k:"wreath",r:75.85,n:12,rot:22.03,c:3},{k:"curls",r:58.87,n:8,s:14,rot:40.42,c:1},{k:"pearls",r:22.24,n:6,dr:8,rot:18.94,c:0},{k:"ruffles",r:42.91,n:3,rr:19,rot:6.16,c:4},{k:"scring",r:88.75,n:24,w:11,c:4}],[2,3,0,1]],
    ["lemon","tart",[{k:"wreath",r:65.99,n:12,rot:19.58,c:4},{k:"flower",r:51.13,n:5,rot:36,c:1},{k:"pearls",r:18.9,n:6,dr:6.72,rot:50,c:2},{k:"vine",r:49.09,a0:110,a1:250,n:6,c:0},{k:"nuts",r:71.42,n:14,s:6.72,c:0}],[0,3,1,2]],
    ["tatin","tart",[{k:"petalring",r:75.64,r0:42,n:11,w:10.92,rot:0,c:2},{k:"rosette",r:60.97,n:6,rot:6.14,c:1},{k:"disc",r:21.62,n:10,c:0},{k:"curls",r:40.48,n:7,s:10.92,rot:48.61,c:4},{k:"vine",r:51.69,a0:200,a1:340,n:6,c:3}],[1,2,3,0]],
    ["matcha","square",[{k:"wreath",r:68.61,n:12,rot:11.11,c:3},{k:"dots",r:59.65,n:16,d0:4.4,d1:7.48,rot:357.73,c:4},{k:"ruffles",r:0,n:1,rr:20.86,rot:26.57,c:1},{k:"curls",r:44.84,n:7,s:11.44,rot:40.02,c:0},{k:"nuts",r:73.11,n:14,s:7.04,c:4}],[2,3,1,0]],
    ["earlgrey","square",[{k:"wreath",r:71.27,n:12,rot:18.5,c:2},{k:"skyline",r:76.37,yo:3.52,c:1},{k:"medal",r:28.82,n:10,cut:"heart",rot:0,c:4},{k:"ruffles",r:37.68,n:3,rr:16.72,rot:5.03,c:0},{k:"lace",r:53.66,n:12,holes:true,rot:22.16,c:0}],[0,1,3,2]],
    ["apricot","tart",[{k:"lace",r:80.09,n:16,holes:true,rot:2.79,c:3},{k:"skyline",r:72.35,yo:3.36,c:2},{k:"disc",r:21.92,n:10,c:0},{k:"ruffles",r:35.4,n:3,rr:15.96,rot:32.66,c:4},{k:"vine",r:49.17,a0:20,a1:160,n:6,c:4}],[3,0,1,2]],
    ["coffee","square",[{k:"wreath",r:67.19,n:12,rot:29.9,c:0},{k:"skyline",r:76.38,yo:-7.04,c:2},{k:"disc",r:23.53,n:10,c:3},{k:"curls",r:43.52,n:7,s:11.44,rot:36.75,c:4},{k:"lace",r:84.88,n:16,holes:true,rot:25.36,c:4}],[0,1,3,2]],
    ["cassis","heart",[{k:"heartband",c:0},{k:"dots",r:59.06,n:16,d0:4.4,d1:7.48,rot:161.1,c:3},{k:"pearls",r:18.82,n:6,dr:7.04,rot:49.26,c:4},{k:"vine",r:52.87,a0:20,a1:160,n:6,c:1},{k:"lace",r:53.24,n:12,holes:true,rot:17.31,c:1}],[2,1,3,0]],
    ["fig","tart",[{k:"wreath",r:66.85,n:12,rot:2.14,c:3},{k:"curls",r:47.4,n:8,s:11.76,rot:15.42,c:2},{k:"disc",r:22.37,n:10,c:1},{k:"vine",r:51.95,a0:200,a1:340,n:6,c:0},{k:"ruffles",r:36.64,n:3,rr:15.96,rot:5.05,c:4}],[0,3,1,2]],
    ["sesame","round",[{k:"petalring",r:92.34,r0:50,n:11,w:13,rot:0,c:0},{k:"lace",r:60.24,n:12,holes:true,rot:18.52,c:2},{k:"pearls",r:21.75,n:6,dr:8,rot:20.54,c:3},{k:"ruffles",r:40.34,n:3,rr:19,rot:21.25,c:1},{k:"rosette",r:33.52,n:6,rot:34.37,c:0}],[2,3,1,0]],
    ["blueberry","heart",[{k:"heartpearls",r:76.8,n:16,dr:8,c:1},{k:"flower",r:55.52,n:5,rot:0,c:4},{k:"ruffles",r:0,n:1,rr:20.8,rot:26.53,c:2},{k:"curls",r:43.5,n:7,s:11.44,rot:55.55,c:3},{k:"crescent",x:-23.76,y:-28.31,r:30.91,rot:50,c:0}],[0,1,3,2]],
    ["pear","tart",[{k:"petalring",r:77.97,r0:42,n:11,w:10.92,rot:0,c:2},{k:"dots",r:53.52,n:16,d0:4.2,d1:7.14,rot:303.68,c:3},{k:"disc",r:21.34,n:10,c:1},{k:"vine",r:48.54,a0:20,a1:160,n:6,c:0},{k:"border",r:65.29,n:18,c:4}],[3,0,1,2]]
  ];
  const IDS = DATA.map((d) => d[0]);
  const IV = { base: "#f2e7d1", panel: "#f0e4cc", rail: "#f8efdd", shade: "#dccdae", bead: "#e0d0b2" };
  const WAL = { base: "#7e5236", panel: "#8a5c3c", rail: "#9c6c48", shade: "#62402a", grain: "#69432b" };
  const BRASS = "#c49a48", BRASSD = "#a47c34", BRASSL = "#e2c27a", MARBLE = "#f7f1e6", VEIN = "#ddd2c1";
  const WALL = "#f2d9b6", WOOD2 = "#a06d4b", GOLD = "#e0b04a", BACK = "#f6eedd";
  const SERIF = `font-family="Georgia, 'Times New Roman', serif" font-style="italic" font-weight="700"`;
  const f1 = (v) => (Math.round(v * 10) / 10).toString();

  const on = () => !(window.ARCADE_HIDDEN || []).includes("icing-on-top") || /[?&]cakes=show\b/.test(location.search);
  function got() {
    const s = new Set();
    try {
      const v = JSON.parse(localStorage.getItem(KEY) || "null");
      if (v && Array.isArray(v.cakes)) v.cakes.forEach((id) => { if (IDS.includes(id)) s.add(id); });
      if (v && v.games && typeof v.games === "object") Object.keys(v.games).forEach((k) => { const g = v.games[k]; if (g && g.solved === true && g.puzzle && IDS.includes(g.puzzle.fl)) s.add(g.puzzle.fl); });
    } catch (e) { /* no save: nothing yet */ }
    return s;
  }
  const count = () => ({ got: got().size, of: DATA.length });

  // ---------- Icing on Top's own drawings ----------
  // Its art.js is window.ART, the name Cake Stacks' art (the café's cake dome) uses too: the patisserie keeps its own
  // copy and puts back whatever window.ART was, so the dome is never disturbed.
  let IA = null, loading = null;
  function load() {
    if (loading) return loading;
    const add = (src) => new Promise((res, rej) => { const s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
    const V = "?v=20261231cafe";
    loading = (window.ICING_THEME ? Promise.resolve() : add("../icing-on-top/js/theme.js" + V))
      .then(() => (window.ICING ? null : add("../icing-on-top/js/cake.js" + V)))
      .then(() => { const keep = window.ART; return add("../icing-on-top/js/art.js" + V).then(() => { IA = window.ART; window.ART = keep; if (keep === undefined) delete window.ART; }); })
      .catch(() => { IA = null; });
    return loading;
  }
  const puzzle = (i) => { const d = DATA[i]; return { v: 2, fl: d[0], cake: d[1], st: d[2], ans: d[3], size: "petite", diff: "medium" }; };
  const flav = (i) => { try { return window.ICING.flavourOf(puzzle(i)); } catch (e) { return null; } };
  const nameOf = (i) => { const F = flav(i); return F ? F.name : DATA[i][0]; };
  // one finished cake on its stand, with the flavour's finishing toppings (as Icing on Top's win shows it)
  function drawCake(i) {
    const p = puzzle(i), F = flav(i), k = 1.2, D = IA.defs(p);
    let g = `<g transform="translate(150 118)">` + IA.cake3q(p, p.ans, { k, ids: D.ids });
    const tops = (F && F.tops) || [], spots = IA.toppingSpots(p, tops.length);
    g += tops.map((t, n) => [spots[n][0] * k, spots[n][1] * k * IA.SQ, t]).sort((a, b) => a[1] - b[1]).map(([x, y, t]) => `<g transform="translate(${f1(x)} ${f1(y)})">${IA.topping(t)}</g>`).join("") + `</g>`;
    return { defs: D.svg, g };
  }
  const BOX = [];   // each cake's measured box, once
  function box(i) {
    if (BOX[i]) return BOX[i];
    const m = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    m.setAttribute("style", "position:absolute;left:-9999px;top:0;width:300px;height:290px;visibility:hidden"); document.body.appendChild(m);
    const c = drawCake(i); m.innerHTML = c.defs + `<g>${c.g}</g>`;
    let b; try { const r = m.lastChild.getBBox(); b = [r.x - 2, r.y - 2, r.width + 4, r.height + 2]; } catch (e) { b = [10, 10, 280, 250]; }
    m.remove(); if (!(b[2] > 20)) b = [10, 10, 280, 250];
    return (BOX[i] = b);
  }
  // cake i in the box x, y, w, h, its stand's foot on the bottom edge; a cake not finished yet is a flat silhouette
  function place(i, x, y, w, h, found) {
    const c = drawCake(i), b = box(i);
    return `<svg x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" viewBox="${b.map(f1).join(" ")}" preserveAspectRatio="xMidYMax meet" overflow="visible">${c.defs}${found ? c.g : `<g filter="url(#muCakeSil)">${c.g}</g>`}</svg>`;
  }
  function card(i) {
    const found = got().has(IDS[i]);
    let art = ""; try { if (IA) { const c = drawCake(i), b = box(i); art = `<svg viewBox="${b.map(f1).join(" ")}" aria-hidden="true">${c.defs}${c.g}</svg>`; } } catch (e) { art = ""; }
    const F = flav(i), style = F && F.style;
    const fact = found ? ({ glaze: "A mirror glaze poured warm over the cake, set to a shine, then finished with its toppings.", cream: "Smooth iced sides tied with a ribbon of sugar, the top dusted layer by layer.", tart: "A fluted pastry shell baked golden, then dusted through the stencils, layer by layer." }[style] || "Dusted layer by layer through the stencils.")
      : "Finish a cake of this flavour in Icing on Top and it takes its place on the shelf.";
    return { name: found ? nameOf(i) : "Not found yet", found, art, fact, from: "From Icing on Top" };
  }

  // ---------- the room ----------
  const ell = (x0, x1, top, spring, bot) => `M${x0},${bot} V${spring} A${(x1 - x0) / 2},${spring - top} 0 0 1 ${x1},${spring} V${bot} Z`;
  const ARCH = [16, 374, 38, 104];   // the opening: x0, x1, crown, springline
  const archTop = (x) => { const [x0, x1, t, sp] = ARCH, rx = (x1 - x0) / 2, u = (x - (x0 + x1) / 2) / rx; return sp - (sp - t) * Math.sqrt(Math.max(0, 1 - u * u)); };
  const X0 = 34, X1 = 356, GX0 = 48, GX1 = 342, GY0 = 184, RH = 116, ROWS = 6, CW = (GX1 - GX0) / 3, GB = GY0 + ROWS * RH, FY = 984, H = 1040;
  let rs = 1; const rnd = () => { rs = (rs * 9301 + 49297) % 233280; return rs / 233280; };
  // walnut grain: long wavy lines along a piece (dir "v" up and down, "h" across)
  function grain(x, y, w, h, seed, dir) {
    rs = seed * 77 + 13; let d = "";
    const L = dir === "v" ? h : w, T = dir === "v" ? w : h, at = (u, v) => (dir === "v" ? `${f1(x + v)},${f1(y + u)}` : `${f1(x + u)},${f1(y + v)}`);
    // streaks of differing lengths that drift across the board, and now and then a long oval of figure
    for (let v = 2 + rnd() * 3; v < T - 2; v += 3.2 + rnd() * 3.4) {
      let u = rnd() * L * .3;
      while (u < L - 8) { const len = Math.min(L - 2 - u, L * (.22 + rnd() * .4)), a = (rnd() - .5) * 2.6;
        if (rnd() < .16 && T > 10 && v > 3 && v < T - 3) { const r = 1.2 + rnd() * 1.2; d += `M${at(u, v)} C${at(u + len * .3, v - r)} ${at(u + len * .7, v - r)} ${at(u + len, v)} C${at(u + len * .7, v + r)} ${at(u + len * .3, v + r)} ${at(u, v)} `; }
        else d += `M${at(u, v)} C${at(u + len * .35, v + a)} ${at(u + len * .65, v - a)} ${at(u + len, v + a * .4)} `;
        u += len + 6 + rnd() * L * .2; }
    }
    return `<path d="${d}" fill="none" stroke="${WAL.grain}" stroke-width="1.1" stroke-linecap="round"/>`;
  }
  // the cathedral figure of a walnut board (drawer fronts): nested arches rising from the bottom
  const cathedral = (cx, y, w, h) => [0.42, 0.3, 0.18].map((k, n) => `<path d="M${f1(cx - w * k)},${y + h} C${f1(cx - w * k)},${f1(y + h * (.25 + n * .14))} ${f1(cx + w * k)},${f1(y + h * (.25 + n * .14))} ${f1(cx + w * k)},${y + h}" fill="none" stroke="${WAL.grain}" stroke-width="1.1"/>`).join("");
  // an ornate brass door handle: a shaped backplate and a scrolled grip standing off it (sd: which way it bows)
  const handle = (x, y, sd) => `<g transform="translate(${x} ${y}) scale(.86)"><path d="M0,-25 C5,-21 6,-15 4,-11 C7,-6 7,6 4,11 C6,15 5,21 0,25 C-5,21 -6,15 -4,11 C-7,6 -7,-6 -4,-11 C-6,-15 -5,-21 0,-25 Z" fill="${BRASSL}" ${S(1.5)}/>
    <path d="M0,-21 V21" stroke="${BRASS}" stroke-width="1.2"/><path d="M0,-16 C${sd * 9},-13 ${sd * 9},13 0,16" fill="none" stroke="${INK}" stroke-width="5.6" stroke-linecap="round"/><path d="M0,-16 C${sd * 9},-13 ${sd * 9},13 0,16" fill="none" stroke="${BRASS}" stroke-width="3" stroke-linecap="round"/>
    <path d="M${sd * 2.5},-11 C${sd * 6},-7 ${sd * 6.4},-2 ${sd * 6.4},0" fill="none" stroke="${BRASSL}" stroke-width="1.2" stroke-linecap="round"/>
    <circle cx="0" cy="-16" r="3" fill="${BRASSL}" ${S(1.4)}/><circle cx="0" cy="16" r="3" fill="${BRASSL}" ${S(1.4)}/><circle cx="0" cy="0" r="1.6" fill="${BRASSD}"/></g>`;
  // a brass bail pull for a drawer: a scalloped backplate, two posts and the hanging swan-neck bail
  const bail = (x, y) => `<g transform="translate(${x} ${y - 5})"><path d="M-18,-3 C-18,-8 -12,-9 -9,-6 C-6,-10 6,-10 9,-6 C12,-9 18,-8 18,-3 C18,1 13,2 10,0 H-10 C-13,2 -18,1 -18,-3 Z" fill="${BRASSL}" ${S(1.4)}/>
    <path d="M-11,-3 C-13,15 13,15 11,-3" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M-11,-3 C-13,15 13,15 11,-3" fill="none" stroke="${BRASS}" stroke-width="2.6" stroke-linecap="round"/>
    <circle cx="-11" cy="-3" r="2.6" fill="${BRASSL}" ${S(1.3)}/><circle cx="11" cy="-3" r="2.6" fill="${BRASSL}" ${S(1.3)}/><circle cx="0" cy="-5" r="1.5" fill="${BRASSD}"/></g>`;
  const lamp = (x, y0, y1) => `<path d="M${x},${y0} V${y1}" stroke="${INK}" stroke-width="4"/><path d="M${x},${y0} V${y1}" stroke="${BRASS}" stroke-width="2"/>
    <path d="M${x - 17},${y1 + 17} Q${x - 17},${y1} ${x},${y1} Q${x + 17},${y1} ${x + 17},${y1 + 17} Z" fill="${BRASS}" ${S(1.9)}/><path d="M${x - 11},${y1 + 12} q2,-7 9,-9" fill="none" stroke="${BRASSL}" stroke-width="1.8" stroke-linecap="round"/>
    <circle cx="${x}" cy="${y1 + 20}" r="4.4" fill="#fff0c0" ${S(1.3)}/>`;
  function herring(y0, h) {
    let s = `<clipPath id="muPatFloor"><rect x="0" y="${y0}" width="390" height="${h}"/></clipPath><rect x="0" y="${y0}" width="390" height="${h}" fill="#d9a86a"/><g clip-path="url(#muPatFloor)">`;
    for (let r = 0; r * 12 < h + 12; r++) for (let c = -1; c < 14; c++) { const x = c * 30 + (r % 2) * 15, y = y0 + r * 12; s += `<path d="M${x},${y} l15,6 l-4,6 l-15,-6 Z" fill="${(r + c) % 2 ? "#d8a96c" : "#e0b67c"}" stroke="#c4955a" stroke-width="1"/>`; }
    return s + `</g><path d="M0,${y0} H390" ${S(2.4)}/>`;
  }
  function room(have) {
    let s = `<svg class="mu-pat-bg" viewBox="0 0 390 ${H}" aria-hidden="true">`;
    // the café's own wall and ceiling band, and the archway's moulding, as on the café's back wall
    s += `<rect width="390" height="${H}" fill="${WALL}"/><rect x="0" y="0" width="390" height="16" fill="#8a5c40"/><path d="M0,16 H390" ${S(2.5)}/><path d="M0,10 H390" stroke="#e8c069" stroke-width="2.4"/>`;
    s += `<path d="${ell(4, 386, 26, 104, FY)}" fill="${WOOD2}" ${S(2.4)}/><path d="${ell(10, 380, 32, 104, FY)}" fill="none" stroke="${GOLD}" stroke-width="2.2"/>`;
    s += `<path d="${ell(16, 374, 38, 104, FY)}" fill="${IV.base}" ${S(2.4)}/>`;
    s += `<path d="M187,14 H203 L201,40 H189 Z" fill="${WOOD2}" ${S(2.2)}/><path d="M192,22 H198" stroke="${GOLD}" stroke-width="2" stroke-linecap="round"/>`;
    // inside: the ivory panelling either side, the lamps and their light
    s += [[20, 31], [359, 370]].map(([a, b]) => `<rect x="${a}" y="190" width="${b - a}" height="760" fill="${IV.panel}" stroke="${IV.bead}" stroke-width="1.4"/>`).join("");
    s += [112, 278].map((x) => `<path d="M${x - 12},84 H${x + 12} L${x + 70},300 H${x - 70} Z" fill="#fff6dc" opacity=".55"/>`).join("");
    s += lamp(112, f1(archTop(112)), 62) + lamp(278, f1(archTop(278)), 62);
    // ---- the vitrine ----
    // the carved crown: a shell cartouche and a brass finial, scrolled leaves, the arched pediment with its volutes
    s += [-1, 1].map((sd) => `<path d="M${195 + sd * 12},96 C${195 + sd * 26},96 ${195 + sd * 34},86 ${195 + sd * 31},77 C${195 + sd * 28},70 ${195 + sd * 20},72 ${195 + sd * 21},79" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M${195 + sd * 12},96 C${195 + sd * 26},96 ${195 + sd * 34},86 ${195 + sd * 31},77 C${195 + sd * 28},70 ${195 + sd * 20},72 ${195 + sd * 21},79" fill="none" stroke="${WAL.rail}" stroke-width="3.8" stroke-linecap="round"/>`).join("");
    s += `<path d="M40,150 V120 C40,112 46,108 56,106 Q195,66 334,106 C344,108 350,112 350,120 V150 Z" fill="${WAL.base}" ${S(2.4)}/>`;
    s += grain(56, 112, 278, 36, 3, "h").replace("<path", `<path clip-path="url(#muPatPed)"`) + `<clipPath id="muPatPed"><path d="M44,148 V121 C44,114 49,111 57,109 Q195,70 333,109 C341,111 346,114 346,121 V148 Z"/></clipPath>`;
    s += `<path d="M54,146 V123 C54,119 57,117 63,116 Q195,82 327,116 C333,117 336,119 336,123 V146 Z" fill="none" stroke="${BRASS}" stroke-width="1.8"/>`;
    s += `<text x="195" y="139" text-anchor="middle" ${SERIF} font-size="23" fill="${BRASSL}" stroke="${INK}" stroke-width="3.6" paint-order="stroke" stroke-linejoin="round">Pudding &amp; Co.</text>`;
    s += [44, 346].map((x) => `<circle cx="${x}" cy="113" r="9" fill="${WAL.rail}" ${S(2)}/><path d="M${x},113 m-5,0 a5,5 0 1 1 5,5 a3,3 0 1 1 -3,-3" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/><circle cx="${x}" cy="113" r="1.6" fill="${BRASSL}"/>`).join("");
    s += `<path d="M180,94 Q180,70 195,66 Q210,70 210,94 Z" fill="${WAL.rail}" ${S(2)}/>` + [-11, -5.5, 0, 5.5, 11].map((dx) => `<path d="M195,92 L${195 + dx * 1.1},${f1(73 + Math.abs(dx) * .5)}" stroke="${WAL.shade}" stroke-width="1.4" stroke-linecap="round"/>`).join("");
    s += `<path d="M177,96 H213" ${S(3)}/><path d="M178,96 H212" stroke="${BRASS}" stroke-width="1.6"/><path d="M195,66 V60" ${S(2)}/><circle cx="195" cy="56" r="5.5" fill="${BRASS}" ${S(1.8)}/><path d="M192,54 q1,-2 3,-2.6" fill="none" stroke="${BRASSL}" stroke-width="1.4" stroke-linecap="round"/>`;
    // the cornice, its brass bead, the dentils and the frieze
    s += `<rect x="24" y="150" width="342" height="12" rx="2" fill="${WAL.rail}" ${S(2.2)}/><path d="M28,156 H362" stroke="${BRASS}" stroke-width="1.8"/>`;
    s += `<rect x="32" y="162" width="326" height="8" fill="${WAL.shade}"/>`;
    for (let x = 33; x < 355; x += 9) s += `<rect x="${x}" y="162" width="5.5" height="7" fill="${WAL.rail}" stroke="${INK}" stroke-width="1"/>`;
    s += `<path d="M32,170 H358" ${S(1.6)}/>`;
    // the case: walnut stiles and frieze with their grain, the ivory back, the shelves
    s += `<rect x="${X0}" y="170" width="${X1 - X0}" height="${GB + 8 - 170}" fill="${WAL.base}" ${S(2.6)}/>`;
    s += grain(X0, 170, 14, GB - 170, 5, "v") + grain(X1 - 14, 170, 14, GB - 170, 9, "v") + grain(X0 + 14, 171, X1 - X0 - 28, 13, 2, "h");
    s += `<rect x="${GX0}" y="${GY0}" width="${GX1 - GX0}" height="${GB - GY0}" fill="${BACK}"/>`;
    for (let c = 0; c < 3; c++) for (let r = 0; r < ROWS; r++) s += `<rect x="${f1(GX0 + c * CW + 7)}" y="${GY0 + r * RH + 6}" width="${f1(CW - 14)}" height="${RH - 22}" rx="3" fill="none" stroke="#e8dcc4" stroke-width="1.3"/>`;
    let cakes = "";
    for (let r = 0; r < ROWS; r++) { const sy = GY0 + (r + 1) * RH - 11;
      s += `<rect x="${GX0}" y="${sy}" width="${GX1 - GX0}" height="9" fill="${MARBLE}" ${S(1.6)}/>` + A.veins(GX0, sy, GX1 - GX0, 9, 21 + r * 5, { every: 52, vein: VEIN, w: 1.4 }) + `<rect x="${GX0}" y="${sy + 9}" width="${GX1 - GX0}" height="2.4" fill="${BRASS}"/>`; }
    if (IA) DATA.forEach((d, i) => { const c = i % 3, r = Math.floor(i / 3), x = GX0 + c * CW, y = GY0 + r * RH;
      try { cakes += place(i, x + 8, y + 10, CW - 16, RH - 23, have.has(d[0])); } catch (e) { /* one cake that will not draw leaves its place empty */ } });
    s += `<g id="muPatCakes">${cakes}</g>`;
    // glass glints, the two walnut door frames with brass beads, the ornate handles
    for (let c = 0; c < 3; c++) [0, 3].forEach((r) => { const x = GX0 + c * CW, y = GY0 + r * RH; s += `<path d="M${f1(x + 12)},${y + 30} L${f1(x + 30)},${y + 12} M${f1(x + 13)},${y + 42} L${f1(x + 22)},${y + 33}" stroke="#fbf6ec" stroke-width="3" stroke-linecap="round" opacity=".6"/>`; });
    s += `<rect x="${GX0}" y="${GY0}" width="${GX1 - GX0}" height="${GB - GY0}" fill="none" ${S(2.2)}/>`;
    [1, 2].forEach((k) => { const x = GX0 + k * CW; s += `<rect x="${f1(x - 4.5)}" y="${GY0}" width="9" height="${GB - GY0}" fill="${WAL.base}" ${S(1.8)}/><path d="M${f1(x)},${GY0 + 3} V${GB - 3}" stroke="${BRASS}" stroke-width="1.6"/>`;
      s += handle(f1(x - 10), GY0 + RH * 3 - 6, -1) + handle(f1(x + 10), GY0 + RH * 3 - 6, 1); });
    s += [GX0, GX1].map((x) => `<path d="M${x},${GY0 + 3} V${GB - 3}" stroke="${BRASS}" stroke-width="1.4" transform="translate(${x === GX0 ? -3 : 3} 0)"/>`).join("");
    // the base: rails, two drawers with bail pulls, the brass count plate, the scrolled feet
    s += `<rect x="28" y="${GB}" width="334" height="10" rx="2" fill="${WAL.rail}" ${S(2.2)}/><path d="M32,${GB + 5} H358" stroke="${BRASS}" stroke-width="1.6"/>`;
    s += `<rect x="${X0}" y="${GB + 10}" width="${X1 - X0}" height="68" fill="${WAL.base}" ${S(2.4)}/>` + grain(X0, GB + 10, X1 - X0, 68, 8, "h").replace("stroke-width=\"1.1\"", "stroke-width=\".9\"");
    [[44, 110], [236, 110]].forEach(([x, w]) => { s += `<rect x="${x}" y="${GB + 18}" width="${w}" height="52" rx="3" fill="${WAL.panel}" ${S(2)}/>` + cathedral(x + w / 2, GB + 22, w, 44) + `<rect x="${x + 5}" y="${GB + 23}" width="${w - 10}" height="42" rx="2" fill="none" stroke="${WAL.rail}" stroke-width="1.6"/>` + bail(x + w / 2, GB + 40); });
    const n = have.size, all = n >= DATA.length;
    s += `<rect x="161" y="${GB + 28.5}" width="68" height="32" rx="5" fill="${INK}"/><rect x="161" y="${GB + 26}" width="68" height="32" rx="5" fill="${BRASSL}" ${S(1.8)}/><rect x="164" y="${GB + 29}" width="62" height="26" rx="3" fill="none" stroke="${BRASS}" stroke-width="1.2"/>
      <text x="195" y="${GB + 41}" text-anchor="middle" font-family="ui-rounded, 'SF Pro Rounded', Nunito, 'Segoe UI', sans-serif" font-weight="900" font-size="10.5" letter-spacing="1" fill="${INK}">${all ? "ALL 18" : `${n} OF ${DATA.length}`}</text>
      <text x="195" y="${GB + 51.5}" text-anchor="middle" font-family="ui-rounded, 'SF Pro Rounded', Nunito, 'Segoe UI', sans-serif" font-weight="900" font-size="7.5" letter-spacing="1.4" fill="${INK}">CAKES</text>`;
    s += `<rect x="28" y="${GB + 78}" width="334" height="10" rx="2" fill="${WAL.rail}" ${S(2.2)}/>`;
    s += herring(FY, H - FY);
    s += [[34, 1], [356, -1]].map(([x, sd]) => `<path d="M${x},${GB + 88} H${x + sd * 26} C${x + sd * 26},${GB + 96} ${x + sd * 20},${GB + 98} ${x + sd * 16},${GB + 98} C${x + sd * 12},${GB + 98} ${x + sd * 10},${GB + 102} ${x + sd * 10},${GB + 106} H${x} Z" fill="${WAL.shade}" ${S(2)}/>`).join("");
    s += [[0, 20], [370, 390]].map(([a, b]) => `<rect x="${a}" y="${FY - 26}" width="${b - a}" height="26" fill="${WOOD2}" ${S(2.2)}/><path d="M${a},${FY - 20} H${b}" stroke="${GOLD}" stroke-width="2"/>`).join("");
    return s + `</svg>`;
  }
  // the buttons over the cakes, for their plaques
  const buttons = (have) => DATA.map((d, i) => { const c = i % 3, r = Math.floor(i / 3), f = have.has(d[0]);
    return `<button type="button" class="mu-cake${f ? "" : " locked"}" data-cake="${i}" aria-label="${f ? nameOf(i).replace(/"/g, "&quot;") : "Not found yet"}" style="left:${(100 * (GX0 + c * CW + 4) / 390).toFixed(2)}%;top:${(100 * (GY0 + r * RH + 4) / H).toFixed(2)}%;width:${(100 * (CW - 8) / 390).toFixed(2)}%;height:${(100 * (RH - 14) / H).toFixed(2)}%"></button>`; }).join("");
  // the café's archway: two shelves of the vitrine's middle door and a little of the doors either side. The cakes
  // already finished come first, so the glimpse shows real cakes as soon as there are any.
  function glimpse(have) {
    const g = document.getElementById("muArchCakes"); if (!g || !IA) return;
    const order = IDS.map((id, i) => i).sort((a, b) => (have.has(IDS[b]) ? 1 : 0) - (have.has(IDS[a]) ? 1 : 0));
    const slot = [[278, 288], [330, 288], [382, 288], [278, 346], [330, 346], [382, 346]];
    let s = ""; slot.forEach(([x, y], k) => { const i = order[[1, 0, 2, 4, 3, 5][k]]; try { s += place(i, x - 23, y - 47, 46, 45, have.has(IDS[i])); } catch (e) { /* skip */ } });
    g.innerHTML = s;
  }
  let el = null;
  function mount(scene) {
    unmount(); const have = got();
    el = document.createElement("div"); el.id = "mu-pat"; el.className = "mu-pat"; el.setAttribute("role", "group"); el.setAttribute("aria-label", "Pudding & Co., Icing on Top's cake cabinet");
    el.innerHTML = room(have); scene.insertAdjacentElement("afterend", el);
    const mine = el;
    load().then(() => { if (!IA || el !== mine || !document.contains(mine)) return; mine.innerHTML = room(have) + buttons(have); glimpse(have); });
    return el;
  }
  function unmount() { if (el) el.remove(); el = null; }
  const top = () => { const svg = el && el.querySelector(".mu-pat-bg"); if (!svg) return 0; const b = svg.getBoundingClientRect(); return b.top + window.scrollY + 40 * b.width / 390; };
  window.MUSEUM_PAT = { on, got, count, mount, unmount, card, top, N: DATA.length };
})();
