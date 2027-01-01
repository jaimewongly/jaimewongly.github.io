/* Strata: the drawings that aren't bones: each era's five rocks, the special blocks (the same in every era), the fossil
 * block, the backdrops (the five eras' own places, plus Amber and Bone wall), icons and the ornament.
 * Flat fills, the one outline #7a4e32, round joins, no gradients or glows.
 *
 *   STRATA_SCENE.rocks(era?)          -> [{ id, name, face, lip, k }] an era's five rocks in kind order (default: setEra's)
 *   STRATA_SCENE.setEra(id)           -> the era the board is drawn in; .ERA_ROCKS every era's rocks
 *   STRATA_SCENE.block(cell, era?)    -> an <svg> string (40 x 40) for a board cell
 *   STRATA_SCENE.setJuice(on)         -> the bold rocks (on by default since 2026-12-31; off: the first, softer set)
 *   STRATA_SCENE.setMarks(on), .marks() -> the colour-blind marks (cozy.colour-marks), a corner shape per rock kind
 *   STRATA_SCENE.backdrop(id, W, H, z) -> the full-screen scene <svg> behind the page (an era id | "amber" | "bone")
 *   STRATA_SCENE.BACKDROPS, .special(name) (a picture for How to play), .ornament(), .favicon(), .museumIcon() */
window.STRATA_SCENE = (() => {
  "use strict";
  const O = "#7a4e32";
  const f = (n) => Math.round(n * 100) / 100;
  const ol = (w = 2) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  let seed = 7; const R = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

  // ---------- the rocks: each era has its own five, but rock kind k always wears the same texture, so kinds stay
  // apart by shape as well as colour (and by lightness: in every era the five run from pale to dark) ----------
  // kind 0 bedding lines, 1 slanted flakes, 2 pores, 3 pebbles, 4 dark facets
  const TEX = [
    (p) => [10, 17, 25].map((d, i) => `<path d="M${6 + (i % 2) * 5} ${d}H${22 + (i % 2) * 8}M${27 - (i % 2) * 6} ${d + 1}H33" stroke="${p.t}" stroke-width="1.7" stroke-linecap="round"/>`).join(""),
    (p) => [[8, 10], [20, 8], [12, 20], [26, 19], [9, 27], [22, 26]].map(([a, b], i) => `<path d="M${a} ${b}l${6 + (i % 3)} -2.4" stroke="${i % 2 ? p.h : p.t}" stroke-width="1.9" stroke-linecap="round"/>`).join(""),
    (p) => [[10, 11, 1.8], [27, 9, 1.4], [18, 20, 1.5], [31, 23, 1.8], [9, 26, 1.3]].map(([a, b, r]) => `<circle cx="${a}" cy="${b}" r="${r}" fill="${p.t}"/>`).join("") + `<path d="M19 27.5h6" stroke="${p.t}" stroke-width="1.6" stroke-linecap="round"/>`,
    (p) => [[11, 11, 3.2, 2.3], [26, 14, 2.6, 1.9], [16, 24, 2.8, 2.1], [30, 26, 2.1, 1.7]].map(([a, b, rx, ry]) => `<ellipse cx="${a}" cy="${b}" rx="${rx}" ry="${ry}" fill="${p.t}"/>`).join("") + `<path d="M20 9h4" stroke="${p.h}" stroke-width="1.6" stroke-linecap="round"/>`,
    (p) => `<path d="M8 12l7-4l6 5l-6 4Z" fill="${p.t}"/><path d="M22 20l6-3l5 5l-6 3Z" fill="${p.t}"/><path d="M10 25l5-2l3 3l-5 2Z" fill="${p.t}"/><path d="M12 10.5l3-1.6M24 18.4l3 -1.4" stroke="${p.h}" stroke-width="1.4" stroke-linecap="round"/>`,
  ];
  // [id, name, face]: the lip, the texture and the highlight are mixed from the face (darker texture on the four
  // lighter kinds, lighter facets on the dark one). In every era kind k sits on the same lightness step, so the five
  // stay apart in greyscale too: about 89, 74, 60, 44 and 22 (L*), plus each kind's own texture.
  const mix = (a, b, t) => "#" + [0, 2, 4].map((i) => Math.round(parseInt(a.substr(1 + i, 2), 16) * (1 - t) + parseInt(b.substr(1 + i, 2), 16) * t).toString(16).padStart(2, "0")).join("");
  const R5 = (rows) => rows.map(([id, name, face], k) => { const lip = mix(face, "#3a2418", 0.18), t = k === 4 ? mix(face, "#fff4e4", 0.2) : mix(face, "#3a2418", 0.26), h = mix(face, "#fffaf0", k === 4 ? 0.42 : 0.45);
    return { id, name, face, lip, t, h, k, tex: () => TEX[k]({ t, h }) }; });
  const ERA_ROCKS = {
    // frosty blues and pale icy stones (frost is a visible blue-grey, never white), a warm granite among them
    iceage: R5([["frost", "frost", "#d3e3ea"], ["blueice", "blue ice", "#64a2ca"], ["granite", "granite", "#a8928a"], ["tealice", "teal ice", "#276f80"], ["slate", "slate", "#252b42"]]),
    // chalk, honey sandstone, a fern-green shale, red clay and coal
    cretaceous: R5([["chalk", "chalk", "#f0e2c0"], ["sand", "honey sandstone", "#e8ad48"], ["fernshale", "green shale", "#8a9e4e"], ["clay", "red clay", "#a8482c"], ["coal", "coal", "#3e2e24"]]),
    // golden oolite, ammonite greys, teal clay, rust and black shale
    jurassic: R5([["oolite", "oolite", "#ecd9a0"], ["greylime", "grey limestone", "#b4bcc2"], ["tealclay", "teal clay", "#5eae9f"], ["rust", "rust stone", "#8a4428"], ["blackshale", "black shale", "#2c3436"]]),
    // red and rust sandstones, a pale gypsum and a green mudstone (real Triassic red beds have both)
    triassic: R5([["gypsum", "gypsum", "#f0dcc0"], ["orangesand", "orange sandstone", "#eaa75a"], ["greenmud", "green mudstone", "#7f8e6c"], ["redsand", "red sandstone", "#b03c26"], ["maroon", "maroon shale", "#4a2220"]]),
    // the deepest and darkest: dark shales, with one pale rock salt
    permian: R5([["salt", "rock salt", "#d8c4b0"], ["greyshale", "grey shale", "#969aa0"], ["copper", "copper shale", "#4a786b"], ["plum", "plum shale", "#6a4a66"], ["blackshale", "black shale", "#24242a"]]),
  };
  // the bold rocks (the endless dig's, 2026-12-31; once a test version). Each kind a clearly different hue AND lightness in every era (about
  // 40+ apart in Lab, twice the old gap), still the era's own palette, and a bolder texture per kind (the same five
  // patterns, thicker and darker, no shine strokes) so groups read at a glance, colour-blind too.
  const TEXJ = [
    (p) => [11, 19, 27].map((d, i) => `<path d="M${6 + (i % 2) * 4} ${d}H${20 + (i % 2) * 6}M${25 - (i % 2) * 4} ${d}H34" stroke="${p.t}" stroke-width="2.6" stroke-linecap="round"/>`).join(""),
    (p) => [[7, 12], [21, 9], [11, 21], [25, 19], [8, 29], [22, 28]].map(([a, b]) => `<path d="M${a} ${b}l8 -3.4" stroke="${p.t}" stroke-width="2.7" stroke-linecap="round"/>`).join(""),
    (p) => [[10, 11, 2.6], [27, 9, 2.1], [18, 19, 2.4], [30, 23, 2.6], [10, 26, 2.1], [22, 28, 1.8]].map(([a, b, r]) => `<circle cx="${a}" cy="${b}" r="${r}" fill="${p.t}"/>`).join(""),
    (p) => [[11, 11, 4, 3], [27, 13, 3.4, 2.5], [16, 24, 3.6, 2.7], [30, 26, 2.8, 2.2]].map(([a, b, rx, ry]) => `<ellipse cx="${a}" cy="${b}" rx="${rx}" ry="${ry}" fill="${p.t}"/>`).join(""),
    (p) => `<path d="M7 12l8-4.6l7 5.4l-7 4.6Z" fill="${p.t}"/><path d="M21 21l7-3.6l6 5.6l-7 3.6Z" fill="${p.t}"/><path d="M9 26l6-2.4l4 3.6l-6 2.4Z" fill="${p.t}"/>`,
  ];
  const R5J = (rows) => rows.map(([id, name, face], k) => { const lip = mix(face, "#3a2418", 0.2), t = k === 4 ? mix(face, "#fff4e4", 0.3) : mix(face, "#3a2418", 0.36);
    return { id, name, face, lip, t, h: t, k, tex: () => TEXJ[k]({ t }) }; });
  const ERA_ROCKS_J = {
    iceage: R5J([["frost", "frost", "#e3f2f6"], ["blueice", "blue ice", "#3f8ee0"], ["granite", "granite", "#f0a27c"], ["tealice", "teal ice", "#11736c"], ["slate", "slate", "#2a2c5e"]]),
    cretaceous: R5J([["chalk", "chalk", "#f6ebcc"], ["sand", "honey sandstone", "#f4a62e"], ["fernshale", "green shale", "#6fa63c"], ["clay", "red clay", "#cf4526"], ["coal", "coal", "#35261e"]]),
    jurassic: R5J([["oolite", "oolite", "#f4dc86"], ["greylime", "grey limestone", "#9fbfd8"], ["tealclay", "teal clay", "#22a48c"], ["rust", "rust stone", "#bb4f22"], ["blackshale", "black shale", "#26303e"]]),
    triassic: R5J([["gypsum", "gypsum", "#f7e4cc"], ["orangesand", "orange sandstone", "#f59634"], ["greenmud", "green mudstone", "#79a656"], ["redsand", "red sandstone", "#cc2f22"], ["maroon", "maroon shale", "#4c1830"]]),
    permian: R5J([["salt", "rock salt", "#efdcc6"], ["greyshale", "grey shale", "#93a8c0"], ["copper", "copper shale", "#2e9278"], ["plum", "plum shale", "#9a4c9a"], ["blackshale", "black shale", "#1e1e2a"]]),
  };
  let juice = true;
  const setJuice = (on) => { juice = !!on; return juice; };
  let ERA = "iceage";
  const rocks = (era) => { const set = juice ? ERA_ROCKS_J : ERA_ROCKS; return set[era || ERA] || set.iceage; };
  // which era's rocks the board is drawn in (game.js sets it as the dig goes down)
  const setEra = (id) => { if (ERA_ROCKS[id]) ERA = id; return ERA; };
  // colour-blind marks (the arcade-wide switch, cozy.colour-marks): a small shape in the corner, one per rock kind
  let marks = false;
  try { marks = localStorage.getItem("cozy.colour-marks") === "on"; } catch (e) { /* private mode */ }
  const setMarks = (on) => { marks = !!on; try { localStorage.setItem("cozy.colour-marks", on ? "on" : "off"); } catch (e) { /* ignore */ } return marks; };
  const MARKS = [
    `<circle cx="9" cy="9" r="5.2"/>`, `<path d="M9 3.4L14.6 13.4H3.4Z"/>`, `<rect x="4.2" y="4.2" width="9.6" height="9.6" rx="1.2"/>`,
    `<path d="M9 2.8L15.2 9L9 15.2L2.8 9Z"/>`, `<path d="M9 2.6L10.9 6.8L15.2 7.1L11.9 10L13 14.6L9 12.1L5 14.6L6.1 10L2.8 7.1L7.1 6.8Z"/>`,
  ];
  const ROCKS = ERA_ROCKS.iceage;   // the first era's (older callers); use rocks() for the board's current era
  const tile = (face, lip, inner) => `<rect x="1" y="1" width="38" height="38" rx="6" fill="${face}"/><rect x="2" y="32" width="36" height="6" rx="3" fill="${lip}"/>${inner}<rect x="1" y="1" width="38" height="38" rx="6" fill="none" ${ol(2)}/>`;
  const svg = (inner, vb = "0 0 40 40") => `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${inner}</svg>`;

  // ---------- the specials' marks ----------
  const SPARK = (x, y, s, c = "#ffd45e") => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -7Q1 -1 7 0Q1 1 0 7Q-1 1 -7 0Q-1 -1 0 -7Z" fill="${c}" ${ol(1.3 / s)}/>`;
  const MARK = {
    // a gold seam: a bright vein of gold zigzagging through the rock, with two nuggets
    gold: () => `<path d="M3 24L11 18L17 22L25 13L31 16L37 9" fill="none" stroke="${O}" stroke-width="6.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M3 24L11 18L17 22L25 13L31 16L37 9" fill="none" stroke="#f6c84c" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="M8 19.6L11 18" stroke="#fff1b8" stroke-width="1.3" stroke-linecap="round"/><circle cx="14" cy="29" r="3.2" fill="#f6c84c" ${ol(1.5)}/><circle cx="29" cy="25" r="2.4" fill="#f6c84c" ${ol(1.5)}/>`,
    // a fault line: a deep crack across with little cracks running off it (it splits all its rock)
    fault: () => `<path d="M2 21L9 17L14 23L20 15L26 22L31 16L38 20" fill="none" stroke="#fffaf0" stroke-width="5.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M2 21L9 17L14 23L20 15L26 22L31 16L38 20" fill="none" stroke="${O}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="M9 17L7 10M20 15L22 7M26 22L24 30M14 23L15 31M31 16L34 10" fill="none" stroke="${O}" stroke-width="1.5" stroke-linecap="round"/>`,
    // a rockfall: three little stones tumbling down past a down arrow
    fall: () => `<circle cx="20" cy="20" r="13" fill="#f1dcb8" ${ol(1.8)}/><path d="M20 10V27M14 22L20 28L26 22" fill="none" ${ol(2.4)}/>` +
      `<rect x="9" y="8" width="6" height="6" rx="1.6" fill="#c98d5a" ${ol(1.3)} transform="rotate(-14 12 11)"/><rect x="25.5" y="11" width="5" height="5" rx="1.4" fill="#a9a69e" ${ol(1.3)} transform="rotate(12 28 13.5)"/>`,
  };
  // a setting stone: its rock, with a round wooden dial showing the taps left before it sets
  const setDial = (n) => `<circle cx="20" cy="19" r="12" fill="#fffaf0" ${ol(2)}/><circle cx="20" cy="19" r="9" fill="none" stroke="#e0c9a6" stroke-width="2.4" stroke-dasharray="${f(Math.max(0, Math.min(1, n / 10)) * 56.5)} 99" transform="rotate(-90 20 19)"/>` +
    `<text x="20" y="23.6" text-anchor="middle" font-family="Fredoka, sans-serif" font-size="13" font-weight="700" fill="#5a3e2a">${n}</text>`;
  const ORE = {
    crystal: () => tile("#f1dfb6", "#d9c08e", `<path d="M9 33L11 18L16 12L19 19L18 33Z" fill="#8fd0c6" ${ol(1.6)}/><path d="M16 33L19 12L24 5L28 13L26 33Z" fill="#b6e6dd" ${ol(1.6)}/><path d="M25 33L28 20L32 16L34 24L32 33Z" fill="#8fd0c6" ${ol(1.6)}/>` +
      `<path d="M21.6 12L23.4 9M13.6 18L15 15.6" stroke="#fffaf0" stroke-width="1.6" stroke-linecap="round"/>` + SPARK(32, 8, 0.55, "#fffaf0")),
    thunder: () => tile("#9d7a5a", "#7f5f44", `<ellipse cx="20" cy="19.5" rx="14" ry="13" fill="#b89070" ${ol(1.8)}/><path d="M22.4 7.6L14 21H20L16.6 31.4L27 16.6H21Z" fill="#ffd45e" ${ol(1.7)}/>`),
    iron: () => tile("#6f5a52", "#57453f", `<path d="M7 9l9-3l5 6l-7 4Z" fill="#86716a"/><path d="M23 18l8-3l3 8l-7 3Z" fill="#86716a"/><path d="M9 24l6-2l4 5l-6 3Z" fill="#86716a"/>` +
      `<circle cx="29" cy="9" r="1.6" fill="#a7664c"/><circle cx="18" cy="23" r="1.3" fill="#a7664c"/><circle cx="31" cy="29" r="1.2" fill="#a7664c"/>`),
  };
  // the fossil block: a pale piece of stone with the find pressed into it
  function fossilBlock(piece) {
    const A = window.STRATA_ART; let art = "";
    try { art = A ? A.find(piece) : ""; } catch (e) { art = ""; }
    // its own warm clay-brown matrix (not cream like the limestone), with a pale hollow where the bone lies
    return tile("#b98a5e", "#9a6e47", `<ellipse cx="20" cy="18" rx="16.5" ry="14.5" fill="#f1dcb4" stroke="#7a4e32" stroke-width="1.4"/>`) +
      (art ? art.replace("<svg ", `<svg x="1" y="1" width="38" height="33" preserveAspectRatio="xMidYMid meet" `) : "") + SPARK(34, 6, 0.6);
  }
  function block(x, era) {
    if (!x) return "";
    if (x.sp === "fossil") return svg(fossilBlock(x.piece));
    if (ORE[x.sp]) return svg(ORE[x.sp]());
    const rs = rocks(era), rk = rs[x.k] || rs[0];
    let inner = tile(rk.face, rk.lip, rk.tex());
    if (MARK[x.sp]) inner += MARK[x.sp]();
    if (x.sp === "set") inner += setDial(x.n);
    if (marks && MARKS[x.k]) inner += `<g fill="#fffaf0" ${ol(1.6)}>${MARKS[x.k]}</g>`;
    return svg(inner);
  }
  // a picture of a special, for How to play and its first-time tip (the specials look the same in every era)
  function special(name) {
    if (ORE[name]) return svg(ORE[name]());
    const base = { gold: 0, fault: 3, fall: 1, set: 2 }[name];
    return block({ k: base == null ? 0 : base, sp: name, n: 6 }, "cretaceous");
  }

  // ---------- small bits shared by the backdrops ----------
  const cloud = (x, y, s, c = "#fff1de") => `<path transform="translate(${f(x)} ${f(y)}) scale(${s})" d="M0 14h50a7 7 0 0 0 0-14h-8c-3-8-16-9-20-1c-3-3-9-2-10 1h-12a7 7 0 0 0 0 14Z" fill="${c}" ${ol(2 / s)}/>`;
  const ammonite = (x, y, r, c, line) => { let d = ""; for (let i = 0; i <= 40; i++) { const t = i / 40 * Math.PI * 5, rr = r * (0.12 + 0.88 * i / 40); d += (i ? "L" : "M") + f(x + Math.cos(t) * rr) + " " + f(y + Math.sin(t) * rr); } return `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><path d="${d}" fill="none" stroke="${line}" stroke-width="${f(r * 0.12)}" stroke-linecap="round"/>`; };
  const fern = (x, y, L, a, c) => { let s = ""; const t = a * Math.PI / 180, ux = Math.cos(t), uy = Math.sin(t); for (let i = 1; i < 9; i++) { const px = x + ux * L * i / 9, py = y + uy * L * i / 9, l = L * 0.28 * (1 - i / 11); s += `<path d="M${f(px)} ${f(py)}q${f(-uy * l * 0.6 + ux * l * 0.3)} ${f(ux * l * 0.6 + uy * l * 0.3)} ${f(-uy * l + ux * l * 0.5)} ${f(ux * l + uy * l * 0.5)}M${f(px)} ${f(py)}q${f(uy * l * 0.6 + ux * l * 0.3)} ${f(-ux * l * 0.6 + uy * l * 0.3)} ${f(uy * l + ux * l * 0.5)} ${f(-ux * l + uy * l * 0.5)}" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round"/>`; } return `<path d="M${x} ${y}l${f(ux * L)} ${f(uy * L)}" stroke="${c}" stroke-width="2.4" stroke-linecap="round"/>` + s; };
  const fishPrint = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})" fill="none" stroke="${c}" stroke-width="2.2" stroke-linecap="round"><path d="M-22 0Q0 -9 18 0Q0 9 -22 0Z"/><path d="M18 0L27 -7V7Z"/><path d="M-12 -3V3M-6 -4V4M0 -4.5V4.5M6 -4V4M12 -2.6V2.6"/><circle cx="-16" cy="-1" r="1.4"/></g>`;

  // ---------- C: the lantern-lit cave dig at dusk (the default) ----------
  // The page is the inside of a dig cave: warm brown rock walls with their own strata, a cave mouth at the top opening on
  // a dusk sky over the badlands, mine timbers (two posts and a beam) holding it up, work lamps hanging on rope, oil
  // lanterns on the ledges, a pick, a shovel, a bucket and a crate. Light: flat warm pools on the wall round each lamp.
  function lamp(x, y, s) {   // a hanging work lamp: a tin cap, a wire cage over a warm glass, a ring on top
    return `<g transform="translate(${f(x)} ${f(y)}) scale(${s})"><circle cx="0" cy="-15" r="3.2" fill="none" ${ol(1.8)}/>` +
      `<path d="M-9 -8Q0 -16 9 -8Z" fill="#8e7a68" ${ol(1.8)}/><rect x="-7" y="-8" width="14" height="17" rx="5" fill="#ffd27a" ${ol(1.8)}/>` +
      `<path d="M-3.6 -8V9M3.6 -8V9M-7 0.5H7" stroke="${O}" stroke-width="1.5"/><path d="M-8 9H8L6 13H-6Z" fill="#8e7a68" ${ol(1.6)}/><path d="M-4.6 -5V-1" stroke="#fff3cc" stroke-width="1.8" stroke-linecap="round"/></g>`;
  }
  function oilLamp(x, y, s) {   // a miner's oil lantern standing on a ledge: a bail handle, a glass chimney, a fount
    return `<g transform="translate(${f(x)} ${f(y)}) scale(${s})"><path d="M-8 -22Q0 -34 8 -22" fill="none" ${ol(1.8)}/>` +
      `<path d="M-6 -22H6L5 -19H-5Z" fill="#b8573e" ${ol(1.6)}/><path d="M-6 -19Q-10 -10 -6 -3H6Q10 -10 6 -19Z" fill="#ffd27a" ${ol(1.8)}/>` +
      `<path d="M0 -15Q-2 -11 0 -8Q2 -11 0 -15Z" fill="#f08a4b"/><path d="M-4 -16Q-6 -11 -4.4 -7" stroke="#fff3cc" stroke-width="1.6" fill="none" stroke-linecap="round"/>` +
      `<rect x="-9" y="-4" width="18" height="6" rx="2" fill="#b8573e" ${ol(1.7)}/><path d="M-10 2H10L8 6H-8Z" fill="#8e7a68" ${ol(1.6)}/></g>`;
  }
  // a real Strata fossil piece (STRATA_ART, the Dinosaur Hall's own drawings) placed w wide with its middle at x, its
  // bottom at y; "print" turns it into a one-tone impression in the rock (fill p, lines q)
  function fossilAt(id, x, y, w, print) {
    const A = window.STRATA_ART; if (!A) return "";
    let g = ""; try { g = A.find(id); } catch (e) { return ""; }
    const b = A.box(id), h = w * b[3] / b[2];
    if (print) g = g.replace(/<mask[\s\S]*?<\/mask>/g, "").replace(/<g[^>]* mask="[^"]*"[^>]*>[\s\S]*?<\/g>/g, "").replace(/<(rect|use|image|pattern)[^>]*\/>/g, "").replace(/fill="(?!none)[^"]*"/g, `fill="${print[0]}"`).replace(/stroke="(?!none)[^"]*"/g, `stroke="${print[1]}"`);
    return g.replace(/^<svg /, `<svg x="${f(x - w / 2)}" y="${f(y - h)}" width="${f(w)}" height="${f(h)}" `);
  }
  // a whole skeleton (every piece found), w wide, its middle at x and its feet (or belly) at y: the eras' floor scenes
  function skelAt(id, x, y, w, mid) {
    const A = window.STRATA_ART, F = window.STRATA_FINDS; if (!A || !F || !F.BY[id]) return "";
    let g = ""; try { g = A.skeleton(id, F.BY[id].pieces.map((p) => p.id), { ground: false }); } catch (e) { return ""; }
    const b = A.skelBox(id), h = w * b[3] / b[2], toe = (A.DEFS[id] && A.DEFS[id].toe) || b[1] + b[3];
    return g.replace(/^<svg /, `<svg x="${f(x - w / 2)}" y="${f(mid ? y - h / 2 : y - h * (toe - b[1]) / b[3])}" width="${f(w)}" height="${f(h)}" `);
  }
  function bonePrints(W, z) {
    const y0 = z[0], y1 = z[1], h = y1 - y0; if (h < 90) return "";
    const cx = W / 2, k = Math.min(1.3, Math.max(0.8, Math.min(W, 560) / 390)), P = ["#bb8248", "#94612f"];
    return fossilAt("styraco-skull", cx - 70 * k, y0 + h * 0.5 + 40 * k, 136 * k, P) + fossilAt("ichthyo-body", cx + 74 * k, y0 + h * 0.5 + 26 * k, 120 * k, P)
      + ammonite(cx + 30 * k, y0 + h * 0.5 + 46 * k, 13 * k, P[0], P[1]);
  }
  // ---------- the five eras: five different places, top of the cliff to the bottom (Jaime 2026-12-30) ----------
  // Each is drawn for the whole page: what shows is the top band round the header, thin walls beside the cliff (wide on
  // iPad) and the free floor under the cliff (z), where each era has its own little scene with a real fossil in it.
  // helpers: a wavy band of rock filled down to the bottom (later bands cover the lower part), jagged for ice and bedrock
  function bandsDown(W, H, y0, cols, hs, wob, jag) {
    let s = "", y = y0, i = 0;
    while (y < H + 40) {
      const h = hs[i % hs.length], b = i % 2 ? wob : -wob;
      if (jag) { let d = `M-10 ${f(y)}`; for (let x = 0; x <= W + 40; x += jag) d += `L${f(x)} ${f(y + (R() - 0.5) * jag * 0.5 + (x % (jag * 2) ? b : -b) * 0.4)}`; s += `<path d="${d}L${W + 10} ${H + 40}H-10Z" fill="${cols[i % cols.length]}"/>`; }
      else s += `<path d="M-10 ${f(y)}Q${f(W * 0.3)} ${f(y + b)} ${f(W * 0.55)} ${f(y - b * 0.4)}T${W + 10} ${f(y + b * 0.6)}V${H + 40}H-10Z" fill="${cols[i % cols.length]}"/>`;
      y += h; i++;
    }
    return s;
  }
  // a cave mouth: a rough arch from the top of the page down to y ay, ax wide each side of the middle
  const arch = (mid, ax, ay, k) => `M${f(mid - ax)} ${f(ay)}C${f(mid - ax - 6)} ${f(ay * 0.5)} ${f(mid - ax + 30)} ${f(ay * 0.12)} ${f(mid - 60 * k)} ${f(ay * 0.06)}C${f(mid - 20)} 0 ${f(mid + 30)} 0 ${f(mid + 70 * k)} ${f(ay * 0.07)}C${f(mid + ax - 24)} ${f(ay * 0.16)} ${f(mid + ax + 8)} ${f(ay * 0.5)} ${f(mid + ax)} ${f(ay)}Z`;
  // points along a cubic, for icicles and ferns along an edge
  const cub = (p, t) => { const u = 1 - t; return [u * u * u * p[0] + 3 * u * u * t * p[2] + 3 * u * t * t * p[4] + t * t * t * p[6], u * u * u * p[1] + 3 * u * u * t * p[3] + 3 * u * t * t * p[5] + t * t * t * p[7]]; };
  const icicle = (x, y, w, h, c = "#c4e4f0") => `<path d="M${f(x - w / 2)} ${f(y)}Q${f(x - w * 0.15)} ${f(y + h * 0.6)} ${f(x)} ${f(y + h)}Q${f(x + w * 0.15)} ${f(y + h * 0.6)} ${f(x + w / 2)} ${f(y)}Z" fill="${c}" ${ol(1.8)}/><path d="M${f(x - w * 0.18)} ${f(y + 3)}Q${f(x - w * 0.08)} ${f(y + h * 0.35)} ${f(x - w * 0.02)} ${f(y + h * 0.5)}" fill="none" stroke="#eef6f6" stroke-width="1.5" stroke-linecap="round"/>`;
  const flake = (x, y, r, c = "#eef4f4") => `<path d="M${f(x - r)} ${f(y)}H${f(x + r)}M${f(x - r * 0.5)} ${f(y - r * 0.87)}L${f(x + r * 0.5)} ${f(y + r * 0.87)}M${f(x + r * 0.5)} ${f(y - r * 0.87)}L${f(x - r * 0.5)} ${f(y + r * 0.87)}" stroke="${c}" stroke-width="1.6" stroke-linecap="round"/>`;
  // a little cluster of crystals (flat facets), c = [light, mid] face colours
  function crystals(x, y, s, c) {
    const one = (dx, h, w, a, cc) => `<g transform="translate(${f(x + dx * s)} ${f(y)}) rotate(${a}) scale(${s})"><path d="M${-w} 0V${-h + w}L0 ${-h}L${w} ${-h + w}V0Z" fill="${cc}" ${ol(1.6 / s)}/><path d="M0 ${-h}V0" stroke="${O}" stroke-width="${f(1 / s)}"/><path d="M${f(-w * 0.55)} ${f(-h * 0.45)}V${f(-h + w * 1.3)}" stroke="#f6fbf8" stroke-width="${f(1.6 / s)}" stroke-linecap="round"/></g>`;
    return one(-9, 18, 4.5, -18, c[1]) + one(9, 16, 4, 20, c[1]) + one(0, 26, 5.5, 0, c[0]);
  }
  const floorK = (W) => Math.min(1.25, Math.max(0.8, Math.min(W, 520) / 390));

  // ---------- 1 Ice Age: a frozen glacier cave, blue ice walls and icicles, a golden winter dawn outside ----------
  function iceage(W, H, z) {
    seed = 21;
    const k = Math.max(1, W / 390), top = Math.min(250, H * 0.28), mid = W / 2;
    let s = `<rect width="${W}" height="${H}" fill="#84b5cf"/>`;
    s += bandsDown(W, H, top * 0.55, ["#8fc0d8", "#79abc6", "#9ccbe0", "#6f9fbd", "#86b8d2", "#7aaac4"], [58, 76, 50], 6, 34);
    // facets and cracks in the ice, stones and bubbles frozen in it
    for (let j = 0; j < Math.round(W * H / 4200); j++) { const x = R() * W, y = top * 0.6 + R() * (H - top * 0.6), t = j % 4;
      if (t === 0) s += `<path d="M${f(x)} ${f(y)}l${f(5 + R() * 6)} ${f(-6 - R() * 4)}l${f(4 + R() * 4)} ${f(5 + R() * 3)}" fill="none" stroke="#b9dcec" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
      else if (t === 1) s += `<path d="M${f(x)} ${f(y)}l${f(8 + R() * 8)} ${f(3 + R() * 3)}" stroke="#5f8fae" stroke-width="1.8" stroke-linecap="round"/>`;
      else if (t === 2) s += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(3 + R() * 3)}" ry="${f(2.2 + R() * 2)}" fill="#a59a94" stroke="#5f8fae" stroke-width="1.4"/>`;
      else s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(1.6 + R() * 1.6)}" fill="none" stroke="#c8e6f2" stroke-width="1.4"/>`; }
    // the mouth: a golden dawn over snowy peaks
    const ax = Math.min(W * 0.46, 300), ay = top, mouth = arch(mid, ax, ay, k);
    s += `<clipPath id="stIce"><path d="${mouth}"/></clipPath><g clip-path="url(#stIce)">`;
    s += `<rect x="0" y="-20" width="${W}" height="${f(ay + 40)}" fill="#f6c48a"/><rect x="0" y="-20" width="${W}" height="${f(ay * 0.34 + 20)}" fill="#ef9f6e"/>`;
    s += `<circle cx="${f(mid - 80 * k)}" cy="${f(ay * 0.62)}" r="${f(30 * k)}" fill="#ffd98a" ${ol(2)}/>`;
    s += cloud(mid + 40 * k, ay * 0.22, 0.75 * k, "#fbdcb2") + cloud(mid - 170 * k, ay * 0.36, 0.6 * k, "#fbdcb2");
    const pk = (x0, w, h, c, sh) => `<path d="M${f(x0)} ${f(ay + 10)}L${f(x0 + w * 0.5)} ${f(ay - h)}L${f(x0 + w)} ${f(ay + 10)}Z" fill="${c}" ${ol(2)}/><path d="M${f(x0 + w * 0.5)} ${f(ay - h)}L${f(x0 + w * 0.62)} ${f(ay - h * 0.55)}L${f(x0 + w * 0.5)} ${f(ay - h * 0.42)}L${f(x0 + w * 0.42)} ${f(ay - h * 0.6)}Z" fill="${sh}"/>`;
    s += pk(mid - 260 * k, 230 * k, ay * 0.5, "#a9c8d8", "#e8f0f2") + pk(mid + 20 * k, 260 * k, ay * 0.56, "#a9c8d8", "#e8f0f2") + pk(mid - 120 * k, 220 * k, ay * 0.4, "#c6dde7", "#eef4f4");
    for (let j = 0; j < 14; j++) s += flake(mid - ax + R() * ax * 2, R() * ay * 0.9, 2.2 + R() * 1.6);
    s += `</g><path d="${mouth}" fill="none" ${ol(3)}/>`;
    // a thick snow lip round the mouth, with icicles hanging off it
    s += `<path d="${mouth}" fill="none" stroke="#e6f0f2" stroke-width="10" transform="translate(0 2)"/><path d="${mouth}" fill="none" ${ol(2)} transform="translate(0 7)"/>`;
    const segL = [mid - ax, ay, mid - ax - 6, ay * 0.5, mid - ax + 30, ay * 0.12, mid - 60 * k, ay * 0.06], segR = [mid + 70 * k, ay * 0.07, mid + ax - 24, ay * 0.16, mid + ax + 8, ay * 0.5, mid + ax, ay];
    [segL, segR].forEach((sg) => { for (let t = 0.12; t < 0.95; t += 0.11) { const [x, y] = cub(sg, t); s += icicle(x + (sg === segL ? 4 : -4), y + 6, 7 + R() * 5, 14 + R() * 22); } });
    // the ceiling ice over the top corners, dripping icicles
    for (let x = 4; x < W; x += 16 + R() * 10) { const edge = Math.abs(x - mid) > ax * 0.82; if (edge) s += icicle(x, 0, 8 + R() * 6, 18 + R() * 26); }
    // tall ice pillars up each side
    const pillar = (x, w) => `<path d="M${f(x - w / 2)} ${H + 4}V${f(top * 0.7)}Q${f(x)} ${f(top * 0.55)} ${f(x + w / 2)} ${f(top * 0.7)}V${H + 4}Z" fill="#a9d4e6" ${ol(2.4)}/><path d="M${f(x - w * 0.22)} ${f(top * 0.8)}V${H}" stroke="#d2ebf4" stroke-width="2.4" stroke-linecap="round"/><path d="M${f(x + w * 0.2)} ${f(top * 0.9)}V${H}" stroke="#86b8d2" stroke-width="2"/>`;
    const p0 = Math.max(10 * k, mid - ax - 4), p1 = Math.min(W - 10 * k, mid + ax + 4);
    s += pillar(p0, 20 * k) + pillar(p1, 20 * k);
    if (W >= 600) { s += pillar(W * 0.07, 34) + pillar(W * 0.93, 34); for (let j = 0; j < 4; j++) s += icicle(W * 0.07 + (j - 1.5) * 9, top * 0.62, 8, 26) + icicle(W * 0.93 + (j - 1.5) * 9, top * 0.62, 8, 26); }
    // the floor: snow banks, a mammoth skull frozen in a block of clear ice, a pick in the snow, a lantern on the ice
    const ly = H - 40;
    s += `<path d="M-4 ${f(ly + 4)}Q${f(W * 0.25)} ${f(ly - 8)} ${f(W * 0.5)} ${f(ly + 2)}T${f(W + 4)} ${f(ly)}V${H + 4}H-4Z" fill="#e4eef1" ${ol(2.4)}/><path d="M-4 ${f(ly + 22)}Q${f(W * 0.4)} ${f(ly + 14)} ${f(W + 4)} ${f(ly + 24)}" fill="none" stroke="#bcd6e0" stroke-width="3"/>`;
    if (z && z[1] - z[0] >= 90) {
      const y0 = z[0], h = Math.min(z[1], ly + 4) - y0, cx = mid, q = floorK(W), gy = y0 + h * 0.74;
      s += `<path d="M${f(cx - 160 * q)} ${f(gy + 14)}Q${f(cx - 120 * q)} ${f(gy - 18 * q)} ${f(cx - 30 * q)} ${f(gy - 14 * q)}Q${f(cx + 70 * q)} ${f(gy - 22 * q)} ${f(cx + 150 * q)} ${f(gy)}Q${f(cx + 162 * q)} ${f(gy + 14)} ${f(cx + 130 * q)} ${f(gy + 18)}H${f(cx - 140 * q)}Z" fill="#e4eef1" ${ol(2.2)}/>`;
      // the ice block, the skull inside, facets drawn over it
      const bx = cx - 52 * q, bw = 132 * q, bh = 84 * q, by = gy - bh + 6 * q;
      s += `<path d="M${f(bx - bw / 2)} ${f(by + 8 * q)}L${f(bx - bw / 2 + 10 * q)} ${f(by)}H${f(bx + bw / 2 - 6 * q)}L${f(bx + bw / 2)} ${f(by + 10 * q)}V${f(by + bh)}H${f(bx - bw / 2)}Z" fill="#bfe0ec" ${ol(2.4)}/>`;
      s += fossilAt("woollyrhino-skull", bx, by + bh - 14 * q, 112 * q);
      s += `<path d="M${f(bx - bw / 2 + 8 * q)} ${f(by + 14 * q)}L${f(bx - bw / 2 + 26 * q)} ${f(by + 6 * q)}M${f(bx + bw / 2 - 14 * q)} ${f(by + 20 * q)}L${f(bx + bw / 2 - 26 * q)} ${f(by + 40 * q)}M${f(bx + 10 * q)} ${f(by + 8 * q)}l${f(14 * q)} ${f(-2 * q)}" stroke="#eef6f6" stroke-width="2.4" stroke-linecap="round"/>`;
      s += `<path d="M${f(bx - bw / 2)} ${f(by + bh)}Q${f(bx)} ${f(by + bh - 10 * q)} ${f(bx + bw / 2)} ${f(by + bh)}V${f(by + bh + 8 * q)}H${f(bx - bw / 2)}Z" fill="#e4eef1" ${ol(2)}/>`;
      // a tusk sticking out of the snow beside it
      s += fossilAt("mammoth-tusks", cx + 76 * q, gy + 6 * q, 84 * q);
      // a pick stuck in the snow, and a lantern on a little ice step
      s += `<g transform="translate(${f(cx + 128 * q)} ${f(gy + 4 * q)}) rotate(18) scale(${f(q * 0.8)})"><rect x="-3" y="-62" width="6" height="62" rx="2" fill="#c08f5c" ${ol(2)}/><path d="M-22 -58Q0 -72 22 -58L19 -54Q0 -64 -19 -54Z" fill="#8e8a84" ${ol(2)}/></g>`;
      s += `<path d="M${f(cx - 168 * q)} ${f(gy + 16)}V${f(gy - 4 * q)}H${f(cx - 132 * q)}V${f(gy + 16)}Z" fill="#a9d4e6" ${ol(2)}/>` + oilLamp(cx - 150 * q, gy - 4 * q, 1.0 * q);
      for (let j = 0; j < 7; j++) s += `<circle cx="${f(cx - 150 * q + R() * 300 * q)}" cy="${f(gy + 6 + R() * 10)}" r="${f(2 + R() * 2)}" fill="#cfe2ea"/>`;
    }
    return s;
  }

  // ---------- 2 Cretaceous: a warm fern grotto lit by amber lamps, a jungle of tree ferns outside ----------
  function cretaceous(W, H, z) {
    seed = 33;
    const k = Math.max(1, W / 390), top = Math.min(250, H * 0.28), mid = W / 2;
    let s = `<rect width="${W}" height="${H}" fill="#946838"/>`;
    s += bandsDown(W, H, top * 0.6, ["#9e7240", "#8a6036", "#a87c48", "#835a32", "#98703e", "#8e6638"], [50, 70, 44], 6);
    // moss along the band edges and amber resin beads in the rock (one with a little beetle caught in it)
    for (let j = 0; j < Math.round(W * H / 5200); j++) { const x = R() * W, y = top * 0.7 + R() * (H - top * 0.7), t = j % 3;
      if (t === 0) s += `<path d="M${f(x)} ${f(y)}q4 -6 9 -1q4 -5 9 0q3 -3 6 1" fill="#7f9a42" stroke="#5a4020" stroke-width="1.4" stroke-linejoin="round"/>`;
      else if (t === 1) s += `<path d="M${f(x)} ${f(y)}l${f(5 + R() * 4)} ${f(2 + R() * 2)}" stroke="#5a3e24" stroke-width="2" stroke-linecap="round"/>`;
      else s += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(3.4 + R() * 2.4)}" ry="${f(4 + R() * 2.4)}" fill="#f2a83a" stroke="#5a3e24" stroke-width="1.4"/><path d="M${f(x - 1.4)} ${f(y - 2)}l1 -1.4" stroke="#ffe0a0" stroke-width="1.3" stroke-linecap="round"/>`; }
    // the grotto mouth: a golden sky through tree ferns and cycads
    const ax = Math.min(W * 0.46, 300), ay = top, mouth = arch(mid, ax, ay, k);
    s += `<clipPath id="stFern"><path d="${mouth}"/></clipPath><g clip-path="url(#stFern)">`;
    s += `<rect x="0" y="-20" width="${W}" height="${f(ay + 40)}" fill="#f6c25e"/><rect x="0" y="-20" width="${W}" height="${f(ay * 0.3 + 20)}" fill="#f0a54c"/>`;
    s += `<circle cx="${f(mid + 90 * k)}" cy="${f(ay * 0.5)}" r="${f(28 * k)}" fill="#fff0b0" ${ol(2)}/>`;
    s += `<path d="M0 ${f(ay * 0.84)}Q${f(W * 0.2)} ${f(ay * 0.7)} ${f(W * 0.4)} ${f(ay * 0.8)}T${f(W * 0.8)} ${f(ay * 0.74)}T${W} ${f(ay * 0.78)}V${f(ay + 10)}H0Z" fill="#8fae52" ${ol(2)}/>`;
    const treeFern = (x, h, sc) => { let t = `<path d="M${f(x - 3 * sc)} ${f(ay + 10)}Q${f(x - 5 * sc)} ${f(ay - h * 0.5)} ${f(x)} ${f(ay - h)}Q${f(x + 3 * sc)} ${f(ay - h * 0.5)} ${f(x + 3 * sc)} ${f(ay + 10)}Z" fill="#8a6a3a" ${ol(1.8)}/>`;
      [-150, -115, -70, -30, 10, 50, 95].forEach((a) => { t += fern(x, ay - h, 36 * sc, a, "#5f8a34"); }); return t; };
    s += treeFern(mid - 150 * k, ay * 0.62, k) + treeFern(mid + 30 * k, ay * 0.74, 1.1 * k) + treeFern(mid + 170 * k, ay * 0.55, 0.9 * k);
    s += `</g><path d="${mouth}" fill="none" ${ol(3)}/><path d="${mouth}" fill="none" stroke="#5a3e24" stroke-width="9" stroke-opacity=".5" transform="translate(0 5)"/>`;
    // ferns spilling down round the mouth's rim and out of the side walls
    const segL = [mid - ax, ay, mid - ax - 6, ay * 0.5, mid - ax + 30, ay * 0.12, mid - 60 * k, ay * 0.06], segR = [mid + 70 * k, ay * 0.07, mid + ax - 24, ay * 0.16, mid + ax + 8, ay * 0.5, mid + ax, ay];
    [[segL, 1], [segR, -1]].forEach(([sg, d]) => { [0.18, 0.4, 0.62, 0.86].forEach((t, i) => { const [x, y] = cub(sg, t); s += fern(x, y, (30 + i * 4) * k, d > 0 ? 60 + i * 12 : 120 - i * 12, i % 2 ? "#6f9a40" : "#86b050"); }); });
    for (let j = 0; j < Math.round(H / 110); j++) { const yy = top + 30 + j * 110 + R() * 40; s += fern(2, yy, 34 * k, 20 + R() * 30, j % 2 ? "#6f9a40" : "#86b050") + fern(W - 2, yy + 50, 34 * k, 160 - R() * 30, j % 2 ? "#86b050" : "#6f9a40"); }
    // amber lamps hanging from roots, each with its flat warm pool
    const lamps = W < 500 ? [[16, 120], [W - 16, 150]] : [[mid - ax + 24, 120], [mid + ax - 24, 140], [W * 0.06, 300], [W * 0.94, 330]];
    // the rock round each lamp lit honey-gold: a warm patch of wall in its own outline, like the light catching it
    lamps.forEach(([x, ly]) => { s += `<path d="M${f(x - 30 * k)} ${f(ly + 40 * k)}Q${f(x - 44 * k)} ${f(ly)} ${f(x - 20 * k)} ${f(ly - 34 * k)}Q${f(x + 8 * k)} ${f(ly - 50 * k)} ${f(x + 30 * k)} ${f(ly - 22 * k)}Q${f(x + 46 * k)} ${f(ly + 14 * k)} ${f(x + 24 * k)} ${f(ly + 44 * k)}Q${f(x)} ${f(ly + 56 * k)} ${f(x - 30 * k)} ${f(ly + 40 * k)}Z" fill="#c8904a" stroke="#7a5428" stroke-width="1.6"/>`;
      s += `<path d="M${f(x)} ${f(ly - 70)}Q${f(x + 6)} ${f(ly - 40)} ${f(x)} ${f(ly - 18 * k)}" fill="none" stroke="#5a4020" stroke-width="2.6" stroke-linecap="round"/>` + lamp(x, ly, 1.05 * k).replace(/#ffd27a/g, "#f2a83a"); });
    // the floor: mossy dirt, a Styracosaurus skull half dug out, a brush, ferns and an amber lantern
    const ly = H - 40;
    s += `<path d="M-4 ${f(ly + 6)}Q${f(W * 0.3)} ${f(ly - 4)} ${f(W * 0.6)} ${f(ly + 4)}T${f(W + 4)} ${f(ly + 2)}V${H + 4}H-4Z" fill="#6f8a3e" ${ol(2.4)}/>`;
    for (let x = 8; x < W; x += 26) s += `<path d="M${f(x)} ${f(ly + 18 + (x % 52 ? 6 : 0))}q4 -6 9 -1q4 -5 9 0" fill="none" stroke="#5a7430" stroke-width="2" stroke-linecap="round"/>`;
    if (z && z[1] - z[0] >= 90) {
      const y0 = z[0], h = Math.min(z[1], ly + 6) - y0, cx = mid, q = floorK(W), gy = y0 + h * 0.72;
      // big fronds and a cycad framing the dig
      s += fern(-4, gy - 30 * q, 90 * q, -30, "#6f9a40") + fern(-4, gy + 4, 80 * q, -55, "#86b050") + fern(W + 4, gy - 40 * q, 90 * q, -150, "#86b050") + fern(W + 4, gy, 76 * q, -125, "#6f9a40");
      const cyc = (x, y, sc) => { let t = `<path d="M${f(x - 7 * sc)} ${f(y)}Q${f(x - 9 * sc)} ${f(y - 22 * sc)} ${f(x - 5 * sc)} ${f(y - 30 * sc)}H${f(x + 5 * sc)}Q${f(x + 9 * sc)} ${f(y - 22 * sc)} ${f(x + 7 * sc)} ${f(y)}Z" fill="#a8823a" ${ol(1.8)}/><path d="M${f(x - 6 * sc)} ${f(y - 8 * sc)}l12 -4M${f(x - 7 * sc)} ${f(y - 17 * sc)}l13 -4" stroke="#7a5a26" stroke-width="1.4"/>`;
        [-160, -130, -100, -80, -50, -20].forEach((a) => { t += fern(x, y - 30 * sc, 34 * sc, a, a % 20 ? "#86b050" : "#6f9a40"); }); return t; };
      s += cyc(cx - 172 * q, gy + 10, q);
      s += `<path d="M${f(cx - 150 * q)} ${f(gy + 8)}Q${f(cx - 120 * q)} ${f(gy - 22 * q)} ${f(cx - 40 * q)} ${f(gy - 18 * q)}Q${f(cx + 60 * q)} ${f(gy - 26 * q)} ${f(cx + 140 * q)} ${f(gy - 6)}Q${f(cx + 156 * q)} ${f(gy + 8)} ${f(cx + 120 * q)} ${f(gy + 14)}H${f(cx - 130 * q)}Z" fill="#5c4026" ${ol(2.2)}/>`;
      s += fern(cx - 140 * q, gy + 4, 46 * q, -70, "#6f9a40") + fern(cx - 150 * q, gy + 6, 40 * q, -110, "#86b050") + fern(cx + 120 * q, gy + 2, 44 * q, -100, "#6f9a40");
      s += fossilAt("styraco-skull", cx - 54 * q, gy + 4 * q, 118 * q);
      s += `<path d="M${f(cx - 128 * q)} ${f(gy + 14)}Q${f(cx - 80 * q)} ${f(gy - 6 * q)} ${f(cx - 20 * q)} ${f(gy + 2 * q)}Q${f(cx + 40 * q)} ${f(gy - 8 * q)} ${f(cx + 128 * q)} ${f(gy + 6 * q)}V${f(gy + 18)}H${f(cx - 128 * q)}Z" fill="#6a4a2c" ${ol(2.2)}/>`;
      s += `<path d="M${f(cx - 128 * q)} ${f(gy + 14)}Q${f(cx - 80 * q)} ${f(gy - 6 * q)} ${f(cx - 20 * q)} ${f(gy + 2 * q)}Q${f(cx + 40 * q)} ${f(gy - 8 * q)} ${f(cx + 128 * q)} ${f(gy + 6 * q)}" fill="none" stroke="#7f9a42" stroke-width="4"/>`;
      // a chunk of amber with a leaf in it, a brush, and the lantern
      s += `<g transform="translate(${f(cx + 62 * q)} ${f(gy - 4 * q)}) scale(${f(q)})"><path d="M-16 6Q-20 -10 -4 -16Q14 -20 18 -4Q20 10 4 12Q-12 14 -16 6Z" fill="#f2a83a" ${ol(2)}/><path d="M-8 2Q0 -10 10 -4Q0 4 -8 2Z" fill="#a8823a" stroke="#7a5a26" stroke-width="1.2"/><path d="M-10 -8l4 -3" stroke="#ffe0a0" stroke-width="2" stroke-linecap="round"/></g>`;
      s += `<g transform="translate(${f(cx + 12 * q)} ${f(gy + 10 * q)}) rotate(-8) scale(${f(q)})"><rect x="-22" y="-2.6" width="30" height="5.2" rx="2.4" fill="#c08f5c" ${ol(1.6)}/><path d="M8 -4.6H20Q24 0 20 4.6H8Z" fill="#e8c27a" ${ol(1.6)}/><path d="M12 -3.6V3.6M16 -3.6V3.6" stroke="${O}" stroke-width="1"/></g>`;
      s += oilLamp(cx + 136 * q, gy + 8 * q, 1.05 * q).replace(/#ffd27a/g, "#f2a83a");
    }
    return s;
  }

  // ---------- 3 Jurassic: an ancient sea cliff full of ammonites, a sliver of evening sky at its top, the shore at its foot ----------
  function jurassic(W, H, z) {
    seed = 45;
    const k = Math.max(1, W / 390), top = Math.min(230, H * 0.26), mid = W / 2;
    // a sliver of apricot evening sky over the clifftop
    let s = `<rect width="${W}" height="${H}" fill="#f4b483"/><rect width="${W}" height="${f(top * 0.18)}" fill="#ef9a78"/>`;
    s += cloud(mid - 160 * k, top * 0.08, 0.7 * k, "#f9d0b0") + cloud(mid + 90 * k, top * 0.04, 0.55 * k, "#f9d0b0");
    // the clifftop: a ragged edge with tufts of horsetail, then the cliff's own layers of grey-teal rock
    let e = `M-10 ${f(top * 0.34)}`; for (let x = 0; x <= W + 30; x += 26) e += `L${f(x)} ${f(top * 0.34 + (R() - 0.5) * 14 + (x / W - 0.5) * 8)}`;
    s += `<path d="${e}L${W + 10} ${H + 40}H-10Z" fill="#7e9896" ${ol(2.4)}/>`;
    for (let x = 6; x < W; x += 22 + R() * 18) { const y = top * 0.34 - 4 + (R() - 0.5) * 8; s += `<path d="M${f(x)} ${f(y + 6)}V${f(y - 12)}M${f(x - 5)} ${f(y + 6)}l-2 -12M${f(x + 5)} ${f(y + 6)}l3 -11" stroke="#6c8f3a" stroke-width="2.4" stroke-linecap="round"/>`; }
    // the cliff's layers: blue-grey lias with golden bands between, like the real Jurassic Coast
    s += bandsDown(W, H, top * 0.5, ["#86a09d", "#6f8a89", "#c4ad7a", "#93aca7", "#647f80", "#7f9a96"], [52, 44, 30, 60, 46, 38], 3);
    // the layers' seams, and ammonites and belemnites set in the rock all over
    for (let j = 0; j < Math.round(W * H / 6000); j++) { const x = R() * W, y = top * 0.5 + R() * (H - top * 0.5), t = j % 5;
      if (t < 2) { const r = 6 + R() * 8; s += ammonite(x, y, r, j % 2 ? "#c9d4cc" : "#e6d4a4", "#4f6a6b") + `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="none" stroke="#4f6a6b" stroke-width="1.4"/>`; }
      else if (t === 2) s += `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(R() * 180)})"><path d="M-10 -2.4H6Q12 0 6 2.4H-10Z" fill="#c9a77e" stroke="#4f6a6b" stroke-width="1.4" stroke-linejoin="round"/></g>`;
      else if (t === 3) s += `<path d="M${f(x)} ${f(y)}h${f(10 + R() * 12)}" stroke="#58716f" stroke-width="2" stroke-linecap="round"/>`;
      else s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(1.4 + R() * 1.4)}" fill="#a9bdb7"/>`; }
    // two big ammonites up the sides where they show
    s += ammonite(14 * k, top + 70, 16 * k, "#b9c8bf", "#4f6a6b") + `<circle cx="${f(14 * k)}" cy="${f(top + 70)}" r="${f(16 * k)}" fill="none" ${ol(1.8)}/>`;
    s += ammonite(W - 14 * k, top + 190, 15 * k, "#b9c8bf", "#4f6a6b") + `<circle cx="${f(W - 14 * k)}" cy="${f(top + 190)}" r="${f(15 * k)}" fill="none" ${ol(1.8)}/>`;
    if (W >= 600) { [[W * 0.07, H * 0.45, 30], [W * 0.92, H * 0.62, 26], [W * 0.1, H * 0.78, 20]].forEach(([x, y, r]) => { s += ammonite(x, y, r, "#b9c8bf", "#4f6a6b") + `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="none" ${ol(2)}/>`; }); }
    // the foot of the cliff: a shingle shore, the sea lapping, a slab with an ichthyosaur in it, shells
    const ly = H - 64;
    s += `<path d="M-4 ${f(ly + 14)}Q${f(W * 0.3)} ${f(ly + 4)} ${f(W * 0.6)} ${f(ly + 10)}T${f(W + 4)} ${f(ly + 6)}V${H + 4}H-4Z" fill="#4fa3a8" ${ol(2.4)}/><path d="M-4 ${f(ly + 40)}Q${f(W * 0.4)} ${f(ly + 32)} ${f(W + 4)} ${f(ly + 42)}V${H + 4}H-4Z" fill="#3f8f96"/>`;
    for (let x = 0, i = 0; x < W; x += 30, i++) s += `<path d="M${f(x)} ${f(ly + 24 + (i % 2) * 22)}q8 -6 16 0" fill="none" stroke="#8fd0cc" stroke-width="2.4" stroke-linecap="round"/>`;
    if (z && z[1] - z[0] >= 90) {
      const y0 = z[0], h = Math.min(z[1], ly + 10) - y0, cx = mid, q = floorK(W), gy = y0 + h * 0.76;
      s += `<path d="M${f(cx - 175 * q)} ${f(gy + 16)}Q${f(cx - 140 * q)} ${f(gy - 10 * q)} ${f(cx - 40 * q)} ${f(gy - 8 * q)}Q${f(cx + 80 * q)} ${f(gy - 16 * q)} ${f(cx + 170 * q)} ${f(gy + 4)}V${f(gy + 22)}H${f(cx - 175 * q)}Z" fill="#d8c39a" ${ol(2.2)}/>`;
      for (let j = 0; j < 12; j++) s += `<ellipse cx="${f(cx - 160 * q + R() * 320 * q)}" cy="${f(gy + 8 + R() * 10)}" rx="${f(3 + R() * 2.4)}" ry="${f(2 + R() * 1.4)}" fill="${j % 2 ? "#a9a69e" : "#c4b48e"}" stroke="${O}" stroke-width="1.2"/>`;
      // the slab, tipped up, with the ichthyosaur pressed into it
      const sx = cx - 20 * q, sw = 178 * q, sh = 78 * q, sy = gy - sh;
      s += `<path d="M${f(sx - sw / 2)} ${f(sy + 12 * q)}L${f(sx + sw / 2 - 10 * q)} ${f(sy)}L${f(sx + sw / 2)} ${f(sy + sh - 4 * q)}L${f(sx - sw / 2 + 6 * q)} ${f(sy + sh + 4 * q)}Z" fill="#9fb4b0" ${ol(2.4)}/>`;
      s += skelAt("ichthyo", sx + 2 * q, sy + sh * 0.5, 156 * q, true);
      s += ammonite(sx + 70 * q, sy + 16 * q, 7 * q, "#c2d0c8", "#5f7a7b") + ammonite(sx - 72 * q, sy + sh - 14 * q, 6 * q, "#c2d0c8", "#5f7a7b");
      // a big loose ammonite on the shingle, and a snail
      s += ammonite(cx + 128 * q, gy - 2 * q, 17 * q, "#e0c890", "#9a7848") + `<circle cx="${f(cx + 128 * q)}" cy="${f(gy - 2 * q)}" r="${f(17 * q)}" fill="none" ${ol(2)}/>`;
      s += `<g transform="translate(${f(cx - 140 * q)} ${f(gy + 8)}) scale(${f(q)})"><path d="M-12 4Q-14 -4 -6 -4H8Q14 -4 14 4Z" fill="#c9b08a" ${ol(1.6)}/><circle cx="0" cy="-4" r="8" fill="#e0a06a" ${ol(1.6)}/><path d="M0 -4m-4 0a4 4 0 1 1 4 4" fill="none" stroke="${O}" stroke-width="1.4"/><path d="M12 -4l2 -6M9 -4l0 -6" stroke="${O}" stroke-width="1.4" stroke-linecap="round"/></g>`;
    }
    return s;
  }

  // ---------- 4 Triassic: deep in a red desert slot canyon, tall buttes and hoodoos ----------
  function triassic(W, H, z) {
    seed = 57;
    const k = Math.max(1, W / 390), top = Math.min(240, H * 0.27), mid = W / 2;
    let s = `<rect width="${W}" height="${H}" fill="#b5503a"/>`;
    // deep in a slot canyon: only a band of hot sky shows far up, over far mesas
    const sky = top * 0.62;
    s += `<rect x="0" y="0" width="${W}" height="${f(sky)}" fill="#f6c46a"/><rect x="0" y="0" width="${W}" height="${f(sky * 0.3)}" fill="#f2a95a"/>`;
    s += cloud(mid - 150 * k, sky * 0.08, 0.55 * k, "#fbd9a0") + cloud(mid + 90 * k, sky * 0.16, 0.45 * k, "#fbd9a0");
    s += `<path d="M0 ${f(sky * 0.74)}H${f(mid - 120 * k)}L${f(mid - 108 * k)} ${f(sky * 0.58)}H${f(mid - 30 * k)}L${f(mid - 22 * k)} ${f(sky * 0.68)}H${f(mid + 60 * k)}L${f(mid + 70 * k)} ${f(sky * 0.54)}H${f(mid + 150 * k)}L${f(mid + 160 * k)} ${f(sky * 0.72)}H${W}V${f(sky + 20)}H0Z" fill="#e8946a" ${ol(2)}/>`;
    // the canyon's far floor and back wall: red beds in wavy layers, with cross-bedding lines and little pale nodules
    s += bandsDown(W, H, sky * 0.86, ["#d17a4c", "#c25b3c", "#b04c36", "#cf6e45", "#a54530", "#bd583a"], [30, 54, 36, 46], 5);
    for (let j = 0; j < Math.round(W * H / 5000); j++) { const x = R() * W, y = sky + R() * (H - sky), t = j % 3;
      if (t === 0) s += `<path d="M${f(x)} ${f(y)}q8 -5 18 -6M${f(x + 4)} ${f(y + 5)}q8 -5 18 -6" fill="none" stroke="#933c28" stroke-width="1.8" stroke-linecap="round"/>`;
      else if (t === 1) s += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(2.6 + R() * 2)}" ry="${f(1.8 + R())}" fill="#e8a07a"/>`;
      else s += `<path d="M${f(x)} ${f(y)}h${f(8 + R() * 10)}" stroke="#de8a5c" stroke-width="2" stroke-linecap="round"/>`; }
    // the canyon walls: tall stepped buttes up each side, banded in their own layers (they frame the cliff)
    const butte = (side) => { const bw = W < 600 ? 34 * k : W * 0.13, xe = side > 0 ? -10 : W + 10, x0 = side > 0 ? bw : W - bw, cols = ["#c8643f", "#a54530", "#d4794a", "#b5503a", "#c25b3c"];
      let t = `<path d="M${f(xe)} ${f(sky * 0.18)}H${f(x0 - side * 14)}L${f(x0 - side * 8)} ${f(sky * 0.3)}H${f(x0)}L${f(x0 + side * 6)} ${f(sky * 0.5)}V${H + 10}H${f(xe)}Z" fill="#c25b3c" ${ol(2.6)}/>`;
      for (let y = sky * 0.36, i = 0; y < H; y += 34 + (i % 3) * 16, i++) t += `<path d="M${f(xe)} ${f(y)}H${f(x0 + side * 6)}" stroke="${cols[i % 5]}" stroke-width="${10 + (i % 2) * 6}"/><path d="M${f(xe)} ${f(y - 6 - (i % 2) * 3)}H${f(x0 + side * 6)}" stroke="#933c28" stroke-width="1.6"/>`;
      return t + `<path d="M${f(x0 + side * 6)} ${f(sky * 0.5)}V${H + 10}" stroke="${O}" stroke-width="2.6"/>`; };
    s += butte(1) + butte(-1);
    // the canyon floor: rippled sand, hoodoos, a slab with a Coelophysis in it, a pick and a brush
    const ly = H - 40;
    s += `<path d="M-4 ${f(ly + 4)}Q${f(W * 0.3)} ${f(ly - 6)} ${f(W * 0.6)} ${f(ly + 2)}T${f(W + 4)} ${f(ly)}V${H + 4}H-4Z" fill="#e3a06a" ${ol(2.4)}/>`;
    for (let x = 10; x < W; x += 44) s += `<path d="M${f(x)} ${f(ly + 22)}q10 -5 20 0" fill="none" stroke="#c98352" stroke-width="2" stroke-linecap="round"/>`;
    if (z && z[1] - z[0] >= 90) {
      const y0 = z[0], h = Math.min(z[1], ly + 4) - y0, cx = mid, q = floorK(W), gy = y0 + h * 0.74;
      // hoodoos at the back: banded pillars of soft rock, each with a harder cap stone
      const hoodoo = (x, w, h) => { const yb = gy + 4, yt = yb - h, hw = w / 2;
        // a lumpy column of soft banded rock, bulging and pinching as it goes up, with a hard boulder balanced on top
        const L = [[1, 0], [0.86, 0.22], [0.98, 0.42], [0.8, 0.62], [0.9, 0.8], [0.78, 1]], side = (sg) => L.map(([wd, p]) => [x + sg * hw * wd, yb - h * p]);
        const l = side(-1), r = side(1).reverse();
        let d = `M${f(l[0][0])} ${f(l[0][1])}`; for (let i = 1; i < l.length; i++) d += `Q${f(l[i - 1][0] + (l[i][0] - l[i - 1][0]) * 0.5 - hw * 0.08)} ${f((l[i - 1][1] + l[i][1]) / 2)} ${f(l[i][0])} ${f(l[i][1])}`;
        d += `L${f(r[0][0])} ${f(r[0][1])}`; for (let i = 1; i < r.length; i++) d += `Q${f(r[i - 1][0] + (r[i][0] - r[i - 1][0]) * 0.5 + hw * 0.08)} ${f((r[i - 1][1] + r[i][1]) / 2)} ${f(r[i][0])} ${f(r[i][1])}`;
        let t = `<path d="${d}Z" fill="#c8643f" ${ol(2.2)}/>`;
        [0.2, 0.42, 0.62, 0.8].forEach((p, i) => { t += `<path d="M${f(x - hw * 0.7)} ${f(yb - h * p)}Q${f(x)} ${f(yb - h * p + 3)} ${f(x + hw * 0.7)} ${f(yb - h * p)}" fill="none" stroke="${i % 2 ? "#a54530" : "#e08a5c"}" stroke-width="3" stroke-linecap="round"/>`; });
        return t + `<path d="M${f(x - hw * 1.1)} ${f(yt + 4)}Q${f(x - hw * 1.2)} ${f(yt - hw * 0.7)} ${f(x - hw * 0.2)} ${f(yt - hw * 0.8)}Q${f(x + hw * 1.25)} ${f(yt - hw * 0.75)} ${f(x + hw * 1.05)} ${f(yt + 4)}Z" fill="#8c6a58" ${ol(2.2)}/><path d="M${f(x - hw * 0.6)} ${f(yt - hw * 0.45)}q${f(hw * 0.3)} ${f(-hw * 0.15)} ${f(hw * 0.6)} ${f(-hw * 0.1)}" stroke="#b08e7a" stroke-width="2" stroke-linecap="round" fill="none"/>`; };
      s += hoodoo(cx - 118 * q, 44 * q, Math.min(h * 0.85, 128 * q)) + hoodoo(cx - 70 * q, 34 * q, Math.min(h * 0.6, 88 * q)) + hoodoo(cx + 152 * q, 38 * q, Math.min(h * 0.75, 110 * q));
      s += `<path d="M${f(cx - 170 * q)} ${f(gy + 14)}Q${f(cx - 120 * q)} ${f(gy - 16 * q)} ${f(cx - 20 * q)} ${f(gy - 12 * q)}Q${f(cx + 90 * q)} ${f(gy - 20 * q)} ${f(cx + 170 * q)} ${f(gy + 6)}V${f(gy + 20)}H${f(cx - 170 * q)}Z" fill="#e3a06a" ${ol(2.2)}/>`;
      // a dig's tools left on the sand: a pick and a brush by a few loose stones
      s += `<g transform="translate(${f(cx - 128 * q)} ${f(gy + 8)}) rotate(-62) scale(${f(q * 0.85)})"><rect x="-3" y="-66" width="6" height="66" rx="2" fill="#c08f5c" ${ol(2)}/><path d="M-22 -60Q0 -74 22 -60L19 -56Q0 -66 -19 -56Z" fill="#8e8a84" ${ol(2)}/></g>`;
      s += `<g transform="translate(${f(cx - 62 * q)} ${f(gy + 10 * q)}) rotate(-8) scale(${f(q)})"><rect x="-22" y="-2.6" width="30" height="5.2" rx="2.4" fill="#c08f5c" ${ol(1.6)}/><path d="M8 -4.6H20Q24 0 20 4.6H8Z" fill="#e8c27a" ${ol(1.6)}/><path d="M12 -3.6V3.6M16 -3.6V3.6" stroke="${O}" stroke-width="1"/></g>`;
      [[-168, 4, 7], [-96, 8, 5], [-30, 6, 6], [150, 10, 6]].forEach(([dx, dy, r]) => { s += `<ellipse cx="${f(cx + dx * q)}" cy="${f(gy + dy)}" rx="${f(r * q)}" ry="${f(r * 0.7 * q)}" fill="#b5503a" ${ol(1.6)}/>`; });
      // the slab with a whole Coelophysis in it
      const sx = cx + 58 * q, sw2 = 150 * q, sh = 80 * q, sy = gy - sh + 2 * q;
      s += `<path d="M${f(sx - sw2 / 2)} ${f(sy + 10 * q)}L${f(sx + sw2 / 2 - 8 * q)} ${f(sy)}L${f(sx + sw2 / 2)} ${f(sy + sh)}L${f(sx - sw2 / 2 + 4 * q)} ${f(sy + sh + 4 * q)}Z" fill="#d4794a" ${ol(2.4)}/>`;
      s += skelAt("coelo", sx, sy + sh - 6 * q, 140 * q);
    }
    return s;
  }

  // ---------- 5 Permian: deep dark ancient bedrock, softly glowing minerals, a mine shaft and its ladder going up ----------
  function permian(W, H, z) {
    seed = 69;
    const k = Math.max(1, W / 390), top = Math.min(240, H * 0.27), mid = W / 2;
    let s = `<rect width="${W}" height="${H}" fill="#3a332d"/>`;
    // blocky bedrock: big angular slabs in dark plums and greys, with pale mineral veins
    s += bandsDown(W, H, -10, ["#443b33", "#383029", "#4c423a", "#332c26", "#41382f", "#3b332c"], [70, 54, 88, 62], 0, 46);
    for (let j = 0; j < Math.round(W * H / 5200); j++) { const x = R() * W, y = R() * H, t = j % 3;
      if (t === 0) s += `<path d="M${f(x)} ${f(y)}l${f(6 + R() * 8)} ${f(4 + R() * 4)}l${f(4 + R() * 6)} ${f(-6 - R() * 3)}l${f(6 + R() * 5)} ${f(3)}" fill="none" stroke="#6e6258" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`;
      else if (t === 1) s += `<path d="M${f(x)} ${f(y)}l${f(7 + R() * 5)} ${f(-4)}l${f(4)} ${f(6)}l${f(-8)} ${f(3)}Z" fill="#544a40"/>`;
      else s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(1.2 + R())}" fill="#82745f"/>`; }
    // the shaft going up out of sight: a tiny far square of daylight, mine timbers framing it
    s += `<path d="M${f(mid - 90 * k)} 0H${f(mid + 90 * k)}L${f(mid + 70 * k)} ${f(top * 0.7)}H${f(mid - 70 * k)}Z" fill="#2a2420" ${ol(2.4)}/>`;
    s += `<rect x="${f(mid - 16 * k)}" y="${f(top * 0.08)}" width="${f(32 * k)}" height="${f(20 * k)}" fill="#9fd0e6"/><path d="M${f(mid - 10 * k)} ${f(top * 0.08 + 12 * k)}h${f(12 * k)}a3 3 0 0 0 0 -6h-2a4 4 0 0 0 -8 1a2.6 2.6 0 0 0 -2 5Z" fill="#f6efe2"/><rect x="${f(mid - 16 * k)}" y="${f(top * 0.08)}" width="${f(32 * k)}" height="${f(20 * k)}" fill="none" stroke="#8a6446" stroke-width="${f(4 * k)}"/><rect x="${f(mid - 18 * k)}" y="${f(top * 0.08 - 2 * k)}" width="${f(36 * k)}" height="${f(24 * k)}" fill="none" ${ol(1.6)}/>`;
    const post = (x) => `<rect x="${f(x - 9 * k)}" y="${f(top * 0.36)}" width="${f(18 * k)}" height="${H}" fill="#8a6446" ${ol(2.4)}/><path d="M${f(x - 3 * k)} ${f(top * 0.42)}V${H}" stroke="#735238" stroke-width="2.2"/>`;
    const ax = Math.min(W * 0.46, 300), px0 = Math.max(10 * k, mid - ax - 4), px1 = Math.min(W - 10 * k, mid + ax + 4), by = top * 0.36;
    s += post(px0) + post(px1);
    s += `<rect x="${f(px0 - 16 * k)}" y="${f(by - 10 * k)}" width="${f(px1 - px0 + 32 * k)}" height="${f(16 * k)}" rx="3" fill="#94704e" ${ol(2.4)}/><path d="M${f(px0)} ${f(by - 3 * k)}H${f(px1)}" stroke="#7a5a3e" stroke-width="2"/>`;
    // a rope ladder down the left post's side, a rope and bucket on the right
    const lx = px0 + 22 * k;
    s += `<path d="M${f(lx - 7 * k)} ${f(by + 6)}V${f(top + 40)}M${f(lx + 7 * k)} ${f(by + 6)}V${f(top + 40)}" stroke="#c9a77e" stroke-width="2.4"/>`;
    for (let y = by + 18; y < top + 36; y += 14) s += `<path d="M${f(lx - 7 * k)} ${f(y)}H${f(lx + 7 * k)}" stroke="#a8774f" stroke-width="3" stroke-linecap="round"/>`;
    const rx = px1 - 22 * k;
    s += `<path d="M${f(rx)} ${f(by + 6)}V${f(top - 10)}" stroke="#c9a77e" stroke-width="2.4"/><path d="M${f(rx - 9 * k)} ${f(top - 10)}H${f(rx + 9 * k)}L${f(rx + 7 * k)} ${f(top + 6)}H${f(rx - 7 * k)}Z" fill="#8e7a68" ${ol(1.8)}/><path d="M${f(rx - 9 * k)} ${f(top - 10)}Q${f(rx)} ${f(top - 22)} ${f(rx + 9 * k)} ${f(top - 10)}" fill="none" ${ol(1.6)}/>`;
    // glowing minerals: bright crystal clusters in the dark walls
    const GEM = [["#8fe0d0", "#5fbfb0"], ["#ffb88a", "#ec8f5e"], ["#ffd27a", "#e8a84a"]];
    const spots = W < 600 ? [[8, top + 90, 0], [W - 8, top + 200, 1], [10, top + 320, 2], [W - 10, top + 420, 0]] : [[W * 0.06, H * 0.32, 0], [W * 0.94, H * 0.4, 1], [W * 0.08, H * 0.62, 2], [W * 0.92, H * 0.74, 0], [W * 0.1, H * 0.86, 1]];
    // each cluster on its own little ledge of rock, a glint or two catching it (flat shapes, no halo)
    spots.forEach(([x, y, g], i) => { const G = GEM[g]; s += `<path d="M${f(x - 18 * k)} ${f(y + 4)}Q${f(x)} ${f(y - 4)} ${f(x + 18 * k)} ${f(y + 4)}L${f(x + 12 * k)} ${f(y + 12)}H${f(x - 12 * k)}Z" fill="#5a4e44" ${ol(1.8)}/>` + crystals(x, y + 2, 0.8 * k, [G[0], G[1]]) + SPARK(x + (i % 2 ? -12 : 12) * k, y - 22 * k, 0.5 * k, G[0]); });
    // the floor: bedrock with a whole Dimetrodon laid in a slab, more crystals, a mine cart on its rails, a lantern
    const ly = H - 40;
    s += `<path d="M-4 ${f(ly + 4)}L${f(W * 0.3)} ${f(ly - 6)}L${f(W * 0.62)} ${f(ly + 2)}L${f(W + 4)} ${f(ly - 4)}V${H + 4}H-4Z" fill="#2e2823" ${ol(2.4)}/>`;
    if (z && z[1] - z[0] >= 90) {
      const y0 = z[0], h = Math.min(z[1], ly + 4) - y0, cx = mid, q = floorK(W), gy = y0 + h * 0.74;
      // a slab of pale old stone with the fossil in it, lit by the crystals next to it
      const sx = cx - 10 * q, sw2 = 172 * q, sh = 78 * q, sy = gy - sh;
      s += `<path d="M${f(sx - sw2 / 2)} ${f(sy + 16 * q)}L${f(sx - sw2 / 2 + 20 * q)} ${f(sy)}H${f(sx + sw2 / 2 - 14 * q)}L${f(sx + sw2 / 2)} ${f(sy + 18 * q)}V${f(sy + sh)}H${f(sx - sw2 / 2)}Z" fill="#6a5e52" ${ol(2.4)}/>`;
      s += skelAt("dimetro", sx, sy + sh - 6 * q, 150 * q);
      s += crystals(cx + 118 * q, gy + 4 * q, 1.1 * q, [GEM[0][0], GEM[0][1]]) + crystals(cx - 172 * q, gy + 6 * q, 0.9 * q, [GEM[1][0], GEM[1][1]]) + SPARK(cx + 136 * q, gy - 30 * q, 0.6 * q, GEM[0][0]) + SPARK(cx - 158 * q, gy - 24 * q, 0.5 * q, GEM[1][0]);
      // rails and a little mine cart
      s += `<path d="M${f(cx - 190 * q)} ${f(gy + 18)}H${f(cx + 190 * q)}" stroke="#8e8a84" stroke-width="4"/><path d="M${f(cx - 190 * q)} ${f(gy + 18)}H${f(cx + 190 * q)}" stroke="${O}" stroke-width="1.2" stroke-dasharray="3 12"/>`;
      s += `<g transform="translate(${f(cx - 128 * q)} ${f(gy + 12)}) scale(${f(q)})"><path d="M-22 -22H22L18 0H-18Z" fill="#8a6446" ${ol(2)}/><path d="M-20 -14H20" stroke="#735238" stroke-width="2"/><path d="M-14 -22L-10 -30L-2 -24L6 -32L14 -22Z" fill="#9aa0a8" ${ol(1.6)}/><circle cx="-11" cy="2" r="5" fill="#5c5662" ${ol(1.8)}/><circle cx="11" cy="2" r="5" fill="#5c5662" ${ol(1.8)}/></g>`;
      s += oilLamp(cx - 92 * q, gy + 16, 0.95 * q);   // a miner's lantern: the one warm light this deep
    }
    return s;
  }

  // ---------- A: amber: looking out through warm honey-gold resin ----------
  function amber(W, H) {
    seed = 5;
    let s = `<rect width="${W}" height="${H}" fill="#e7a23c"/>`;
    // soft flat swirls of darker and lighter resin
    for (let j = 0; j < Math.round(W * H / 26000) + 6; j++) { const x = R() * W, y = R() * H, rx = 40 + R() * 90, ry = 26 + R() * 50;
      s += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" transform="rotate(${f(R() * 60 - 30)} ${f(x)} ${f(y)})" fill="${j % 2 ? "#dc922f" : "#efb556"}"/>`; }
    // bubbles, little leaves, seeds and a tiny beetle caught in it
    for (let j = 0; j < Math.round(W * H / 9000); j++) { const x = R() * W, y = R() * H, r = 2.4 + R() * 5;
      s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="#f6c878" stroke="#b9741f" stroke-width="1.4"/><path d="M${f(x - r * 0.45)} ${f(y - r * 0.2)}a${f(r * 0.5)} ${f(r * 0.5)} 0 0 1 ${f(r * 0.4)} ${f(-r * 0.35)}" stroke="#fff1c8" stroke-width="1.3" fill="none" stroke-linecap="round"/>`; }
    for (let j = 0; j < Math.round(W * H / 30000) + 3; j++) { const x = R() * W, y = R() * H, a = R() * 360;
      s += `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(a)})"><path d="M0 0Q8 -8 18 0Q8 8 0 0Z" fill="#a8823a" stroke="#7a5a26" stroke-width="1.4"/><path d="M0 0H15" stroke="#7a5a26" stroke-width="1.1"/></g>`; }
    s += `<g opacity=".8">${fern(W * 0.08, H * 0.2, 70, -60, "#9c7430")}${fern(W * 0.9, H * 0.86, 80, -120, "#9c7430")}</g>`;
    const bx = W * 0.86, by = H * 0.14;
    s += `<g transform="translate(${f(bx)} ${f(by)}) rotate(-24)"><ellipse cx="0" cy="0" rx="9" ry="12" fill="#6e4a2a" ${ol(1.6)}/><path d="M0 -12V12" stroke="#4f331c" stroke-width="1.4"/><circle cx="0" cy="-13.5" r="4" fill="#5a3c22" ${ol(1.4)}/><path d="M-9 -4l-5 -3M9 -4l5 -3M-9 4l-5 2M9 4l5 2" stroke="#5a3c22" stroke-width="1.6" stroke-linecap="round"/></g>`;
    return s;
  }

  // ---------- B: the bone wall: a warm sandy dig wall full of fossil prints ----------
  function bone(W, H, z) {
    seed = 3;
    let s = `<rect width="${W}" height="${H}" fill="#d6a265"/>`;
    const bands = ["#cf9858", "#ddae72", "#c88f50", "#d9a96a", "#c48b4d"];
    let y = 0, i = 0;
    while (y < H) { const h = 70 + (i % 3) * 30, b = i % 2 ? 6 : -6; s += `<path d="M-10 ${f(y)}Q${f(W / 2)} ${f(y + b)} ${W + 10} ${f(y)}V${f(y + h)}Q${f(W / 2)} ${f(y + h + b)} -10 ${f(y + h)}Z" fill="${bands[i % bands.length]}"/>`; y += h; i++; }
    const P = "#b97f44", Q = "#a56f3a";
    const prints = [];
    for (let j = 0; j < Math.round(W * H / 22000) + 4; j++) prints.push([R() * W, R() * H, j % 4]);
    prints.forEach(([x, yy, t]) => {
      if (t === 0) s += ammonite(x, yy, 12 + R() * 10, P, Q);
      else if (t === 1) s += `<g opacity=".9">${fern(x, yy, 50 + R() * 30, -40 - R() * 90, Q)}</g>`;
      else if (t === 2) s += fishPrint(x, yy, 0.8 + R() * 0.5, Q);
      else s += `<g transform="translate(${f(x)} ${f(yy)}) rotate(${f(R() * 180)})"><path d="M-14 -2.4h28a4 4 0 1 1 3 4 4 4 0 1 1 -3 4h-28a4 4 0 1 1 -3 -4 4 4 0 1 1 3 -4Z" fill="${P}"/></g>`;
    });
    // the dig's string line, pegged across the top
    s += `<path d="M0 ${f(H * 0.06)}Q${f(W / 2)} ${f(H * 0.075)} ${W} ${f(H * 0.06)}" fill="none" stroke="#f3e2c4" stroke-width="2"/>`;
    if (z) s += bonePrints(W, z);
    return s;
  }

  // the five eras' places (the default: the backdrop follows the dig down), then the two fixed backdrops in Settings
  const BACKDROPS = [
    { id: "iceage", name: "Ice Age: a glacier cave", theme: "#84b5cf" },
    { id: "cretaceous", name: "Cretaceous: a fern grotto", theme: "#946838" },
    { id: "jurassic", name: "Jurassic: a sea cliff", theme: "#7e9896" },
    { id: "triassic", name: "Triassic: a red canyon", theme: "#b5503a" },
    { id: "permian", name: "Permian: deep bedrock", theme: "#3a332d" },
    { id: "amber", name: "Amber", theme: "#e7a23c" },
    { id: "bone", name: "Bone wall", theme: "#d6a265" },
  ];
  // the rock you dig through between two eras' places (the descent's band, W x G): wavy layers in the two eras' own
  // rock colours, top era first, with pebbles and a fossil or two; for the ride back up (up), every era's in cliff order
  const ORDER = ["iceage", "cretaceous", "jurassic", "triassic", "permian"];
  function shaft(W, G, from, to, up) {
    seed = 81;
    const eras = up ? ORDER : [from, to].filter((e) => ERA_ROCKS[e]);
    const cols = eras.flatMap((e) => { const r = ERA_ROCKS[e]; return up ? [r[1].face, r[3].face] : [r[1].face, r[3].face, r[2].face]; });
    const n = cols.length, bh = G / n;
    let s = `<rect width="${f(W)}" height="${f(G)}" fill="${cols[0]}"/>`;
    cols.forEach((c, i) => { const y = i * bh, b = i % 2 ? 7 : -7;
      s += `<path d="M-10 ${f(y)}Q${f(W * 0.3)} ${f(y + b)} ${f(W * 0.6)} ${f(y - b * 0.5)}T${f(W + 10)} ${f(y + b * 0.4)}V${f(G + 10)}H-10Z" fill="${c}"/><path d="M-10 ${f(y)}Q${f(W * 0.3)} ${f(y + b)} ${f(W * 0.6)} ${f(y - b * 0.5)}T${f(W + 10)} ${f(y + b * 0.4)}" fill="none" ${ol(2.4)}/>`;
      for (let j = 0; j < Math.max(3, Math.round(W / 70)); j++) { const x = R() * W, yy = y + bh * (0.3 + R() * 0.5);
        s += j % 4 === 0 ? ammonite(x, yy, 5 + R() * 4, "#f1e3c4", "#8a6a50") : `<ellipse cx="${f(x)}" cy="${f(yy)}" rx="${f(3 + R() * 4)}" ry="${f(2 + R() * 2)}" fill="${cols[(i + 2) % n]}" ${ol(1.4)}/>`; } });
    return `<svg viewBox="0 0 ${f(W)} ${f(G)}" width="${f(W)}" height="${f(G)}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${s}</svg>`;
  }
  // id: an era id, "amber" or "bone"; z: the free floor under the cliff, [top, bottom] in page pixels (optional)
  function backdrop(id, W, H, z) {
    const fn = { iceage, cretaceous, jurassic, triassic, permian, amber, bone }[id] || iceage;
    return `<svg viewBox="0 0 ${f(W)} ${f(H)}" width="${f(W)}" height="${f(H)}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${fn(W, H, z)}</svg>`;
  }

  const ornament = () => svg(ammonite(20, 20, 15, "#f2dcb0", "#c98d5a") + `<circle cx="20" cy="20" r="15" fill="none" ${ol(2)}/>`);
  const favicon = () => svg(`<rect x="2" y="2" width="36" height="36" rx="9" fill="#eab676" ${ol(2.4)}/>` + ammonite(20, 20, 12, "#f8eed6", "#b67a44") + `<circle cx="20" cy="20" r="12" fill="none" ${ol(2)}/>`);
  const museumIcon = () => svg(`<path d="M5 15L20 6L35 15Z" fill="#e3a473" ${ol(2)}/><rect x="7" y="15" width="26" height="15" fill="#f7dcb6" ${ol(2)}/><path d="M13 17V28M20 17V28M27 17V28" stroke="${O}" stroke-width="2"/><rect x="4" y="30" width="32" height="5" rx="1.5" fill="#e3a473" ${ol(2)}/>`);
  // the fossil book on the bar: a brown field book with a bone on its cover
  const bookIcon = () => svg(`<path d="M8 7h21a3 3 0 0 1 3 3v21a2 2 0 0 1-2 2H10a3 3 0 0 1-3-3V9a2 2 0 0 1 1-2Z" fill="#c8613d" ${ol(2)}/><path d="M11 7v26" stroke="${O}" stroke-width="2"/><rect x="29" y="11" width="4" height="18" rx="1" fill="#f7dcb6" ${ol(1.4)}/><path d="M16.5 17.5a2 2 0 1 1 2.5-2.5L24 20a2 2 0 1 1-2.5 2.5Z" fill="#f7e8c8" ${ol(1.6)}/>`);
  return { ROCKS, ERA_ROCKS, rocks, setEra, setJuice, setMarks, marks: () => marks, block, special, backdrop, shaft, BACKDROPS, ornament, favicon, museumIcon, bookIcon, lamp, oilLamp, SPARK };
})();
