// (glow-up, Mr. Picky round 2: "a swimming pool with two tiles in it... the beach is a few doodles at the very bottom")
// The scenes round the board, one per theme, drawn in the house style (brown outlines, flat colour blocks, soft shading):
//  - Sea Friends: a sunny shore. A soft sky with clouds, the sea on the horizon with a lighthouse on its rocks and a
//    little sailboat, then the sandy shelf at the bottom with rock pools, kelp, shells, a starfish and a crab.
//  - Cupcakes: the bakery. A warm wall with a shelf of jars, a counter at the bottom with a cake under a glass dome,
//    a rolling pin, a crock of whisks, a flour sack and a sprinkle jar.
// The board itself becomes the rock pools / the bakery shelf in css/glow.css. Slow sways only; still with reduced motion.
(function () {
  "use strict";
  const O = "#7a4e32";
  const svg = (cls, style, vb, body, par) => `<svg class="${cls}" style="${style}" viewBox="${vb}" preserveAspectRatio="${par || "xMidYMax meet"}">${body}</svg>`;

  // ---------- the shore ----------
  const cloud = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 20 Q-2 6 12 6 Q16 -6 30 -2 Q38 -12 52 -4 Q66 -6 66 8 Q78 10 74 20 Z" fill="#fff" stroke="#bfe0ee" stroke-width="2.5" stroke-linejoin="round"/></g>`;
  const lighthouse = `<g transform="translate(352 166) scale(0.7)">
    <path d="M-44 92 Q-40 66 -18 62 Q-6 50 14 56 Q34 54 46 74 Q56 84 54 92 Z" fill="#9c8f86" stroke="${O}" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M-30 80 Q-20 70 -8 72 M18 66 Q30 66 38 76" fill="none" stroke="#7d7068" stroke-width="2" stroke-linecap="round"/>
    <path d="M-12 62 L-8 -10 L8 -10 L12 62 Z" fill="#fffaf3" stroke="${O}" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M-11 42 L11 42 L11.6 52 L-11.6 52 Z M-9.6 16 L9.6 16 L10.2 26 L-10.2 26 Z M-8.6 -6 L8.6 -6 L8.9 2 L-8.9 2 Z" fill="#f07a5a"/>
    <path d="M-12 62 L-8 -10 L8 -10 L12 62 Z" fill="none" stroke="${O}" stroke-width="2.5" stroke-linejoin="round"/>
    <rect x="-3" y="30" width="6" height="8" rx="3" fill="#7fc4dc" stroke="${O}" stroke-width="1.8"/>
    <rect x="-13" y="-14" width="26" height="5" rx="2" fill="#f07a5a" stroke="${O}" stroke-width="2"/>
    <rect x="-7" y="-26" width="14" height="12" rx="2" fill="#ffe7a0" stroke="${O}" stroke-width="2"/>
    <path class="lh-beam" d="M7 -20 L40 -30 L40 -10 Z" fill="#fff3b8" opacity=".55"/>
    <path d="M-9 -26 Q0 -38 9 -26 Z" fill="#f07a5a" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>
    <circle cx="0" cy="-36" r="2.4" fill="${O}"/></g>`;
  const boat = `<g class="sc-bob" style="--t:5s"><g transform="translate(70 196)"><path d="M-16 0 L16 0 L11 7 L-11 7 Z" fill="#f2b27a" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M0 0 L0 -26" stroke="${O}" stroke-width="2"/><path d="M1 -25 L14 -3 L1 -3 Z" fill="#fffaf3" stroke="${O}" stroke-width="2" stroke-linejoin="round"/><path d="M-1 -20 L-10 -3 L-1 -3 Z" fill="#ffd9c2" stroke="${O}" stroke-width="2" stroke-linejoin="round"/></g></g>`;
  const kelp = (x, h, c, d) => `<g transform="translate(${x} 292)"><path class="sc-sway" style="--t:${5 + d}s;--d:-${d}s" d="M-4 0 Q-10 ${-h * 0.3} -2 ${-h * 0.55} Q6 ${-h * 0.8} 0 ${-h} Q10 ${-h * 0.78} 6 ${-h * 0.5} Q2 ${-h * 0.25} 5 0 Z" fill="${c}" stroke="${O}" stroke-width="2" stroke-linejoin="round"/></g>`;
  const pool = (x, y, w) => `<g transform="translate(${x} ${y})"><ellipse rx="${w + 7}" ry="${w * 0.36 + 5}" fill="#c9b48e" stroke="${O}" stroke-width="2.2"/>
    <ellipse rx="${w}" ry="${w * 0.36}" fill="#7fcbe0"/><path d="M${-w * 0.5} ${-w * 0.06} q${w * 0.2} -4 ${w * 0.4} 0 M${w * 0.1} ${w * 0.12} q${w * 0.18} -3 ${w * 0.34} 0" stroke="#e8f8fc" stroke-width="2" fill="none" stroke-linecap="round"/></g>`;
  const shell = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 8 C-10 8 -13 -2 -9 -8 C-5 -13 5 -13 9 -8 C13 -2 10 8 0 8 Z" fill="${c}" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M0 8 L-5 -9 M0 8 L0 -11 M0 8 L5 -9" stroke="${O}" stroke-width="1.6" fill="none" stroke-linecap="round"/></g>`;
  const star = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s}) rotate(12)"><path d="M0 -14 L4 -5 L14 -4 L6 3 L9 13 L0 7 L-9 13 L-6 3 L-14 -4 L-4 -5 Z" fill="#ffb07a" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>
    <circle cx="0" cy="-6" r="1.2" fill="#fff3e6"/><circle cx="4" cy="1" r="1.2" fill="#fff3e6"/><circle cx="-4" cy="1" r="1.2" fill="#fff3e6"/></g>`;
  const crab = `<g transform="translate(214 268)"><g class="sc-scuttle">
    <path d="M-14 4 L-22 10 M-12 7 L-18 14 M14 4 L22 10 M12 7 L18 14" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M-12 -2 Q-22 -10 -20 -18 M12 -2 Q22 -10 20 -18" stroke="${O}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <path d="M-25 -22 Q-26 -14 -18 -14 Q-14 -18 -16 -22 Q-20 -20 -21 -24 Z M25 -22 Q26 -14 18 -14 Q14 -18 16 -22 Q20 -20 21 -24 Z" fill="#f37a5c" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>
    <ellipse cx="0" cy="2" rx="16" ry="10" fill="#f37a5c" stroke="${O}" stroke-width="2.4"/><ellipse cx="-4" cy="-2" rx="6" ry="3" fill="#ff9e85"/>
    <path d="M-5 -7 L-5 -12 M5 -7 L5 -12" stroke="${O}" stroke-width="2"/><circle cx="-5" cy="-13" r="2.6" fill="#fff" stroke="${O}" stroke-width="1.6"/><circle cx="5" cy="-13" r="2.6" fill="#fff" stroke="${O}" stroke-width="1.6"/>
    <circle cx="-4.6" cy="-12.6" r="1.1" fill="#3a2a30"/><circle cx="5.4" cy="-12.6" r="1.1" fill="#3a2a30"/>
    <path d="M-3 4 Q0 6 3 4" stroke="${O}" stroke-width="1.6" fill="none" stroke-linecap="round"/><circle cx="-8" cy="3" r="1.8" fill="#ffb7a8"/><circle cx="8" cy="3" r="1.8" fill="#ffb7a8"/></g></g>`;
  const shore =
    // the sea on the horizon, gentle wave bands, the far shore rock and lighthouse
    `<path d="M-1200 180 L0 180 Q40 176 80 180 T160 180 T240 180 T320 180 T400 180 L1600 180 L1600 300 L-1200 300 Z" fill="#7cc8de"/>
     <path d="M-1200 198 L0 198 Q50 193 100 198 T200 198 T300 198 T400 198 L1600 198 L1600 300 L-1200 300 Z" fill="#6bbbd4"/>
     <path class="sc-wave" d="M12 190 q10 -4 20 0 M120 206 q12 -4 24 0 M232 192 q10 -4 20 0" stroke="#e8f8fc" stroke-width="2.2" fill="none" stroke-linecap="round"/>
     ${lighthouse}${boat}
     <path d="M-1200 226 Q-600 214 0 226 Q60 214 130 222 Q200 230 260 218 Q330 208 400 220 Q1000 232 1600 220 L1600 300 L-1200 300 Z" fill="#f4e6c4" stroke="${O}" stroke-width="2.5" stroke-linejoin="round"/>
     <path d="M-1200 252 L0 252 Q70 244 150 250 Q240 258 300 248 Q350 242 400 248 L1600 252 L1600 300 L-1200 300 Z" fill="#ecd9b0"/>
     <g fill="#e0c99c"><circle cx="40" cy="240" r="1.6"/><circle cx="110" cy="262" r="1.6"/><circle cx="182" cy="238" r="1.6"/><circle cx="300" cy="266" r="1.6"/><circle cx="354" cy="236" r="1.6"/><circle cx="250" cy="282" r="1.6"/><circle cx="74" cy="284" r="1.6"/></g>
     ${pool(120, 262, 24)}${pool(322, 276, 18)}
     <path d="M262 246 Q270 232 286 236 Q300 236 302 248 Z" fill="#a89b90" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>
     <path d="M-6 270 Q4 252 22 254 Q40 252 44 270 L44 300 L-6 300 Z" fill="#9c8f86" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>
     ${kelp(20, 52, "#6cc59c", 0.4)}${kelp(32, 38, "#8fd6a8", 1.8)}${kelp(374, 58, "#6cc59c", 1.1)}${kelp(386, 40, "#8fd6a8", 2.6)}
     ${shell(78, 246, 0.9, "#ffd9c2")}${shell(290, 284, 0.7, "#fff0e0")}${star(164, 288, 0.8)}${shell(352, 254, 0.6, "#ffc9d6")}${crab}`;

  // ---------- the bakery ----------
  const jar = (x, c, lid) => `<g transform="translate(${x} 132)"><rect x="-13" y="-30" width="26" height="30" rx="6" fill="#eaf6fb" stroke="${O}" stroke-width="2.2"/>
    <rect x="-10" y="-20" width="20" height="17" rx="4" fill="${c}"/><rect x="-14" y="-36" width="28" height="8" rx="3" fill="${lid}" stroke="${O}" stroke-width="2"/>
    <path d="M-8 -26 L-8 -6" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".7"/></g>`;
  const cakeDome = `<g transform="translate(96 246)">
    <path d="M-34 4 L34 4 L22 10 L-22 10 Z" fill="#fffaf3" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/><rect x="-4" y="10" width="8" height="14" fill="#fffaf3" stroke="${O}" stroke-width="2"/><ellipse cx="0" cy="25" rx="16" ry="4" fill="#fffaf3" stroke="${O}" stroke-width="2"/>
    <rect x="-24" y="-24" width="48" height="28" rx="5" fill="#ffc2d0" stroke="${O}" stroke-width="2.2"/><path d="M-24 -10 L24 -10" stroke="#fff3f6" stroke-width="5"/>
    <path d="M-24 -20 Q-18 -14 -12 -20 Q-6 -14 0 -20 Q6 -14 12 -20 Q18 -14 24 -20 L24 -24 L-24 -24 Z" fill="#fffaf3" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/>
    <circle cx="-10" cy="-28" r="4" fill="#ff5a6e" stroke="${O}" stroke-width="1.6"/><circle cx="4" cy="-28" r="4" fill="#ff5a6e" stroke="${O}" stroke-width="1.6"/><circle cx="16" cy="-27" r="3.4" fill="#ff5a6e" stroke="${O}" stroke-width="1.6"/>
    <path d="M-32 4 Q-34 -46 0 -48 Q34 -46 32 4" fill="#dff2fa" fill-opacity=".35" stroke="${O}" stroke-width="2.2"/><path d="M-22 -10 Q-22 -36 -6 -40" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/>
    <circle cx="0" cy="-51" r="4" fill="#ffd47a" stroke="${O}" stroke-width="2"/></g>`;
  const pin = `<g transform="translate(196 244) rotate(-6)"><rect x="-32" y="-6" width="64" height="12" rx="6" fill="#f0c48a" stroke="${O}" stroke-width="2.2"/><path d="M-24 -2 L24 -2" stroke="#fbe0b8" stroke-width="2.4" stroke-linecap="round"/>
    <rect x="-46" y="-3" width="15" height="6" rx="3" fill="#c98f5a" stroke="${O}" stroke-width="2"/><rect x="31" y="-3" width="15" height="6" rx="3" fill="#c98f5a" stroke="${O}" stroke-width="2"/></g>`;
  const crock = `<g transform="translate(270 248)"><path d="M-14 -22 L14 -22 L12 0 Q0 4 -12 0 Z" fill="#9fd3c0" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M-6 -22 Q-12 -46 -4 -52 Q4 -46 -2 -22 M4 -22 Q8 -40 16 -44 Q20 -36 8 -22" fill="#eef4f8" stroke="${O}" stroke-width="2" stroke-linejoin="round"/><path d="M-2 -22 L1 -56" stroke="#c98f5a" stroke-width="3" stroke-linecap="round"/><circle cx="1" cy="-58" r="4" fill="#f2a6a0" stroke="${O}" stroke-width="1.8"/>
    <path d="M-12 -12 L12 -12" stroke="#fff" stroke-width="2" opacity=".6"/></g>`;
  const sack = `<g transform="translate(322 250)"><path d="M-20 0 Q-24 -30 -14 -40 L14 -40 Q24 -30 20 0 Z" fill="#f4e8d2" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/><path d="M-14 -40 Q0 -46 14 -40 Q8 -50 0 -48 Q-8 -50 -14 -40 Z" fill="#e8d6b4" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M-9 -26 Q0 -32 9 -26 Q0 -12 -9 -26 Z" fill="#f2b27a" stroke="${O}" stroke-width="1.8"/><path d="M0 -29 L0 -18" stroke="${O}" stroke-width="1.6"/></g>`;
  const sprinkleJar = `<g transform="translate(150 248)"><rect x="-10" y="-26" width="20" height="26" rx="5" fill="#eaf6fb" stroke="${O}" stroke-width="2.2"/>
    <g stroke-width="2.4" stroke-linecap="round"><path d="M-5 -18 l3 -2" stroke="#ff8fb0"/><path d="M2 -12 l3 2" stroke="#7fd0ff"/><path d="M-4 -7 l3 1" stroke="#ffd86b"/><path d="M3 -20 l2 -3" stroke="#9be38d"/><path d="M-1 -14 l-2 3" stroke="#c49bff"/></g>
    <path d="M-11 -32 L11 -32 L9 -26 L-9 -26 Z" fill="#f2a6a0" stroke="${O}" stroke-width="2" stroke-linejoin="round"/></g>`;
  const bakery =
    `<path d="M-1200 252 L1600 252 L1600 300 L-1200 300 Z" fill="#d9a066" stroke="${O}" stroke-width="2.6"/>
     <path d="M-1200 252 L1600 252 L1600 262 L-1200 262 Z" fill="#e8b67c" stroke="${O}" stroke-width="2.4"/>
     <path d="M20 274 Q60 270 100 276 M150 284 Q200 280 260 286 M300 272 Q340 268 380 274" stroke="#c48a52" stroke-width="2" fill="none" stroke-linecap="round"/>
     <ellipse cx="128" cy="280" rx="5" ry="3" fill="none" stroke="#c48a52" stroke-width="2"/><ellipse cx="330" cy="288" rx="4" ry="2.5" fill="none" stroke="#c48a52" stroke-width="2"/>
     ${cakeDome}${sprinkleJar}${pin}${crock}${sack}
     <g transform="translate(0 120)">${jar(30, "#ffd86b", "#f2a6a0")}</g><g transform="translate(0 120)">${jar(368, "#c49bff", "#9fd3c0")}</g>`;

  const top = (sea) => sea
    ? svg("sc-top", "left:0;top:0;width:100%;height:240px", "0 0 400 240", `${cloud(20, 160, 0.7)}${cloud(300, 120, 0.6)}`, "xMidYMin slice")
    : "";
  const layer = document.createElement("div");
  layer.className = "tbt-scene";
  layer.setAttribute("aria-hidden", "true");
  layer.innerHTML =
    `<div class="sc-fish">${top(true)}${svg("sc-bot", "left:0;bottom:0;width:100%;height:300px", "0 0 400 300", shore)}</div>` +
    `<div class="sc-cake">${svg("sc-bot", "left:0;bottom:0;width:100%;height:300px", "0 0 400 300", bakery)}</div>`;
  document.body.prepend(layer);
})();
