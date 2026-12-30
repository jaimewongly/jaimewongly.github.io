/* Strata: the drawings that aren't bones: the five rocks, the special blocks, the fossil block, the three backdrops
 * (A amber, B bone wall, C the lantern-lit cave dig at dusk: the default), icons and the ornament.
 * Flat fills, the one outline #7a4e32, round joins, no gradients or glows.
 *
 *   STRATA_SCENE.ROCKS               -> [{ id, name, face, lip }] the five rocks, in kind order
 *   STRATA_SCENE.block(cell)         -> an <svg> string (40 x 40) for a board cell
 *   STRATA_SCENE.backdrop(id, W, H)  -> the full-screen scene <svg> behind the page ("cave" | "amber" | "bone")
 *   STRATA_SCENE.BACKDROPS, .special(name) (a picture for How to play), .ornament(), .favicon(), .museumIcon() */
window.STRATA_SCENE = (() => {
  "use strict";
  const O = "#7a4e32";
  const f = (n) => Math.round(n * 100) / 100;
  const ol = (w = 2) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  let seed = 7; const R = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

  // ---------- the five rocks ----------
  const ROCKS = [
    { id: "sand", name: "sandstone", face: "#ecc47e", lip: "#d2a25c", tex: () => [10, 17, 25].map((d, i) => `<path d="M${6 + (i % 2) * 5} ${d}H${22 + (i % 2) * 8}M${27 - (i % 2) * 6} ${d + 1}H33" stroke="#cf9c57" stroke-width="1.5" stroke-linecap="round"/>`).join("") },
    { id: "shale", name: "grey shale", face: "#a9a69e", lip: "#8b887f", tex: () => [[8, 10], [20, 8], [12, 20], [26, 19], [9, 27], [22, 26]].map(([a, b], i) => `<path d="M${a} ${b}l${6 + (i % 3)} -2.2" stroke="${i % 2 ? "#c4c2ba" : "#8b887f"}" stroke-width="1.7" stroke-linecap="round"/>`).join("") },
    { id: "lime", name: "limestone", face: "#f2e3c2", lip: "#dcc69c", tex: () => [[10, 11, 1.7], [27, 9, 1.3], [18, 20, 1.4], [31, 23, 1.7], [9, 26, 1.2]].map(([a, b, r]) => `<circle cx="${a}" cy="${b}" r="${r}" fill="#d3bd92"/>`).join("") + `<path d="M19 27.5h6" stroke="#c9ae82" stroke-width="1.5" stroke-linecap="round"/>` },
    { id: "clay", name: "red clay", face: "#cf6e52", lip: "#b25640", tex: () => [[11, 11, 3, 2.2], [26, 14, 2.4, 1.8], [16, 24, 2.6, 2], [30, 26, 2, 1.6]].map(([a, b, rx, ry]) => `<ellipse cx="${a}" cy="${b}" rx="${rx}" ry="${ry}" fill="#b85a43"/>`).join("") + `<path d="M20 9h4" stroke="#e08f72" stroke-width="1.5" stroke-linecap="round"/>` },
    { id: "coal", name: "coal", face: "#544840", lip: "#3f352f", tex: () => `<path d="M8 12l7-4l6 5l-6 4Z" fill="#6c6058"/><path d="M22 20l6-3l5 5l-6 3Z" fill="#6c6058"/><path d="M10 25l5-2l3 3l-5 2Z" fill="#6c6058"/><path d="M12 10.5l3-1.6" stroke="#9a8e84" stroke-width="1.4" stroke-linecap="round"/>` },
  ];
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
    crystal: () => tile("#d8ebe6", "#b4d3cc", `<path d="M9 33L11 18L16 12L19 19L18 33Z" fill="#8fd0c6" ${ol(1.6)}/><path d="M16 33L19 12L24 5L28 13L26 33Z" fill="#b6e6dd" ${ol(1.6)}/><path d="M25 33L28 20L32 16L34 24L32 33Z" fill="#8fd0c6" ${ol(1.6)}/>` +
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
  function block(x) {
    if (!x) return "";
    if (x.sp === "fossil") return svg(fossilBlock(x.piece));
    if (ORE[x.sp]) return svg(ORE[x.sp]());
    const rk = ROCKS[x.k] || ROCKS[0];
    let inner = tile(rk.face, rk.lip, rk.tex());
    if (MARK[x.sp]) inner += MARK[x.sp]();
    if (x.sp === "set") inner += setDial(x.n);
    return svg(inner);
  }
  // a picture of a special, for How to play and its first-time tip
  function special(name) {
    if (ORE[name]) return svg(ORE[name]());
    const base = { gold: 0, fault: 3, fall: 1, set: 2 }[name];
    return block({ k: base == null ? 0 : base, sp: name, n: 6 });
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
  // the free floor under the cliff (the space the finds tray had; Jaime 2026-12-30: "more bone stuff, like some dinosaur
  // skulls, in that free space"): C a little dig in the cave floor, B big fossil prints in the wall. Never behind the board.
  function caveDig(W, z) {
    const y0 = z[0], y1 = z[1], h = y1 - y0; if (h < 90) return "";
    const cx = W / 2, k = Math.min(1.25, Math.max(0.8, Math.min(W, 520) / 390)), gy = y0 + h * 0.72;
    let s = `<path d="M${f(cx - 150 * k)} ${f(gy + 8)}Q${f(cx - 120 * k)} ${f(gy - 22 * k)} ${f(cx - 40 * k)} ${f(gy - 18 * k)}Q${f(cx + 60 * k)} ${f(gy - 26 * k)} ${f(cx + 140 * k)} ${f(gy - 6)}Q${f(cx + 156 * k)} ${f(gy + 8)} ${f(cx + 120 * k)} ${f(gy + 14)}H${f(cx - 130 * k)}Z" fill="#59402f" ${ol(2.2)}/>`;
    // a Styracosaurus skull half out of the dirt, and a run of sabre-cat ribs beside it
    s += fossilAt("styraco-skull", cx - 58 * k, gy + 4 * k, 118 * k);
    s += fossilAt("smilodon-body", cx + 70 * k, gy + 2 * k, 96 * k);
    s += `<path d="M${f(cx - 128 * k)} ${f(gy + 14)}Q${f(cx - 80 * k)} ${f(gy - 6 * k)} ${f(cx - 20 * k)} ${f(gy + 2 * k)}Q${f(cx + 40 * k)} ${f(gy - 8 * k)} ${f(cx + 128 * k)} ${f(gy + 6 * k)}V${f(gy + 18)}H${f(cx - 128 * k)}Z" fill="#6b4c37" ${ol(2.2)}/>`;
    [[-100, 2], [-30, -2], [36, 0], [100, 3]].forEach(([dx, dy]) => { s += `<circle cx="${f(cx + dx * k)}" cy="${f(gy + dy * k + 6)}" r="${f(2.2 * k)}" fill="#8a644c"/>`; });
    // a brush and a little pick resting on the dirt, and an oil lantern lighting the dig
    s += `<g transform="translate(${f(cx + 6 * k)} ${f(gy + 10 * k)}) rotate(-8) scale(${f(k)})"><rect x="-22" y="-2.6" width="30" height="5.2" rx="2.4" fill="#c08f5c" ${ol(1.6)}/><path d="M8 -4.6H20Q24 0 20 4.6H8Z" fill="#e8c27a" ${ol(1.6)}/><path d="M12 -3.6V3.6M16 -3.6V3.6" stroke="${O}" stroke-width="1"/></g>`;
    if (W < 600) s += `<g transform="translate(${f(cx - 126 * k)} ${f(gy + 10 * k)}) rotate(-58) scale(${f(k * 0.8)})"><rect x="-3" y="-66" width="6" height="66" rx="2" fill="#c08f5c" ${ol(2)}/><path d="M-22 -60Q0 -74 22 -60L19 -56Q0 -66 -19 -56Z" fill="#8e8a84" ${ol(2)}/></g>`;
    s += oilLamp(cx + 132 * k, gy + 8 * k, 1.05 * k);
    return s;
  }
  function bonePrints(W, z) {
    const y0 = z[0], y1 = z[1], h = y1 - y0; if (h < 90) return "";
    const cx = W / 2, k = Math.min(1.3, Math.max(0.8, Math.min(W, 560) / 390)), P = ["#bb8248", "#94612f"];
    return fossilAt("styraco-skull", cx - 70 * k, y0 + h * 0.5 + 40 * k, 136 * k, P) + fossilAt("ichthyo-body", cx + 74 * k, y0 + h * 0.5 + 26 * k, 120 * k, P)
      + ammonite(cx + 30 * k, y0 + h * 0.5 + 46 * k, 13 * k, P[0], P[1]);
  }
  const pool = (x, y, r, c) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${c}"/>`;
  function cave(W, H, z) {
    seed = 11;
    const k = Math.max(1, W / 390), top = Math.min(250, H * 0.28), mid = W / 2;
    let s = `<rect width="${W}" height="${H}" fill="#6e4b37"/>`;
    // the cave walls' own strata: wavy bands of warm rock (purposeful, the cliff's layers)
    const bands = ["#7b5640", "#664532", "#85604a", "#5f412f", "#7b5640", "#6a4834", "#8a644c", "#62432f"];
    let y = top * 0.7, i = 0;
    while (y < H + 40) { const h = 46 + (i % 3) * 22, b = i % 2 ? 5 : -5;
      s += `<path d="M-10 ${f(y)}Q${f(W * 0.3)} ${f(y + b)} ${f(W * 0.55)} ${f(y - b * 0.4)}T${W + 10} ${f(y + b * 0.6)}V${f(y + h)}Q${f(W * 0.6)} ${f(y + h - b)} -10 ${f(y + h + b * 0.4)}Z" fill="${bands[i % bands.length]}"/>`;
      y += h; i++; }
    // flecks and little pick marks in the rock
    for (let j = 0; j < Math.round(W * H / 5200); j++) { const x = R() * W, yy = top * 0.8 + R() * (H - top * 0.8); s += j % 3 ? `<path d="M${f(x)} ${f(yy)}l${f(4 + R() * 4)} ${f(2 + R() * 2)}" stroke="#58392a" stroke-width="2" stroke-linecap="round"/>` : `<circle cx="${f(x)}" cy="${f(yy)}" r="${f(1.2 + R() * 1.4)}" fill="#8e6a52"/>`; }
    // little fossils in the cave walls: ammonites, bones, a fern, mostly down the sides where they show
    for (let j = 0; j < Math.round(H / 70) * (W < 600 ? 2 : 4); j++) {
      const side = j % 2, x = side ? W - 6 - R() * Math.min(W * 0.2, 150) : 6 + R() * Math.min(W * 0.2, 150), yy = top + 30 + R() * (H - top - 60), t = j % 3;
      if (t === 0) s += ammonite(x, yy, 6 + R() * 4, "#8e6a52", "#5f412f") + `<circle cx="${f(x)}" cy="${f(yy)}" r="0" />`;
      else if (t === 1) s += `<g transform="translate(${f(x)} ${f(yy)}) rotate(${f(R() * 180)})"><path d="M-9 -1.8h18a2.8 2.8 0 1 1 2 2.8 2.8 2.8 0 1 1 -2 2.8h-18a2.8 2.8 0 1 1 -2 -2.8 2.8 2.8 0 1 1 2 -2.8Z" fill="#c9a77e" stroke="#58392a" stroke-width="1.4" stroke-linejoin="round"/></g>`;
      else s += `<circle cx="${f(x)}" cy="${f(yy)}" r="${f(2.6 + R() * 2)}" fill="#a7826a" stroke="#58392a" stroke-width="1.3"/><circle cx="${f(x + 7)}" cy="${f(yy + 4)}" r="${f(1.6 + R())}" fill="#94705a" stroke="#58392a" stroke-width="1.2"/>`;
    }
    // the cave mouth: a rough arch opening on the dusk sky
    const ax0 = mid - Math.min(W * 0.46, 300), ax1 = mid + Math.min(W * 0.46, 300), ay = top;
    const mouth = `M${f(ax0)} ${f(ay)}C${f(ax0 - 6)} ${f(ay * 0.5)} ${f(ax0 + 30)} ${f(ay * 0.12)} ${f(mid - 60 * k)} ${f(ay * 0.06)}C${f(mid - 20)} 0 ${f(mid + 30)} 0 ${f(mid + 70 * k)} ${f(ay * 0.07)}C${f(ax1 - 24)} ${f(ay * 0.16)} ${f(ax1 + 8)} ${f(ay * 0.5)} ${f(ax1)} ${f(ay)}Z`;
    s += `<clipPath id="stMouth"><path d="${mouth}"/></clipPath><g clip-path="url(#stMouth)">`;
    s += `<rect x="0" y="-20" width="${W}" height="${f(ay + 40)}" fill="#f39a58"/><rect x="0" y="-20" width="${W}" height="${f(ay * 0.36 + 20)}" fill="#d9705a"/>`;
    s += `<circle cx="${f(mid + 70 * k)}" cy="${f(ay * 0.86)}" r="${f(34 * k)}" fill="#ffd98a" ${ol(2)}/>`;
    s += cloud(mid - 150 * k, ay * 0.3, 0.9 * k, "#ffd2a8") + cloud(mid + 80 * k, ay * 0.18, 0.7 * k, "#ffd2a8");
    // the badlands far away: mesas and two hoodoos in dusky rose
    s += `<path d="M0 ${f(ay * 0.86)}L${f(W * 0.12)} ${f(ay * 0.86)}L${f(W * 0.16)} ${f(ay * 0.72)}L${f(W * 0.34)} ${f(ay * 0.72)}L${f(W * 0.38)} ${f(ay * 0.82)}L${f(W * 0.6)} ${f(ay * 0.82)}L${f(W * 0.64)} ${f(ay * 0.68)}L${f(W * 0.82)} ${f(ay * 0.68)}L${f(W * 0.86)} ${f(ay * 0.8)}L${W} ${f(ay * 0.8)}V${f(ay + 10)}H0Z" fill="#c9806a" ${ol(2)}/>`;
    s += `<path d="M0 ${f(ay * 0.93)}H${W}V${f(ay + 10)}H0Z" fill="#b06a58"/>`;
    s += `</g><path d="${mouth}" fill="none" ${ol(3)}/>`;
    // the rock lip of the mouth: a thick rough rim
    s += `<path d="${mouth}" fill="none" stroke="#58392a" stroke-width="9" stroke-opacity=".55" transform="translate(0 5)"/>`;
    // mine timbers: two posts up the sides and a beam across under the mouth
    const post = (x) => `<rect x="${f(x - 9 * k)}" y="${f(Math.min(ay * 0.62, 74))}" width="${f(18 * k)}" height="${f(H)}" fill="#a8774f" ${ol(2.4)}/><path d="M${f(x - 3 * k)} ${f(ay * 0.7)}V${H}" stroke="#8d6040" stroke-width="2.2"/>`;
    const px0 = Math.max(10 * k, ax0 - 4), px1 = Math.min(W - 10 * k, ax1 + 4);
    s += post(px0) + post(px1);
    const by = Math.min(ay * 0.62, 74);
    s += `<rect x="${f(px0 - 16 * k)}" y="${f(by - 10 * k)}" width="${f(px1 - px0 + 32 * k)}" height="${f(16 * k)}" rx="3" fill="#b5835a" ${ol(2.4)}/><path d="M${f(px0)} ${f(by - 3 * k)}H${f(px1)}" stroke="#94673f" stroke-width="2"/>`;
    [px0, px1].forEach((x) => { s += `<circle cx="${f(x)}" cy="${f(by - 2 * k)}" r="${f(2.6 * k)}" fill="#6b4a36"/>`; });
    // the work lamps, hanging on rope from the beam, each with its flat warm pool on the wall behind
    const lamps = W < 500 ? [[Math.max(22, px0 + 14), 56], [Math.min(W - 22, px1 - 14), 64]] : [[px0 + 40 * k, 60], [mid - 190 * k, 96], [mid + 200 * k, 80], [px1 - 40 * k, 56]];
    lamps.forEach(([x, drop]) => { const ly = by + drop;
      s += `<path d="M${f(x)} ${f(by + 4 * k)}V${f(ly - 18 * k)}" stroke="#d9b98c" stroke-width="2.2"/><path d="M${f(x)} ${f(by + 4 * k)}V${f(ly - 18 * k)}" stroke="${O}" stroke-width="0.9" stroke-dasharray="2 3"/>` + lamp(x, ly, 1.05 * k);
      [[-16, 14], [15, 26], [-8, 34]].forEach(([dx, dy], q) => { s += `<circle cx="${f(x + dx * k)}" cy="${f(ly + dy * k)}" r="${f(2.4 * k)}" fill="#ffe27a" ${ol(1.2)}/>` + (q === 1 ? `<path d="M${f(x + dx * k - 3)} ${f(ly + dy * k - 2)}l-2 -2M${f(x + dx * k + 3)} ${f(ly + dy * k - 2)}l2 -2" stroke="${O}" stroke-width="1.1" stroke-linecap="round"/>` : ""); }); });
    // a ledge low down each side with an oil lantern, a pick and a shovel leaning, a bucket and a crate (iPad and wider)
    const ly = H - 40;
    if (W < 600) { s += `<path d="M-4 ${f(ly + 6)}H${f(W + 4)}V${H + 4}H-4Z" fill="#8a644c" ${ol(2.4)}/>` + oilLamp(24, ly + 4, 1.1) + oilLamp(W - 24, ly + 4, 1.1); }
    else {
      s += `<path d="M0 ${f(ly)}H${f(W * 0.16)}L${f(W * 0.18)} ${H}H0Z" fill="#8a644c" ${ol(2.4)}/><path d="M${W} ${f(ly)}H${f(W * 0.84)}L${f(W * 0.82)} ${H}H${W}Z" fill="#8a644c" ${ol(2.4)}/>`;
      s += oilLamp(W * 0.07, ly, 1.6) + oilLamp(W * 0.93, ly, 1.6);
      s += `<g transform="translate(${f(W * 0.12)} ${f(ly)}) rotate(-16)"><rect x="-3" y="-90" width="6" height="90" rx="2" fill="#c08f5c" ${ol(2)}/><path d="M-26 -84Q0 -102 26 -84L22 -80Q0 -92 -22 -80Z" fill="#8e8a84" ${ol(2)}/></g>`;
      s += `<g transform="translate(${f(W * 0.885)} ${f(ly)}) rotate(14)"><rect x="-3" y="-96" width="6" height="74" rx="2" fill="#c08f5c" ${ol(2)}/><path d="M-11 -26H11V-8Q0 6 -11 -8Z" fill="#8e8a84" ${ol(2)}/></g>`;
    }
    if (z) s += caveDig(W, [z[0], Math.min(z[1], ly + 6)]);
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

  const BACKDROPS = [
    { id: "cave", name: "C: lantern-lit cave dig at dusk", theme: "#6e4b37" },
    { id: "amber", name: "A: amber", theme: "#e7a23c" },
    { id: "bone", name: "B: bone wall", theme: "#d6a265" },
  ];
  // z: the free floor under the cliff, [top, bottom] in page pixels (optional)
  function backdrop(id, W, H, z) {
    const fn = { cave, amber, bone }[id] || cave;
    return `<svg viewBox="0 0 ${f(W)} ${f(H)}" width="${f(W)}" height="${f(H)}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${fn(W, H, z)}</svg>`;
  }

  const ornament = () => svg(ammonite(20, 20, 15, "#f2dcb0", "#c98d5a") + `<circle cx="20" cy="20" r="15" fill="none" ${ol(2)}/>`);
  const favicon = () => svg(`<rect x="2" y="2" width="36" height="36" rx="9" fill="#eab676" ${ol(2.4)}/>` + ammonite(20, 20, 12, "#f8eed6", "#b67a44") + `<circle cx="20" cy="20" r="12" fill="none" ${ol(2)}/>`);
  const museumIcon = () => svg(`<path d="M5 15L20 6L35 15Z" fill="#e3a473" ${ol(2)}/><rect x="7" y="15" width="26" height="15" fill="#f7dcb6" ${ol(2)}/><path d="M13 17V28M20 17V28M27 17V28" stroke="${O}" stroke-width="2"/><rect x="4" y="30" width="32" height="5" rx="1.5" fill="#e3a473" ${ol(2)}/>`);
  // the fossil book on the bar: a brown field book with a bone on its cover
  const bookIcon = () => svg(`<path d="M8 7h21a3 3 0 0 1 3 3v21a2 2 0 0 1-2 2H10a3 3 0 0 1-3-3V9a2 2 0 0 1 1-2Z" fill="#c8613d" ${ol(2)}/><path d="M11 7v26" stroke="${O}" stroke-width="2"/><rect x="29" y="11" width="4" height="18" rx="1" fill="#f7dcb6" ${ol(1.4)}/><path d="M16.5 17.5a2 2 0 1 1 2.5-2.5L24 20a2 2 0 1 1-2.5 2.5Z" fill="#f7e8c8" ${ol(1.6)}/>`);
  return { ROCKS, block, special, backdrop, BACKDROPS, ornament, favicon, museumIcon, bookIcon, lamp, oilLamp, SPARK };
})();
