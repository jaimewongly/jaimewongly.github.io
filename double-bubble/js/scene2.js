// (glow-up 11, 2026-12-29: "each theme its own full scene behind the board")
// The whole page round the board is a place, one per theme, drawn in the house style (brown outlines, flat colour
// blocks, no gradients):
//  - Sea Friends: under the water in the harbour. Patterned wave-scale water from edge to edge, light coming down,
//    the pier's deck beams across the top with its two pilings (barnacles, a rope, weed) down the sides, and the
//    seabed at the bottom: sand, kelp, a fan coral, rocks, shells, a starfish, the crab and an old anchor.
//  - Cupcakes: the bakery. Strawberry-milk wallpaper with a little cream cupcake print, a mint scalloped valance at
//    the top, then at the bottom a patisserie counter: a marble top with cakes and tea over a glass case of treats.
// The board itself is the rope-handled rock-pool crate / the doily shelf (css/glow.css). Slow sways only; still with reduced motion.
(function () {
  "use strict";
  const O = "#7a4e32";
  const P = (name, x, y, size, variant) => (window.HOUSE_PROPS ? HOUSE_PROPS.svg(name, { x, y, size, variant }) : "");
  const svg = (cls, style, vb, body, par) => `<svg class="${cls}" style="${style}"${vb ? ` viewBox="${vb}"` : ""} preserveAspectRatio="${par || "xMidYMax meet"}">${body}</svg>`;

  // ================= the harbour, under the water =================
  // wave-scale (seigaiha) water: each scale a filled disc with three rings, rows drawn top to bottom so each row
  // tucks under the next. Low contrast so the buttons and words on it stay calm.
  const scale = (x, y) => `<g transform="translate(${x} ${y})"><circle r="24" fill="#64bfd8"/><circle r="22" fill="none" stroke="#55b5cf" stroke-width="2.2"/>
    <circle r="15.5" fill="none" stroke="#73c7dc" stroke-width="2.2"/><circle r="9" fill="none" stroke="#73c7dc" stroke-width="2.2"/><circle r="3.4" fill="#73c7dc"/></g>`;
  const waterPattern = `<pattern id="tbt-sei" width="48" height="24" patternUnits="userSpaceOnUse">
    ${scale(24, -12)}${scale(0, 0)}${scale(48, 0)}${scale(24, 12)}${scale(0, 24)}${scale(48, 24)}${scale(24, 36)}</pattern>`;
  const water = svg("sc-full", "left:0;top:0;width:100%;height:100%", "", `<defs>${waterPattern}</defs>
    <rect width="100%" height="100%" fill="url(#tbt-sei)"/>`, "none");
  // light coming down from the surface: three flat pale wedges
  const rays = svg("sc-full sc-rays", "left:0;top:0;width:100%;height:100%", "0 0 400 800", `<g fill="#e9f8fb" opacity=".16">
    <path d="M60 0 L120 0 L40 800 L-60 800 Z"/><path d="M190 0 L230 0 L210 800 L120 800 Z"/><path d="M300 0 L370 0 L420 800 L300 800 Z"/></g>`, "none");

  // the pier: deck beams across the top (seen from underneath), the water's surface line just below them
  const deck = svg("sc-deck", "left:0;top:0;width:100%;height:40px", "", `<defs>
      <pattern id="tbt-plank" width="58" height="40" patternUnits="userSpaceOnUse">
        <rect width="58" height="14" fill="#b98352"/><path d="M57 0 L57 14" stroke="${O}" stroke-width="2"/>
        <path d="M10 7 q10 -3 22 0" stroke="#9c6a3e" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="6" cy="9" r="1.5" fill="${O}"/><circle cx="51" cy="9" r="1.5" fill="${O}"/></pattern></defs>
    <rect width="100%" height="14" fill="url(#tbt-plank)"/><rect y="13" width="100%" height="7" fill="#8f5c34"/><path d="M0 13 H5000 M0 20 H5000" stroke="${O}" stroke-width="2.2"/>`, "none");
  // a piling: a round wooden post, barnacles, a band of weed and a mooring rope; drawn to the full page height
  const piling = (side) => {
    const flip = side === "r" ? ` transform="translate(34 0) scale(-1 1)"` : "";
    return `<svg class="sc-pile" style="${side === "l" ? "left" : "right"}:0;top:0;width:34px;height:100%" preserveAspectRatio="none">
      <g${flip}>
        <rect x="-4" y="0" width="30" height="100%" fill="#b07a4a" stroke="${O}" stroke-width="2.4"/>
        <rect x="18" y="0" width="5" height="100%" fill="#9a663b"/>
        <path d="M6 0 V5000" stroke="#c99464" stroke-width="3"/>
      </g></svg>`;
  };
  // the bits stuck to the pilings, as a separate layer so they don't stretch
  const pileBits = (side) => {
    const flip = side === "r" ? ` transform="translate(34 0) scale(-1 1)"` : "";
    return `<svg class="sc-pile" style="${side === "l" ? "left" : "right"}:0;top:0;width:34px;height:100%;overflow:visible">
      <g${flip}>
        <svg y="22%" width="34" height="30" overflow="visible"><path d="M-4 6 Q12 0 28 8 L28 16 Q12 10 -4 16 Z" fill="#d9b27a" stroke="${O}" stroke-width="2" stroke-linejoin="round"/><path d="M2 8 L4 14 M10 6 L12 13 M18 7 L20 14" stroke="#b08850" stroke-width="1.6"/></svg>
${side === "r" ? `        <svg y="15%" width="34" height="40" overflow="visible"><path d="M14 -6 L14 4" stroke="#d9b27a" stroke-width="2.4"/><circle cx="14" cy="18" r="13" fill="#fff0dc" stroke="${O}" stroke-width="2.2"/><path d="M14 5 A13 13 0 0 1 27 18 L21 18 A7 7 0 0 0 14 11 Z M14 31 A13 13 0 0 1 1 18 L7 18 A7 7 0 0 0 14 25 Z" fill="#ef6f5c"/><circle cx="14" cy="18" r="13" fill="none" stroke="${O}" stroke-width="2.2"/><circle cx="14" cy="18" r="7" fill="#64bfd8" stroke="${O}" stroke-width="2"/></svg>
` : ""}        <svg y="34%" width="34" height="30" overflow="visible"><path d="M24 4 Q32 10 30 22 Q26 14 22 12 Z M24 12 Q34 20 28 30 Q26 22 22 20 Z" fill="#6cc59c" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/></svg>
        <svg y="58%" width="34" height="30" overflow="visible"><path d="M-4 6 Q12 0 28 8 L28 16 Q12 10 -4 16 Z" fill="#d9b27a" stroke="${O}" stroke-width="2" stroke-linejoin="round"/><path d="M2 8 L4 14 M10 6 L12 13 M18 7 L20 14" stroke="#b08850" stroke-width="1.6"/></svg>
        <svg y="78%" width="34" height="30" overflow="visible"><path d="M24 4 Q32 10 30 22 Q26 14 22 12 Z M24 12 Q34 20 28 30 Q26 22 22 20 Z" fill="#6cc59c" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/></svg>
      </g></svg>`;
  };

  // the seabed
  const kelp = (x, h, c, d) => `<g transform="translate(${x} 300)"><path class="sc-sway" style="--t:${5 + d}s;--d:-${d}s" d="M-5 0 Q-12 ${-h * 0.25} -3 ${-h * 0.5} Q6 ${-h * 0.75} -1 ${-h} Q11 ${-h * 0.78} 7 ${-h * 0.5} Q1 ${-h * 0.22} 6 0 Z" fill="${c}" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M1 ${-h * 0.12} Q-2 ${-h * 0.4} 3 ${-h * 0.62}" stroke="#4fa57e" stroke-width="1.8" fill="none" stroke-linecap="round" class="sc-sway" style="--t:${5 + d}s;--d:-${d}s"/></g>`;
  // a branching coral: thick round branches, drawn as an outline stroke under a colour stroke
  const fan = (x, y, s, c) => {
    const d = "M0 0 C0 -16 -2 -26 -14 -40 M-14 -40 C-18 -50 -16 -58 -12 -66 M-14 -40 C-24 -44 -30 -52 -32 -62 M0 -18 C10 -28 18 -34 20 -50 M20 -50 C20 -58 24 -64 28 -70 M20 -50 C28 -50 34 -54 38 -60 M-2 -26 C0 -40 2 -50 0 -62";
    return `<g transform="translate(${x} ${y}) scale(${s})" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${d}" stroke="${O}" stroke-width="11"/><path d="${d}" stroke="${c}" stroke-width="6.4"/>
      <g fill="#fff0e6"><circle cx="-12" cy="-64" r="1.6"/><circle cx="27" cy="-68" r="1.6"/><circle cx="0" cy="-60" r="1.6"/><circle cx="-31" cy="-60" r="1.6"/><circle cx="37" cy="-58" r="1.6"/></g></g>`;
  };
  const shell = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 8 C-10 8 -13 -2 -9 -8 C-5 -13 5 -13 9 -8 C13 -2 10 8 0 8 Z" fill="${c}" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M0 8 L-5 -9 M0 8 L0 -11 M0 8 L5 -9" stroke="${O}" stroke-width="1.6" fill="none" stroke-linecap="round"/></g>`;
  const conch = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s}) rotate(-14)"><path d="M-14 4 Q-16 -8 -4 -12 Q10 -14 16 -4 Q8 -2 6 6 Q-4 10 -14 4 Z" fill="#ffd2b8" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M-8 -6 Q0 -10 8 -6 M-10 0 Q-2 -4 6 0" stroke="#e8a888" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M16 -4 Q20 -2 18 2 L6 6" fill="#fff0e0" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/></g>`;
  const star = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s}) rotate(12)"><path d="M0 -14 L4 -5 L14 -4 L6 3 L9 13 L0 7 L-9 13 L-6 3 L-14 -4 L-4 -5 Z" fill="#ffb07a" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>
    <circle cx="0" cy="-6" r="1.2" fill="#fff3e6"/><circle cx="4" cy="1" r="1.2" fill="#fff3e6"/><circle cx="-4" cy="1" r="1.2" fill="#fff3e6"/></g>`;
  const snail = (x, y) => `<g transform="translate(${x} ${y})"><path d="M-12 0 Q-14 -4 -9 -5 L8 -5 Q14 -5 14 0 Z" fill="#e8c4a0" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M12 -5 L14 -11 M9 -5 L9 -11" stroke="${O}" stroke-width="1.6" stroke-linecap="round"/><circle cx="14" cy="-12" r="1.4" fill="${O}"/><circle cx="9" cy="-12" r="1.4" fill="${O}"/>
    <circle cx="-1" cy="-11" r="8" fill="#c58bd6" stroke="${O}" stroke-width="2"/><path d="M-1 -11 m-4 0 a4 4 0 1 1 4 4 a2 2 0 1 1 -2 -2" stroke="#a066b8" stroke-width="1.6" fill="none" stroke-linecap="round"/></g>`;
  const anchor = `<g transform="translate(290 262) rotate(18)">
    <path d="M-2 -46 L2 -46 L3 4 L-3 4 Z" fill="#8a9aa6" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>
    <circle cx="0" cy="-52" r="6" fill="none" stroke="${O}" stroke-width="6"/><circle cx="0" cy="-52" r="6" fill="none" stroke="#8a9aa6" stroke-width="2.6"/>
    <rect x="-14" y="-38" width="28" height="6" rx="3" fill="#a5b3bd" stroke="${O}" stroke-width="2"/>
    <path d="M-22 -10 Q-20 8 0 8 Q20 8 22 -10 L16 -8 Q14 2 0 2 Q-14 2 -16 -8 Z" fill="#8a9aa6" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M-6 -60 Q-18 -78 -30 -96" stroke="#c9a46a" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M-6 -60 Q-18 -78 -30 -96" stroke="${O}" stroke-width="1.4" stroke-dasharray="3 4" fill="none"/></g>`;
  const crab = `<g transform="translate(206 276)"><g class="sc-scuttle">
    <path d="M-14 4 L-22 10 M-12 7 L-18 14 M14 4 L22 10 M12 7 L18 14" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M-12 -2 Q-22 -10 -20 -18 M12 -2 Q22 -10 20 -18" stroke="${O}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <path d="M-25 -22 Q-26 -14 -18 -14 Q-14 -18 -16 -22 Q-20 -20 -21 -24 Z M25 -22 Q26 -14 18 -14 Q14 -18 16 -22 Q20 -20 21 -24 Z" fill="#f37a5c" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>
    <ellipse cx="0" cy="2" rx="16" ry="10" fill="#f37a5c" stroke="${O}" stroke-width="2.4"/><ellipse cx="-4" cy="-2" rx="6" ry="3" fill="#ff9e85"/>
    <path d="M-5 -7 L-5 -12 M5 -7 L5 -12" stroke="${O}" stroke-width="2"/><circle cx="-5" cy="-13" r="2.6" fill="#fffaf3" stroke="${O}" stroke-width="1.6"/><circle cx="5" cy="-13" r="2.6" fill="#fffaf3" stroke="${O}" stroke-width="1.6"/>
    <circle cx="-4.6" cy="-12.6" r="1.1" fill="#3a2a30"/><circle cx="5.4" cy="-12.6" r="1.1" fill="#3a2a30"/>
    <path d="M-3 4 Q0 6 3 4" stroke="${O}" stroke-width="1.6" fill="none" stroke-linecap="round"/><circle cx="-8" cy="3" r="1.8" fill="#ffb7a8"/><circle cx="8" cy="3" r="1.8" fill="#ffb7a8"/></g></g>`;
  const bubbles = (x, y) => `<g class="sc-rise" style="--d:-${(x % 7) * 0.6}s" fill="#c9eef6" stroke="#4fb0cc" stroke-width="1.6"><circle cx="${x}" cy="${y}" r="3"/><circle cx="${x + 4}" cy="${y - 12}" r="2.2"/><circle cx="${x - 1}" cy="${y - 22}" r="1.6"/></g>`;
  const seabed =
    `${kelp(40, 120, "#6cc59c", 0.4)}${kelp(54, 84, "#8fd6a8", 1.8)}${kelp(362, 130, "#6cc59c", 1.1)}${kelp(348, 92, "#8fd6a8", 2.6)}
     ${kelp(70, 116, "#7fd0a0", 0.9)}${kelp(112, 96, "#6cc59c", 2.2)}${fan(90, 236, 0.9, "#ff9a8a")}${kelp(232, 104, "#8fd6a8", 1.4)}${fan(250, 238, 0.7, "#ffb48a")}
     <path d="M-1200 236 Q-600 226 0 236 Q60 224 130 232 Q200 240 260 228 Q330 218 400 230 Q1000 240 1600 230 L1600 300 L-1200 300 Z" fill="#f2deb0" stroke="${O}" stroke-width="2.5" stroke-linejoin="round"/>
     <path d="M-1200 262 L0 262 Q70 254 150 260 Q240 268 300 258 Q350 252 400 258 L1600 262 L1600 300 L-1200 300 Z" fill="#e8d09e"/>
     <path d="M24 270 q8 -4 16 0 M120 286 q8 -4 16 0 M250 290 q8 -4 16 0 M330 272 q8 -4 16 0" stroke="#d8bc86" stroke-width="2" fill="none" stroke-linecap="round"/>
     ${anchor}
     <path d="M102 240 Q110 222 128 226 Q144 226 146 240 Z" fill="#b39478" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/><path d="M114 232 q6 -3 12 0" stroke="#957f6e" stroke-width="1.8" fill="none" stroke-linecap="round"/>
     <path d="M-8 276 Q2 254 22 256 Q42 254 46 276 L46 300 L-8 300 Z" fill="#a6866c" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>
     <path d="M354 284 Q362 268 378 270 Q396 270 400 286 L400 300 L354 300 Z" fill="#b39478" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>
     ${shell(84, 266, 0.9, "#ffd9c2")}${conch(152, 270, 0.9)}${shell(262, 288, 0.7, "#fff0e0")}${star(118, 290, 0.8)}${shell(330, 262, 0.6, "#ffc9d6")}${snail(130, 246)}${crab}
     ${bubbles(52, 150)}${bubbles(352, 130)}${bubbles(240, 196)}`;

  // ================= the bakery =================
  // strawberry-milk wallpaper with a half-drop print of little cream cupcakes and sugar dots
  const cakeMotif = (x, y) => `<g transform="translate(${x} ${y})"><path d="M-7 1 L7 1 L5 10 L-5 10 Z" fill="#f8cbbd"/><path d="M-9 2 Q-10 -6 -3 -6 Q0 -12 4 -7 Q10 -7 9 2 Z" fill="#fbdccf"/><circle cx="0" cy="-11" r="2" fill="#e87e84"/></g>`;
  const wallPattern = `<pattern id="tbt-wall" width="64" height="64" patternUnits="userSpaceOnUse"><rect width="64" height="64" fill="#f2aaa2"/>
    ${cakeMotif(16, 18)}${cakeMotif(48, 50)}
    <g fill="#f7c6ba"><circle cx="48" cy="18" r="2.4"/><circle cx="16" cy="50" r="2.4"/></g>
    <g fill="#e3938c"><circle cx="32" cy="34" r="1.6"/><circle cx="0" cy="2" r="1.6"/><circle cx="64" cy="2" r="1.6"/><circle cx="0" cy="66" r="1.6"/><circle cx="64" cy="66" r="1.6"/></g></pattern>`;
  const wall = svg("sc-full", "left:0;top:0;width:100%;height:100%", "", `<defs>${wallPattern}</defs><rect width="100%" height="100%" fill="url(#tbt-wall)"/>`, "none");
  // a mint scalloped valance along the top, with cream dots
  const valance = svg("sc-deck", "left:0;top:0;width:100%;height:34px", "", `<defs>
      <pattern id="tbt-val" width="32" height="34" patternUnits="userSpaceOnUse">
        <path d="M0 0 H32 V14 A16 14 0 0 1 0 14 Z" fill="#9fd3c0" stroke="${O}" stroke-width="2.2"/><circle cx="16" cy="17" r="2.6" fill="#fff3e6"/></pattern></defs>
    <rect width="100%" height="34" fill="url(#tbt-val)"/><rect width="100%" height="9" fill="#7fc1aa"/><path d="M0 9 H5000" stroke="${O}" stroke-width="2.2"/>`, "none");

  const jar = (x, y, c, lid) => `<g transform="translate(${x} ${y})"><rect x="-12" y="-28" width="24" height="28" rx="6" fill="#e4f2f6" stroke="${O}" stroke-width="2.2"/>
    <rect x="-9" y="-18" width="18" height="15" rx="4" fill="${c}"/><rect x="-13" y="-34" width="26" height="8" rx="3" fill="${lid}" stroke="${O}" stroke-width="2"/>
    <path d="M-7 -24 L-7 -6" stroke="#fff3e6" stroke-width="2.4" stroke-linecap="round" opacity=".8"/></g>`;

  // tall kelp climbing the pilings from the seabed (shows best in the wide margins of a tablet)
  const sideKelp = (side) => `<svg class="sc-wide" style="${side}:0;bottom:0;width:60px;height:460px" viewBox="0 0 60 460" preserveAspectRatio="xMidYMax meet"><g${side === "right" ? ' transform="translate(60 0) scale(-1 1)"' : ""}>
    ${kelp(10, 380, "#6cc59c", 0.7).replace("translate(10 300)", "translate(10 460)")}${kelp(26, 260, "#8fd6a8", 2.1).replace("translate(26 300)", "translate(26 460)")}${kelp(40, 170, "#7fd0a0", 1.3).replace("translate(40 300)", "translate(40 460)")}</g></svg>`;
  // little wall shelves in the side margins on wide screens: a jar, a cake stand, a teapot, a cupcake
  const sideShelf = (side, items) => `<svg class="sc-wide" style="${side}:2px;top:0;width:40px;height:100%" preserveAspectRatio="none">${items.map(([y, name, v], i) =>
    `<svg y="${y}" width="40" height="60" overflow="visible"><g transform="translate(0 0)">${name === "jar" ? jar(20, 44, v[0], v[1]) : P(name, 20, 44, 34, v)}</g>
      <rect x="1" y="44" width="38" height="6" fill="#c98f5a" stroke="${O}" stroke-width="2"/><path d="M8 50 L16 50 L9 60 Z" fill="#a8703e" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/></svg>`).join("")}</svg>`;
  const layer = document.createElement("div");
  layer.className = "tbt-scene";
  layer.setAttribute("aria-hidden", "true");
  layer.innerHTML =
    `<div class="sc-fish">${water}${rays}${piling("l")}${piling("r")}${pileBits("l")}${pileBits("r")}${sideKelp("left")}${sideKelp("right")}${deck}${svg("sc-bot", "left:0;bottom:0;width:100%;height:300px", "0 0 400 300", seabed)}</div>` +
    `<div class="sc-cake">${wall}${valance}${sideShelf("left", [["24%", "jar", ["#ffd86b", "#f2a6a0"]], ["46%", "cupcake", 2], ["68%", "teapot", 1]])}${sideShelf("right", [["24%", "cake-stand", 0], ["46%", "jar", ["#c49bff", "#9fd3c0"]], ["68%", "cupcake", 0]])}<svg class="sc-counter"></svg></div>`;
  document.body.prepend(layer);

  // the patisserie counter along the foot of the bakery (glow-up 2026-12-31, Jaime's pick): a marble top with a
  // strawberry cake on a stand, a roll cake and tea, then a glass case of cupcakes, slices and treats over a mint
  // tiled base. Drawn to the screen's size (under the help card), so it is redrawn when the window changes.
  const counter = layer.querySelector(".sc-counter");
  function drawCounter() {
    const W = innerWidth, H = innerHeight, help = document.querySelector(".help");
    if (!help) return;
    const S = (w) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
    const ct = Math.round(Math.max(help.getBoundingClientRect().bottom + 64, H - 104)), gl = ct + 14, base = Math.max(gl + 44, Math.min(H - 26, gl + 74));   // never folds up on a short screen
    if (ct >= H) { counter.innerHTML = ""; return; }   // a short screen: the counter would be off the bottom anyway
    let g = "";
    // on the counter: a strawberry cake on a stand, a roll cake on a plate, the teapot and a cup (spread out more on wide screens)
    const top = [["cake-stand", 0.17, 34, 76], ["cake-roll", 0.42, 26, 48], ["teapot", 0.64, 24, 50], ["teacup", 0.85, 20, 36]];
    const reps = Math.max(1, Math.round(W / 480));
    for (let k = 0; k < reps; k++) top.forEach(([n, fx, rx, sz]) => { const x = W * (k + fx) / reps; g += `<ellipse cx="${x}" cy="${ct + 1}" rx="${rx}" ry="3" fill="${O}" opacity=".14"/>` + P(n, x, ct + 1, sz, 0); });
    g += `<rect x="-4" y="${ct}" width="${W + 8}" height="14" fill="#f6ece4" ${S(2.4)}/><path d="M0 ${ct + 4} H${W}" stroke="#fffaf3" stroke-width="2"/><path d="M30 ${ct + 9} q60 -4 120 1 M230 ${ct + 8} q50 -3 110 1" fill="none" stroke="#e6d3c8" stroke-width="1.6" stroke-linecap="round"/>`;
    // the glass case: a brass top rail, a pale glass front with glints, a lit tray of cupcakes and slices
    g += `<rect x="-4" y="${gl}" width="${W + 8}" height="${base - gl}" fill="#e6f3f2" ${S(2.4)}/>`;
    const tray = base - 12, items = [["cupcake", 2, 30], ["cake-slice", 0, 32], ["cupcake", 0, 30], ["chocolate", 2, 28], ["cupcake", 1, 30], ["cake-slice", 1, 32], ["cookie", 2, 28], ["cupcake", 2, 30]];
    const nI = Math.max(items.length, Math.round(W / 48));
    for (let i = 0; i < nI; i++) { const [n, v, sz] = items[i % items.length]; g += P(n, W * (i + 0.5) / nI, tray, sz, v); }
    g += `<rect x="-4" y="${tray}" width="${W + 8}" height="6" fill="#fffaf3" ${S(1.8)}/>`;
    g += `<path d="M16 ${gl + 8} L34 ${gl + 26} M28 ${gl + 8} L36 ${gl + 16} M${W - 90} ${gl + 8} L${W - 72} ${gl + 26}" stroke="#fffdf8" stroke-width="3.2" stroke-linecap="round" opacity=".85"/>`;
    g += `<rect x="-4" y="${gl}" width="${W + 8}" height="5" fill="#f2c25e" ${S(1.8)}/>`;
    // the base: pastel mint tiles with grout, a brass kick rail
    g += `<rect x="-4" y="${base}" width="${W + 8}" height="${Math.max(0, H - base + 4)}" fill="#bfe5d4" ${S(2.4)}/>`;
    for (let x = -8, k = 0; x < W; x += 26, k++) for (let y = base + 4, r = 0; y < H; y += 13, r++) g += `<rect x="${x + (r % 2) * 13}" y="${y}" width="24" height="11" rx="2" fill="${(k + r) % 3 ? "#cdeadc" : "#b3dcc9"}"/>`;
    g += `<rect x="-4" y="${base}" width="${W + 8}" height="4" fill="#f2c25e" ${S(1.6)}/>`;
    counter.setAttribute("viewBox", `0 0 ${W} ${H}`);
    counter.innerHTML = g;
  }
  let pend = 0;
  const later = () => { clearTimeout(pend); pend = setTimeout(drawCounter, 80); };
  addEventListener("resize", later); addEventListener("load", later);
  if (document.fonts) document.fonts.ready.then(later);
  if (document.readyState !== "loading") later(); else addEventListener("DOMContentLoaded", later);
})();
