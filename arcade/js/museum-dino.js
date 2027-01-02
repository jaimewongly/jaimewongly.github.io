/* Cozy Arcade Museum: the Dinosaur Hall (museum.html#dinohall), the east wing, built for the dig game (2026-12-27), its six dinosaurs now Strata's.
 *
 * A tall gallery that scrolls up and down, like the Bug Zoo, in Jaime's picked layout (mock-up A2, with the glow-up's
 * scenery: dusty teal walls, kept by Jaime for the contrast with the bones; a walnut dado, sandstone floors, rust
 * ammonite banners). Top to bottom:
 *   1. the T. rex in front of a badlands diorama in a big arch;
 *   2. the Triceratops and the Ankylosaurus, each in its own alcove;
 *   3. the Brachiosaurus: a double-height level; its neck rises up through a tall arched window into the level above,
 *      beside a wall card (the wow moment, peeking in on the first screen). Its whole head always sits inside the arch;
 *   4. the Stegosaurus and the Parasaurolophus;
 *   5. the amber beetle on its marble column under a glass dome (its cousins live in the Bug Zoo);
 *   6. the Fossils and Gems case wall: fossils, geodes, gems;
 *   7. the Strata wing (2026-12-30): Strata's creatures by era (Ice Age to Permian), two to a row, each in a linen alcove
 *      on its plinth; swimmers and fliers held up on brass rods. It grows as Strata adds creatures (toward 100), and the
 *      hall's scroll grows with it. Its drawings are Strata's own (STRATA_ART), its data MUSEUM_DATA.strata().
 * The skeletons are the old dig game's own drawings (strata/js/dino-art.js) (FOSSIL_ART.skeleton: found pieces solid, missing ones a faint outline),
 * each on a plinth with a brass plate "T. rex · 2 of 4" and a gold star once complete. No Western or lost-and-found
 * finds here: those stay in the game (Jaime, 2026-12-27). The scenery comes from museum-glow.js.
 *
 * room(o) -> { svg, over, H, W, sections }   o: { sets: MUSEUM_DATA.dinos(), list: MUSEUM_DATA.shown("fossil") }
 *   svg      the scene, W x H units (W = 390)
 *   over     the buttons laid over it (a skeleton: data-dance; its plinth and plate: data-dino; a find: data-i, its place in
 *            o.list), placed in %
 *   sections [{ id, name, y }] where each section starts, in scene units (for the floor-guide chips). The chips say
 *            "Dinosaurs" for the top (the T. rex is one: Jaime), then "Brachiosaurus", "Amber", "Fossils & Gems".
 * Sets window.MUSEUM_DINO. */
(function () {
  "use strict";
  // The Brachiosaurus (2026-12-27, Jaime: "his neck should be a dramatic scroll"): his neck rises up through a tall arched
  // window for about two phone screens, from his body at the bottom of his section to his head at the top. NECK is how
  // much longer than the game's old short neck it is (FOSSIL_ART.skeleton's opts.neck); the head sits 40 units under
  // the window's arch top, and everything after his section moves down by SH.
  const NECK = 1000, BK = 372 / 240;
  // where each skeleton's toes reach in its drawing (so its feet stand right on the plinth: Jaime, "their feet float")
  const TOE = { trex: 127, trike: 124, ankylo: 126.9, brachio: 126, stego: 125, para: 125 };
  const WIN = [200, 384, 504];   // the tall window: inner x0, x1, arch top
  const FB = Math.round(WIN[2] + 40 + (TOE.brachio + 4.2 + NECK) * BK);   // his plinth's top
  const SH = FB - 760, BL = FB - 150;   // how far the rest moves down; where his own room (the full-width view) starts
  const W = 390, H0 = 1640 + SH;
  // the Strata wing's size: an era plate per era with creatures, and a row of two alcoves per pair
  const SW0 = 1590, ROW = 152, ERA_H = 34, WING_TOP = 52;
  const strataSets = () => { const D = window.MUSEUM_DATA; try { return D && D.strata ? D.strata() : []; } catch (e) { return []; } };
  const strataEras = () => { const F = window.STRATA_FINDS, sets = strataSets(); if (!F) return []; return F.ERAS.map((e) => ({ e, sets: sets.filter((x) => x.era === e.id) })).filter((x) => x.sets.length); };
  const wingH = () => { const er = strataEras(); return er.length ? WING_TOP + er.reduce((n, x) => n + ERA_H + Math.ceil(x.sets.length / 2) * ROW, 0) + 46 : 0; };
  // the floor guide: where each section starts (y); the Brachiosaurus's chip goes to his feet (foot: the view's bottom)
  const SEC = [{ id: "dinos", name: "Dinosaurs", y: 0 }, { id: "brachio", name: "Brachiosaurus", y: 476, foot: FB + 56 }, { id: "amber", name: "Amber", y: 936 + SH }, { id: "gems", name: "Fossils & Gems", y: 1210 + SH }, { id: "strata", name: "Strata wing", y: SW0 + SH }];
  // where each skeleton stands: [x, width, feet y (its plinth's top), plinth x0, x1]; the two after the Brachiosaurus are
  // drawn inside a group moved down by SH (SPOTS has their real places)
  const SPOT = { trex: [50, 318, 288, 176, 366], trike: [18, 150, 436, 14, 186], ankylo: [215, 150, 436, 204, 376],
    stego: [18, 150, 896, 14, 186], para: [208, 150, 896, 204, 376], brachio: [0, 372, FB, 40, 350] };
  const SPOTS = {}; Object.keys(SPOT).forEach((k) => { SPOTS[k] = SPOT[k].slice(); if (k === "stego" || k === "para") SPOTS[k][2] += SH; });
  const opt = (setId) => (setId === "brachio" ? { neck: NECK } : {});
  const vbOf = (setId) => { const A = window.FOSSIL_ART; return A && A.skelBox ? A.skelBox(setId, opt(setId)) : [0, 0, 240, 130]; };
  const CASES = [["Fossils", ["ammonite", "trilobite", "fish", "wood"], 14, 376, 1252], ["Geodes", ["geode-amethyst", "geode-quartz", "geode-citrine", "geode-agate"], 14, 376, 1366],
    ["Gems", ["ammolite", "gold"], 96, 294, 1480]];
  const CASE_H = 100;
  const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const pct = (v, of) => (100 * v / of).toFixed(3) + "%";

  // a skeleton as a nested picture: x, y its box's top left, w its width (the drawing is 240 x 130)
  // drops: pieces held back for the arrival animation (drawn as ghosts in the skeleton, plus a hidden solid copy each,
  // class md-drop, that js/museum.js drops into place one by one)
  // y: the top of its box (feetTop); each stands on a flat contact shadow
  function skel(setId, ids, x, y, w, drops) {
    const A = window.FOSSIL_ART, vb = vbOf(setId); let s = "", d = "";
    try { s = A ? A.skeleton(setId, ids, Object.assign({ ground: false }, opt(setId))) : ""; d = (drops || []).map((pid) => `<g class="md-drop" data-p="${pid}">${A.piece(pid, false, opt(setId))}</g>`).join(""); } catch (e) { s = ""; d = ""; }
    const k = w / 240, box = `x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${(vb[3] * k).toFixed(1)}"`, feet = y + (TOE[setId] - vb[1]) * k;
    const shadow = `<ellipse cx="${(x + (setId === "ankylo" ? 104 : 116) * k).toFixed(1)}" cy="${(feet - .6).toFixed(1)}" rx="${((setId === "ankylo" ? 70 : 74) * k).toFixed(1)}" ry="${(2.6 * Math.max(1, k * .8)).toFixed(1)}" fill="#3a2a1a" opacity=".3"/>`;
    return `${shadow}<g class="md-sk" data-set="${setId}">${s.replace(/^<svg /, `<svg ${box} `)}${d ? `<svg ${box} viewBox="${vb.join(" ")}" overflow="visible">${d}</svg>` : ""}</g>`;
  }
  const feetTop = (set) => { const [, w, feet] = SPOT[set]; return feet + .6 - (TOE[set] - vbOf(set)[1]) * w / 240; };   // the toes touch the plinth's top
  // a linen alcove with a faded badlands view behind a dinosaur
  function alcove(x0, x1, y0, y1, hoods) {
    const GL = window.MUSEUM_GLOW, id = GL.uid("al"), d = `M${x0},${y1} V${y0 + 8} Q${x0},${y0} ${x0 + 8},${y0} H${x1 - 8} Q${x1},${y0} ${x1},${y0 + 8} V${y1} Z`;
    return `<path d="${d}" fill="#ece0c4" ${GL.S(2.2)}/><clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">
      ${GL.badlands2(x0, y0, x1 - x0, y1 - y0, { ground: y1 - 22, sun: false, clouds: [[.12, .22, .7, 1]], far: [[x0 - 4, y1 - 48], [x0 + 30, y1 - 48], [x0 + 36, y1 - 58], [x0 + 100, y1 - 58], [x0 + 106, y1 - 50], [x1 + 4, y1 - 50]], bh: 7, mound: false, hoodoos: hoods, cracks: [], pebbles: [], sage: [] })}
      <rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="#fffaf0" opacity=".28"/>
      <rect x="${x1 - 10}" y="${y0}" width="10" height="${y1 - y0}" fill="#3a2a1a" opacity=".1"/></g><path d="${d}" fill="none" ${GL.S(2.2)}/>`;
  }
  // a glass case: walnut frame, pale back, red felt floor, two flat highlight lines, its name on a brass plate
  function glassCase(name, x0, x1, y) {
    const GL = window.MUSEUM_GLOW, { S, WOOD, WOOD2 } = GL, h = CASE_H;
    return `<rect x="${x0}" y="${y + 3}" width="${x1 - x0}" height="${h}" rx="7" fill="${GL.INK}"/><rect x="${x0}" y="${y}" width="${x1 - x0}" height="${h}" rx="7" fill="${WOOD}" ${S(2.4)}/>
      <rect x="${x0 + 7}" y="${y + 9}" width="${x1 - x0 - 14}" height="${h - 16}" rx="3" fill="#f4ead6" ${S(1.8)}/>
      <rect x="${x0 + 7}" y="${y + h - 25}" width="${x1 - x0 - 14}" height="18" fill="#b84a44" ${S(1.8)}/><path d="M${x0 + 9},${y + h - 22} H${x1 - 9}" stroke="#d46a5e" stroke-width="1.6"/>
      <path d="M${x0 + 16},${y + 30} l14,-14 M${x0 + 16},${y + 42} l24,-24 M${x1 - 40},${y + h - 32} l18,-18" stroke="#fffdf8" stroke-width="2.4" stroke-linecap="round" opacity=".75"/>
      <rect x="${x0 + 7}" y="${y + 9}" width="${x1 - x0 - 14}" height="${h - 16}" rx="3" fill="none" ${S(1.8)}/>
      <path d="M${x0 + 4},${y + 5} H${x1 - 4}" stroke="${WOOD2}" stroke-width="1.6"/>
      ${GL.plate((x0 + x1) / 2, y - 7, name.length * 6.4 + 22, name, 9.5)}`;
  }
  // the T. rex's diorama: sky, cliffs and two knobbly hoodoos kept clear of its tail (the scenery, to swap here)
  function trexView() {
    const GL = window.MUSEUM_GLOW;
    return GL.badlands2(18, 23, 354, 277, { ground: 246, sunX: .72, sunY: .18, clouds: [[.18, .2, 1.1, 1], [.46, .34, .9, 2], [.8, .46, .6, 0]],
      far: [[14, 188], [60, 188], [68, 174], [150, 174], [158, 184], [222, 186], [232, 170], [318, 170], [326, 180], [376, 180]], mound: false,
      hoodoos: [[.035, 62, 8], [.94, 22, 6]], cracks: [[.12, .6], [.42, .78], [.72, .5]], pebbles: [], sage: [[.3, .55, 1.1], [.62, .4, .9], [.06, .88, .9]] });
  }
  // the Brachiosaurus's view: open sky up the tall window (a few clouds, the sun near the top), the badlands across
  // the bottom behind his body
  function brachioView() {
    const GL = window.MUSEUM_GLOW, top = WIN[2], g0 = FB - 300;
    let v = `<rect x="0" y="${top}" width="${W}" height="${g0 - top + 20}" fill="#cfe3e6"/><circle cx="352" cy="${top + 190}" r="20" fill="#ffe08a"/>`;
    for (let y = top + 140, i = 0; y < g0 - 60; y += 190, i++) v += GL.cloud(i % 2 ? 330 : 250, y, i % 3 ? .9 : 1.15, i % 3);
    return v + GL.badlands2(0, g0, W, FB + 6 - g0, { ground: FB - 48, sun: false, clouds: [[.62, .12, .7, 1]],
      far: [[-4, FB - 84], [60, FB - 84], [70, FB - 96], [170, FB - 96], [180, FB - 88], [262, FB - 88], [272, FB - 110], [340, FB - 110], [348, FB - 98], [394, FB - 98]], bh: 9, mound: false,
      hoodoos: [[.04, 50, 7], [.95, 46, 7]], cracks: [[.3, .5], [.7, .6]], pebbles: [], sage: [[.18, .5, .9], [.8, .55, .8]] });
  }

  function room(o) {
    const GL = window.MUSEUM_GLOW; if (!GL) return { svg: `<svg class="mu-bg" viewBox="0 0 ${W} 200"></svg>`, over: "", H: 200, W, sections: SEC };
    const WH = wingH(), H = H0 + WH, sections = WH ? SEC : SEC.filter((q) => q.id !== "strata");
    const { S, T, INK, SOFT, CREAM, WOOD, BRASS, STONE, r1 } = GL;
    const sets = {}; (o.sets || []).forEach((s) => { sets[s.id] = s; });
    const hold = new Set(o.hold || []);   // found, but not shown yet: they drop in when the hall opens
    const ids = (id) => (sets[id] ? sets[id].pieces.filter((p) => p.found && !hold.has(p.id)).map((p) => p.id) : []);
    const drops = (id) => (sets[id] ? sets[id].pieces.filter((p) => p.found && hold.has(p.id)).map((p) => p.id) : []);
    const plinth = (id) => { const s = sets[id] || { name: id, got: 0, of: 0 }, p = SPOT[id]; return GL.plinthL(p[3], p[4], p[2], s.name, ids(id).length, s.of); };
    const done = (o.sets || []).filter((s) => s.complete && !drops(s.id).length).length;
    let s = GL.tealWall(0, 0, W, H);
    s += `<rect x="0" y="0" width="${W}" height="9" fill="${WOOD}"/><path d="M0,4.5 H${W}" stroke="${BRASS}" stroke-width="1.8"/><path d="M0,9 H${W}" ${S(2)}/>`;

    // ---- 1. the T. rex, in front of the badlands diorama in a big arch ----
    s += `<path d="${GL.archD(9, 381, 14, 296)}" fill="${STONE}" ${S(2.5)}/><path d="M189,8 L201,8 L199,20 L191,20 Z" fill="#fbf6ee" ${S(1.8)}/>`;
    s += `<clipPath id="mdArch"><path d="${GL.archD(18, 372, 23, 296)}"/></clipPath><g clip-path="url(#mdArch)">${trexView()}</g><path d="${GL.archD(18, 372, 23, 296)}" fill="none" ${S(2.8)}/>`;
    s += GL.banner(10, 20, 20, 84) + GL.banner(360, 20, 20, 84);
    s += GL.parquet(0, 296, W, 30) + plinth("trex") + skel("trex", ids("trex"), SPOT.trex[0], feetTop("trex"), SPOT.trex[1], drops("trex"));
    s += GL.ropeLine([[16, 321], [60, 321], [104, 321], [148, 321]], .6);

    // ---- 2. two dinosaurs ----
    s += GL.wainscot(326, 342) + GL.plate(195, 327, 180, `DINOSAURS · ${done} of 6 done`, 10);
    s += alcove(10, 190, 346, 446, [[.08, 34, 6]]) + alcove(200, 380, 346, 446, [[.08, 34, 6]]) + GL.parquet(0, 444, W, 30);
    s += plinth("trike") + skel("trike", ids("trike"), SPOT.trike[0], feetTop("trike"), SPOT.trike[1], drops("trike")) + plinth("ankylo") + skel("ankylo", ids("ankylo"), SPOT.ankylo[0], feetTop("ankylo"), SPOT.ankylo[1], drops("ankylo"));
    s += GL.wainscot(474, 488);

    // ---- 3. the Brachiosaurus: his own tall section; the neck rises up through a tall arched window ----
    // Draw order: the wall, the window's stone frame, the view through it and his room, then his plinth and him, all
    // clipped to the window and his room, so no wall woodwork ever crosses his bones (Jaime).
    const [wx0, wx1, wy] = WIN;
    [498, 880, 1260, 1640].forEach((by) => { if (by + 110 < BL - 20) s += GL.banner(14, by, 22, 104); });
    s += `<path d="${GL.archD(wx0 - 8, wx1 + 8, wy - 8, BL)}" fill="${STONE}" ${S(2.5)}/>`;
    s += `<clipPath id="mdBr"><path d="${GL.archD(wx0, wx1, wy, BL + 2)}"/><rect x="0" y="${BL}" width="${W}" height="${FB + 6 - BL}"/></clipPath>
      <g clip-path="url(#mdBr)">${brachioView()}<rect x="0" y="${BL}" width="${W}" height="${FB + 6 - BL}" fill="#fffaf0" opacity=".12"/></g>`;
    s += `<path d="${GL.archD(wx0, wx1, wy, BL)}" fill="none" ${S(2.6)}/><path d="M-2,${BL} H${wx0 - 8} M${wx1 + 8},${BL} H${W + 2}" ${S(2.6)}/>`;
    s += GL.parquet(0, FB + 6, W, 30) + plinth("brachio");
    s += `<g clip-path="url(#mdBr)">${skel("brachio", ids("brachio"), SPOT.brachio[0], feetTop("brachio"), SPOT.brachio[1], drops("brachio"))}</g>`;
    // his wall card, up by his head
    const cy0 = wy + 40;
    s += `<rect x="30" y="${cy0 + 4}" width="152" height="80" rx="10" fill="${INK}"/><rect x="30" y="${cy0}" width="152" height="80" rx="10" fill="${CREAM}" ${S(2)}/>
      ${T(106, cy0 + 20, "The Brachiosaurus", 11)}${T(106, cy0 + 37, "the tallest in the hall:", 9.5, { w: 800, fill: SOFT })}${T(106, cy0 + 50, "his neck alone is nearly", 9.5, { w: 800, fill: SOFT })}
      ${T(106, cy0 + 63, "as long as a school bus", 9.5, { w: 800, fill: SOFT })}`;
    s += GL.wainscot(FB + 36, FB + 50);

    // the rest of the hall, moved down by SH
    s += `<g transform="translate(0 ${SH})">`;
    // ---- 4. two more dinosaurs ----
    s += alcove(10, 190, 812, 906, [[.08, 34, 6]]) + alcove(200, 380, 812, 906, [[.9, 30, 5]]) + GL.parquet(0, 904, W, 30);
    s += plinth("stego") + skel("stego", ids("stego"), SPOT.stego[0], feetTop("stego"), SPOT.stego[1], drops("stego")) + plinth("para") + skel("para", ids("para"), SPOT.para[0], feetTop("para"), SPOT.para[1], drops("para"));
    s += GL.wainscot(934, 948);

    // ---- 5. the amber beetle's showcase: flat pale sun rays, a marble column, a velvet cushion, a glass dome ----
    const amb = (o.list || []).find((it) => it.id === "amber"), ax = 150;
    let rays = ""; for (let i = 0; i < 12; i++) { const a0 = (i / 12) * Math.PI * 2, a1 = a0 + Math.PI / 12; rays += `<path d="M${ax},1040 L${r1(ax + Math.cos(a0) * 130)},${r1(1040 + Math.sin(a0) * 130)} L${r1(ax + Math.cos(a1) * 130)},${r1(1040 + Math.sin(a1) * 130)} Z" fill="#9dbfbb"/>`; }
    s += `<clipPath id="mdRays"><rect x="0" y="952" width="${W}" height="222"/></clipPath><g clip-path="url(#mdRays)">${rays}</g><circle cx="${ax}" cy="1040" r="64" fill="#8fb3b0"/>`;
    s += GL.plate(195, 958, 150, "THE AMBER BEETLE", 10);
    s += GL.parquet(0, 1174, W, 30);
    s += `<ellipse cx="${ax}" cy="1176" rx="44" ry="5" fill="#5a3e2a" opacity=".14"/>
      <rect x="${ax - 37}" y="1158" width="74" height="16" rx="3" fill="#fbf6ee" ${S(2.2)}/><rect x="${ax - 25}" y="1088" width="50" height="70" fill="#fbf6ee" ${S(2.2)}/>
      <path d="M${ax - 15},1092 V1154 M${ax - 5},1092 V1154 M${ax + 5},1092 V1154 M${ax + 15},1092 V1154" stroke="#e4d8c6" stroke-width="2.2" stroke-linecap="round"/>
      <rect x="${ax - 37}" y="1074" width="74" height="15" rx="3" fill="#fbf6ee" ${S(2.2)}/><path d="M${ax - 33},1080 H${ax + 33}" stroke="#e4d8c6" stroke-width="1.6"/>
      <path d="M${ax - 30},1074 C${ax - 32},1062 ${ax - 20},1058 ${ax},1058 C${ax + 20},1058 ${ax + 32},1062 ${ax + 30},1074 Z" fill="#b84a44" ${S(2)}/><path d="M${ax - 20},1064 C${ax - 8},1061 ${ax + 8},1061 ${ax + 20},1064" fill="none" stroke="#d46a5e" stroke-width="1.6" stroke-linecap="round"/>
      <circle cx="${ax - 30}" cy="1074" r="3" fill="${GL.GOLD}" ${S(1.2)}/><circle cx="${ax + 30}" cy="1074" r="3" fill="${GL.GOLD}" ${S(1.2)}/>`;
    const dome = `<path d="M${ax - 36},1074 V1024 A36,36 0 0 1 ${ax + 36},1024 V1074" fill="#eef8f8" fill-opacity=".3" ${S(2.2)}/><path d="M${ax - 26},1040 C${ax - 26},1022 ${ax - 18},1010 ${ax - 8},1004" fill="none" stroke="#fffdf8" stroke-width="3" stroke-linecap="round" opacity=".8"/><path d="M${ax + 26},1058 V1044" stroke="#fffdf8" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>
      <rect x="${ax - 40}" y="1071" width="80" height="6" rx="2" fill="${BRASS}" ${S(1.6)}/><circle cx="${ax}" cy="985" r="5" fill="${BRASS}" ${S(1.6)}/>`;
    s += GL.wainscot(1204, 1218);

    // ---- 6. the Fossils and Gems wall ----
    const wallItems = (o.list || []).filter((it) => it.group === "fossil" && it.id !== "amber");
    s += GL.plate(195, 1226, 230, `FOSSILS &amp; GEMS · ${(o.list || []).filter((it) => it.group === "fossil" && it.found).length} of ${(o.list || []).filter((it) => it.group === "fossil").length} found`, 10);
    CASES.forEach(([name, , x0, x1, y]) => { s += glassCase(name, x0, x1, y); });
    const wing = WH ? strataWing(GL, SW0, H) : { s: "", over: "" };
    s += wing.s + GL.dado(SW0 + WH, SW0 + WH + 50) + `</g>`;

    // ---- the buttons over it ----
    const index = {}; (o.list || []).forEach((it, i) => { index[it.id] = i; });
    let over = "";
    // a skeleton: the skeleton itself (data-dance: a finished one dances, js/museum.js), and its plinth with the brass
    // plate under it (data-dino: its plaque). The Brachiosaurus: his body, plus one over his head up at the top of his
    // window, which dances too (his jaw clacks up there).
    Object.keys(SPOT).forEach((id) => { const st = sets[id]; if (!st) return; const [x, w, feet, p0, p1] = SPOTS[id], d = feet - SPOT[id][2], top = id === "brachio" ? BL + 10 : feetTop(id) + d;
      const sx0 = Math.max(0, x), sx1 = Math.min(W, x + w), px0 = p0 - 4, px1 = Math.min(W, p1 + 4);
      const label = esc(`${st.name}: ${st.got} of ${st.of} pieces found${st.complete ? ", complete" : ""}`), dl = esc(st.complete ? `${st.name}: make it dance` : `${st.name} skeleton, not finished yet`);
      over += `<button type="button" class="mu-dino mu-dance" data-dance="${id}" aria-label="${dl}" style="left:${pct(sx0, W)};top:${pct(top, H)};width:${pct(sx1 - sx0, W)};height:${pct(feet - 3 - top, H)}"></button>`;
      over += `<button type="button" class="mu-dino" data-dino="${id}" aria-label="${label}" style="left:${pct(px0, W)};top:${pct(feet - 3, H)};width:${pct(px1 - px0, W)};height:${pct(34, H)}"></button>`;
      if (id === "brachio") over += `<button type="button" class="mu-dino mu-dance" data-dance="brachio" tabindex="-1" aria-hidden="true" style="left:${pct(250, W)};top:${pct(wy + 20, H)};width:${pct(110, W)};height:${pct(90, H)}"></button>`; });
    // a find: its drawing over the scene; not found yet, a flat silhouette with a "?"
    const A = window.FOSSIL_ART;
    const find = (it, cx, bottom, maxW, maxH, cls) => { if (!it || !A) return ""; const b = A.box(it.id), k = Math.min(maxW / b[2], maxH / b[3]), w = b[2] * k, h = b[3] * k;
      let art = ""; try { art = A.find(it.id, { ghost: !it.found }); } catch (e) { art = ""; }
      return `<button type="button" class="mu-fd${it.found ? "" : " locked"}${cls ? " " + cls : ""}" data-i="${index[it.id]}" aria-label="${esc(it.found ? it.name : "Not found yet")}" style="left:${pct(cx - w / 2, W)};top:${pct(bottom - h, H)};width:${pct(w, W)};height:${pct(h, H)}">
        <span class="art">${art}</span>${it.found ? "" : `<span class="mu-q" aria-hidden="true">?</span>`}</button>`; };
    over += find(amb, ax, 1058 + SH, 46, 46, "mu-amber");
    // the glass dome over the amber (a drawing of its own, so the amber under it stays a button)
    over += `<svg class="mu-fg mu-dome" viewBox="${ax - 42} 980 84 100" aria-hidden="true" style="left:${pct(ax - 42, W)};top:${pct(980 + SH, H)};width:${pct(84, W)}">${dome}</svg>`;
    over += `<button type="button" class="mu-cousins" data-room="bugzoo" style="left:${pct(222, W)};top:${pct(1046 + SH, H)};width:${pct(154, W)}"><span>Its cousins live in the Bug Zoo</span><b aria-hidden="true">›</b></button>`;
    CASES.forEach(([, list, x0, x1, y]) => { const n = list.length, inner = x1 - x0 - 14, slot = inner / n;
      list.forEach((id, j) => { over += find((o.list || []).find((it) => it.id === id), x0 + 7 + slot * (j + .5), y + SH + CASE_H - 18, Math.min(58, slot - 18), 48); }); });
    over += wing.over;
    return { svg: `<svg class="mu-bg" viewBox="0 0 ${W} ${H}" font-family='${GL.FONT}' aria-hidden="true">${s}</svg>`.replace(/(\d\.\d)00/g, "$1"), over, H, W, sections };
  }
  // the Strata wing, drawn from y0 (inside the hall's moved-down group; its buttons add SH); H is the whole hall's height
  function strataWing(GL, y0, H) {
    const A = window.STRATA_ART, sets = strataSets(), done = sets.filter((x) => x.complete).length;
    let s = GL.wainscot(y0, y0 + 14) + GL.plate(195, y0 + 24, 250, `THE STRATA WING · ${done} of ${sets.length} rebuilt`, 10), over = "";
    const P = (v, of) => (100 * v / of).toFixed(3) + "%";
    let y = y0 + WING_TOP;
    strataEras().forEach(({ e, sets: list }) => {
      s += GL.plate(195, y + 6, e.name.length * 7.4 + 40, e.name.toUpperCase(), 10); y += ERA_H;
      list.forEach((st, i) => {
        const col = i % 2, x0 = col ? 200 : 10, x1 = col ? 380 : 190, ay0 = y + Math.floor(i / 2) * ROW, ay1 = ay0 + 112;
        s += alcove(x0, x1, ay0, ay1, [[col ? .9 : .08, 30, 5]]);
        const found = st.pieces.filter((p) => p.found).map((p) => p.id);
        let sk = ""; try { sk = A ? A.skeleton(st.id, found, { ground: false, fade: true }) : ""; } catch (err) { sk = ""; }
        const vb = A ? A.skelBox(st.id) : [0, 0, 240, 130], def = A && A.DEFS[st.id], toe = (def && def.toe) || 126;
        const k = Math.min(156 / vb[2], 92 / vb[3]), w = vb[2] * k, h = vb[3] * k, cx = (x0 + x1) / 2;
        const float = st.pose === "swim" || st.pose === "fly";
        const top = float ? ay0 + (ay1 - ay0 - 14 - h) / 2 : ay1 - (toe - vb[1]) * k;
        if (st.complete) s += `<ellipse cx="${cx.toFixed(1)}" cy="${(ay0 + (ay1 - ay0) * 0.52).toFixed(1)}" rx="${(w * 0.5).toFixed(1)}" ry="${((ay1 - ay0) * 0.4).toFixed(1)}" fill="#fbe7b0"/>`;   // a finished one stands in a warm spotlight
        if (float) s += [cx - w * 0.22, cx + w * 0.22].map((rx) => `<rect x="${(rx - 1.6).toFixed(1)}" y="${(top + h * 0.5).toFixed(1)}" width="3.2" height="${(ay1 - top - h * 0.5).toFixed(1)}" fill="${GL.BRASS}" ${GL.S(1.2)}/>`).join("");
        else s += `<ellipse cx="${cx.toFixed(1)}" cy="${(ay1 - .6).toFixed(1)}" rx="${(w * 0.36).toFixed(1)}" ry="2.6" fill="#3a2a1a" opacity=".3"/>`;
        s += `<g class="ms-sk" data-set="${st.id}">${sk.replace(/^<svg /, `<svg x="${(cx - w / 2).toFixed(1)}" y="${top.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" `)}</g>`;
        s += GL.plinthL(x0 + 2, x1 - 2, ay1, st.name, st.got, st.of);
        const label = esc(`${st.name}: ${st.got} of ${st.of} pieces found${st.complete ? ", complete" : ""}`);
        // the skeleton dances and snaps its jaw like the Strata ones (Jaime, 2026-12-30); the plinth opens its card
        const dl = esc(st.complete ? `${st.name}: make it dance` : `${st.name} skeleton, not finished yet`);
        over += `<button type="button" class="mu-dino mu-dance" data-dance="${st.id}" aria-label="${dl}" style="left:${P(x0, W)};top:${P(ay0 + SH, H)};width:${P(x1 - x0, W)};height:${P(ay1 - 2 - ay0, H)}"></button>`;
        over += `<button type="button" class="mu-dino" data-strata="${st.id}" aria-label="${label}" style="left:${P(x0, W)};top:${P(ay1 - 2 + SH, H)};width:${P(x1 - x0, W)};height:${P(30, H)}"></button>`;
      });
      y += Math.ceil(list.length / 2) * ROW;
    });
    over += `<a class="mu-cousins" href="../strata/" style="left:${P(118, W)};top:${P(y + 18 + SH, H)};width:${P(154, W)};text-decoration:none;color:inherit"><span>Dig up more in Strata</span><b aria-hidden="true">›</b></a>`;
    return { s, over };
  }
  // the T. rex arch's empty sky, where the welcome sits when nothing is dug up yet (scene units)
  const WELCOME = { x: 64, y: 28, w: 262, h: 86 };
  window.MUSEUM_DINO = { room, trexView, brachioView, SEC, SPOT: SPOTS, W, get H() { return H0 + wingH(); }, WELCOME, NECK };
})();
