// The garden behind the game (glow-up, 2026-12-25): a cottage garden the patch sits in.
// Far hills with hedgerows and little trees, puffy clouds, a potting shed, a scarecrow, an apple tree and
// sunflowers standing just behind the raised bed, the lawn with a stepping-stone path, a wheelbarrow of
// carrots, a watering can and pumpkins in front of it, and the white picket fence in its own strip under
// the buttons. The scene is placed around the board itself (it follows the bed when the screen turns or the
// patch changes size), so the bed always stands on the lawn. Art only: nothing here takes a tap.
// Clouds drift and the sunflowers sway; both stop with reduced motion.
(function () {
  "use strict";
  const O = "#7a4e32";
  const FH = 46; // fence strip height (smaller on short screens, see the CSS)

  // ---------- pieces ----------
  // a house-style puffy cloud: a flat bumpy top on a flat base, soft blue-grey underside
  const cloud = (w) => {
    const h = w * 0.42;
    return `<svg viewBox="0 0 100 42" width="${w}" height="${h}">
      <path d="M8 36 C2 36 2 26 10 25 C10 16 22 12 29 18 C32 6 52 2 58 14 C64 8 78 10 79 21 C90 19 98 28 92 36 Z" fill="#ffffff"/>
      <path d="M8 36 C5 35 4 32 5 30 C20 33 70 33 95 30 C96 33 95 35 92 36 Z" fill="#e3eef7"/></svg>`;
  };
  const clouds = [[3, 120, 230, 6], [9, 84, 190, 64], [17, 64, 160, 34], [27, 50, 140, 84]].map(([y, w, t, x]) => {
    const d = -(((x + 30) / 160) * t).toFixed(1);
    return `<div class="gd-drift gd-cloud" style="left:${x}vw;top:${y}vh;--from:${-(x + 30)}vw;--to:${130 - x}vw;--t:${t}s;--d:${d}s">${cloud(w)}</div>`;
  }).join("");

  // a little far-away tree: a trunk and a three-lobed canopy with a light side (never a lollipop)
  const farTree = (x, y, s, c1, c2) => `<g transform="translate(${x} ${y}) scale(${s})">
    <path d="M-2 0 L-1.5 -10 L1.5 -10 L2 0 Z" fill="#a8825e"/>
    <path d="M-11 -9 C-15 -13 -12 -21 -6 -20 C-6 -28 6 -29 7 -21 C13 -22 16 -14 11 -9 Z" fill="${c1}"/>
    <path d="M-7 -12 C-9 -15 -7 -19 -3 -18 C-3 -23 3 -24 4 -19 C1 -17 -2 -14 -7 -12 Z" fill="${c2}"/></g>`;

  // a hedge along a hill crest: overlapping leafy bumps following the curve (a soft shape, not a dotted line)
  function hedge(segs, r, c1, c2) {
    const pts = [];
    let [x0, y0] = segs[0];
    for (const [x1, y1, x2, y2, x3, y3] of segs.slice(1)) {
      for (let k = 0; k < 1; k += 0.02) {
        const u = 1 - k;
        pts.push([u * u * u * x0 + 3 * u * u * k * x1 + 3 * u * k * k * x2 + k * k * k * x3, u * u * u * y0 + 3 * u * u * k * y1 + 3 * u * k * k * y2 + k * k * k * y3]);
      }
      x0 = x3; y0 = y3;
    }
    let d = "", hl = "";
    pts.forEach(([x, y], i) => {
      if (i % 2) return;
      const rr = r * (0.85 + ((i * 37) % 10) / 30);
      d += `M${(x - rr).toFixed(1)} ${(y + 2).toFixed(1)} a${rr.toFixed(1)} ${(rr * 0.8).toFixed(1)} 0 0 1 ${(2 * rr).toFixed(1)} 0 Z`;
      hl += `M${(x - rr * 0.5).toFixed(1)} ${(y - rr * 0.25).toFixed(1)} a${(rr * 0.45).toFixed(1)} ${(rr * 0.3).toFixed(1)} 0 0 1 ${(rr * 0.9).toFixed(1)} 0 Z`;
    });
    return `<path d="${d}" fill="${c1}"/><path d="${hl}" fill="${c2}"/>`;
  }

  // far hills: two rolling layers, hedgerows along the field edges, a few far trees
  const hills = `<svg viewBox="0 0 1600 200" preserveAspectRatio="xMidYMax slice" class="gd-hills">
    <path d="M0 200 L0 70 C160 30 330 22 520 52 C700 80 820 34 1000 30 C1200 26 1400 60 1600 54 L1600 200 Z" fill="#d6ecc4"/>
    ${hedge([[0, 74], [160, 34, 330, 26, 520, 56], [700, 84, 820, 38, 1000, 34], [1200, 30, 1400, 64, 1600, 58]], 9, "#b3d99a", "#c4e3ad")}
    ${farTree(140, 52, 1.2, "#a9d68f", "#c3e5ac")}${farTree(178, 47, 0.9, "#9ccf84", "#bde2a5")}${farTree(610, 66, 1.1, "#a9d68f", "#c3e5ac")}
    ${farTree(980, 36, 1.3, "#9ccf84", "#bde2a5")}${farTree(1016, 34, 0.9, "#a9d68f", "#c3e5ac")}${farTree(1420, 62, 1.1, "#9ccf84", "#bde2a5")}
    <path d="M0 200 L0 122 C220 92 430 100 650 120 C860 140 1060 96 1290 98 C1430 100 1520 112 1600 118 L1600 200 Z" fill="#c8e5b1"/>
    ${hedge([[0, 124], [220, 94, 430, 102, 650, 122], [860, 142, 1060, 98, 1290, 100], [1430, 102, 1520, 114, 1600, 120]], 13, "#9fce86", "#b5dc9c")}
  </svg>`;

  // the potting shed: honey planks, a sage roof, a window with a flower box, a door with a little window,
  // stacked flowerpots and a rake leaning on the wall (brown and green: never a red barn)
  const planks = [...Array(8)].map((_, i) => `<path d="M${18 + i * 9.5} 52 V114" stroke="#b68759" stroke-width="1.6"/>`).join("");
  const shed = `<svg viewBox="0 0 120 124" class="gd-shed">
   <g stroke="${O}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">
    <path d="M12 116 V50 L60 22 L108 50 V116 Z" fill="#d7a874"/>
   </g>
   <g fill="none">${planks}</g>
   <g stroke="${O}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">
    <path d="M12 116 V50 L60 22 L108 50 V116 Z" fill="none"/>
    <path d="M3 54 L60 16 L117 54 L111 59 L60 26 L9 59 Z" fill="#86b07a"/>
    <path d="M60 16 L60 26" />
    <rect x="66" y="64" width="30" height="52" rx="3" fill="#9cc28f"/>
    <rect x="73" y="71" width="16" height="12" rx="2" fill="#d6eefa"/>
    <circle cx="70.5" cy="94" r="2" fill="#f2cf7a" stroke-width="1.4"/>
    <rect x="22" y="64" width="30" height="22" rx="3" fill="#d6eefa"/>
    <path d="M37 64 V86 M22 75 H52" stroke-width="1.8"/>
    <rect x="19" y="86" width="36" height="8" rx="2" fill="#a87b52"/>
   </g>
   <g stroke="${O}" stroke-width="1.5">
    <circle cx="25" cy="84" r="3.4" fill="#ffb8c8"/><circle cx="33" cy="83" r="3.4" fill="#fff1a8"/><circle cx="41" cy="84" r="3.4" fill="#ffb8c8"/><circle cx="49" cy="83" r="3.4" fill="#c9b6ff"/>
   </g>
   <path d="M24 70 L28 66 M40 70 L46 64" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity=".8"/>
   <g stroke="${O}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">
    <path d="M100 118 L113 66" stroke="#a87b52" stroke-width="3.2"/><path d="M106 66 L120 70 M108 62 L106 70 M112 63 L110 71 M116 64 L114 72" stroke-width="1.8"/>
    <path d="M24 116 L26 104 H40 L42 116 Z" fill="#e39a6a"/><path d="M23 104 H43 V100 H23 Z" fill="#eaa77a"/>
    <path d="M28 100 L29 92 H38 L39 100 Z" fill="#e39a6a"/>
   </g>
  </svg>`;

  // the scarecrow: a friendly sack-face with dot eyes and blush, a straw hat, a patched shirt on a cross pole
  const scarecrow = `<svg viewBox="0 0 92 140" class="gd-crow">
   <g stroke="${O}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">
    <path d="M44 136 V40 H48 V136 Z" fill="#b68759"/>
    <path d="M8 62 H84 V67 H8 Z" fill="#b68759"/>
    <path d="M8 60 L2 58 M8 64 L1 65 M8 68 L3 72 M84 60 L90 58 M84 64 L91 65 M84 68 L89 72" stroke="#d9b24a" stroke-width="2"/>
    <path d="M24 58 C30 54 62 54 68 58 L70 70 L60 70 L62 102 H30 L32 70 L22 70 Z" fill="#8fb4d9"/>
    <rect x="50" y="76" width="9" height="9" rx="1.5" fill="#f2cf7a" stroke-width="1.6"/>
    <path d="M52 78 L57 83 M57 78 L52 83" stroke-width="1.1"/>
    <path d="M38 102 L36 112 M46 102 L46 114 M54 102 L56 112" stroke="#d9b24a" stroke-width="2"/>
    <path d="M30 38 C30 24 62 24 62 38 C62 50 54 56 46 56 C38 56 30 50 30 38 Z" fill="#f3e2bf"/>
    <path d="M16 30 C26 26 66 26 76 30 C72 34 20 34 16 30 Z" fill="#f2cf7a"/>
    <path d="M32 29 C32 14 60 14 60 29 Z" fill="#f2cf7a"/>
    <path d="M32 25 C42 27 50 27 60 25 L60 29 C50 31 42 31 32 29 Z" fill="#e98a74" stroke-width="1.6"/>
   </g>
   <circle cx="40" cy="40" r="2.2" fill="${O}"/><circle cx="52" cy="40" r="2.2" fill="${O}"/>
   <ellipse cx="36" cy="46" rx="3" ry="2" fill="#ffb0c0"/><ellipse cx="56" cy="46" rx="3" ry="2" fill="#ffb0c0"/>
   <path d="M41 48 C43 50.5 49 50.5 51 48" fill="none" stroke="${O}" stroke-width="1.6" stroke-linecap="round"/>
   <path d="M41 52.5 h2 M45 53 h2 M49 52.5 h2" stroke="${O}" stroke-width="1.2" stroke-linecap="round"/>
  </svg>`;

  // an apple tree: a forked trunk and a canopy built from layered lobes, light on the sunny side, with apples
  const appleTree = `<svg viewBox="0 0 130 150" class="gd-tree">
   <g stroke="${O}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">
    <path d="M58 146 C60 120 58 104 50 92 L56 90 C62 98 64 104 65 110 C68 100 74 94 82 90 L86 94 C76 102 72 116 72 146 Z" fill="#a8825e"/>
    <path d="M14 78 C2 72 4 52 20 50 C16 30 40 20 52 32 C58 12 92 12 96 34 C112 28 128 44 118 60 C130 70 120 92 102 88 C96 100 74 100 66 92 C56 102 30 100 26 88 C18 90 12 86 14 78 Z" fill="#7cc06a"/>
   </g>
   <path d="M24 70 C18 64 22 54 32 56 C30 44 44 38 52 46 C54 32 74 30 80 42 C72 44 64 50 62 58 C52 54 40 58 40 68 C34 64 28 66 24 70 Z" fill="#9ad482"/>
   <path d="M70 84 C78 88 92 86 98 78 C106 80 112 74 112 68" fill="none" stroke="#63a957" stroke-width="3" stroke-linecap="round"/>
   <path d="M30 86 C36 90 46 90 52 84" fill="none" stroke="#63a957" stroke-width="3" stroke-linecap="round"/>
   <g stroke="${O}" stroke-width="1.6">
    <circle cx="34" cy="74" r="5" fill="#f2826f"/><circle cx="66" cy="62" r="5" fill="#f2826f"/><circle cx="96" cy="50" r="5" fill="#f2826f"/>
    <circle cx="88" cy="74" r="5" fill="#f2826f"/><circle cx="52" cy="40" r="5" fill="#ffc76b"/><circle cx="108" cy="66" r="5" fill="#f2826f"/>
   </g>
   <path d="M32.5 72 l1.5 -1.5 M64.5 60 l1.5 -1.5 M94.5 48 l1.5 -1.5 M86.5 72 l1.5 -1.5 M106.5 64 l1.5 -1.5" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>
  </svg>`;

  // sunflowers: three heads on leafy stems (they sway a little)
  const petals = (cx, cy, r) => [...Array(12)].map((_, k) => {
    const a = (k * Math.PI) / 6, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
    return `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(r * 0.55).toFixed(1)}" ry="${(r * 0.3).toFixed(1)}" transform="rotate(${k * 30} ${x.toFixed(1)} ${y.toFixed(1)})"/>`;
  }).join("");
  const head = (cx, cy, r) => `<g fill="#ffd35a" stroke="${O}" stroke-width="1.4">${petals(cx, cy, r)}</g>
    <circle cx="${cx}" cy="${cy}" r="${r * 0.62}" fill="#a8693f" stroke="${O}" stroke-width="1.8"/>
    <circle cx="${cx - r * 0.18}" cy="${cy - r * 0.18}" r="${r * 0.2}" fill="#c98a5a"/>`;
  const sunflowers = `<svg viewBox="0 0 70 130" class="gd-sun">
   <g stroke="${O}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" fill="#6fb85f">
    <path d="M22 130 C22 96 18 70 16 38" fill="none" stroke="#5a9e4c" stroke-width="3.4"/>
    <path d="M44 130 C44 100 48 76 52 52" fill="none" stroke="#5a9e4c" stroke-width="3.4"/>
    <path d="M33 130 C33 110 32 96 33 80" fill="none" stroke="#5a9e4c" stroke-width="3"/>
    <path d="M20 92 C8 92 4 84 6 78 C14 80 20 84 20 92 Z"/><path d="M46 96 C58 98 64 90 62 84 C54 84 48 88 46 96 Z"/>
    <path d="M22 66 C32 64 36 58 34 52 C26 54 22 58 22 66 Z"/><path d="M33 110 C24 108 20 102 22 98 C28 100 32 104 33 110 Z"/>
   </g>
   ${head(16, 34, 11)}${head(52, 48, 10)}${head(33, 76, 8)}
  </svg>`;

  // the wheelbarrow of pulled carrots
  const carrotPile = [[30, 30, -30], [40, 26, -8], [50, 28, 14], [60, 31, 32], [36, 34, -50], [55, 34, 50]].map(([x, y, r]) =>
    `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M-2 -6 C-5 -12 -8 -13 -9 -11 M0 -6 C0 -13 2 -15 3 -15 M2 -6 C5 -11 8 -12 9 -10" fill="none" stroke="#4f9d4a" stroke-width="2.4" stroke-linecap="round"/>
     <path d="M-4 -6 C-2 -8 2 -8 4 -6 C3 2 1 8 0 11 C-1 8 -3 2 -4 -6 Z" fill="#ff9a4d" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/></g>`).join("");
  const barrow = `<svg viewBox="0 0 100 64" class="gd-barrow">
   ${carrotPile}
   <g stroke="${O}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">
    <path d="M18 34 H78 L70 50 H28 Z" fill="#8fb4d9"/>
    <path d="M22 38 H74" stroke="#bcd5ec" stroke-width="2.4"/>
    <path d="M78 34 L96 26" stroke="#a87b52" stroke-width="3.4"/>
    <path d="M34 50 L30 60 M62 50 L64 58" stroke-width="2.6"/>
    <circle cx="30" cy="54" r="8" fill="#5a4636"/><circle cx="30" cy="54" r="3" fill="#c9b6a0"/>
   </g>
  </svg>`;

  // the watering can and a trowel stuck in the lawn
  const can = `<svg viewBox="0 0 80 56" class="gd-can">
   <g stroke="${O}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">
    <path d="M14 52 L12 22 H40 L38 52 Z" fill="#9fc7a3"/>
    <path d="M18 22 C18 9 34 9 34 22" fill="none" stroke-width="2.8"/>
    <path d="M38 30 L52 16 L56 20 L40 38 Z" fill="#9fc7a3"/>
    <path d="M50 12 L58 20 L61 16 L54 9 Z" fill="#7fae86"/>
    <path d="M16 30 H36" stroke="#c4e0c6" stroke-width="2.4"/>
    <path d="M10 52 H42" stroke-width="2"/>
    <path d="M68 50 L64 38 L72 38 Z" fill="#c9cdd3"/>
    <path d="M68 38 V26" stroke="#a87b52" stroke-width="3.4"/>
   </g>
  </svg>`;

  const pumpkins = `<svg viewBox="0 0 70 40" class="gd-pump">
   <g stroke="${O}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">
    <path d="M10 36 C2 36 2 18 12 16 C16 14 22 14 26 16 C36 18 36 36 28 36 Z" fill="#ffa95c"/>
    <path d="M19 16 C17 22 17 30 19 36" fill="none" stroke-width="1.6"/>
    <path d="M19 15 L21 8" stroke="#6f8f4a" stroke-width="2.6"/>
    <path d="M42 37 C36 37 36 25 44 24 C47 23 51 23 54 24 C62 25 62 37 56 37 Z" fill="#ffc06b"/>
    <path d="M49 24 C48 28 48 33 49 37" fill="none" stroke-width="1.4"/>
    <path d="M49 23 L50 18" stroke="#6f8f4a" stroke-width="2.2"/>
    <path d="M21 9 C28 4 34 8 33 12 C28 14 24 12 21 9 Z" fill="#7cc06a"/>
   </g>
  </svg>`;

  // a clover clump / grass tuft for the lawn (not tiny dots: soft blade shapes)
  const tuft = (cls) => `<svg viewBox="-11 -16 22 16" class="${cls}"><path d="M-6 0 C-7 -5 -9 -9 -11 -11 C-6 -8 -4 -4 -3 0 Z M-2 0 C-2 -6 -1 -11 1 -15 C2 -10 2 -5 2 0 Z M3 0 C4 -5 7 -9 10 -11 C8 -7 6 -3 6 0 Z" fill="#8fcf7a" fill-opacity=".75"/></svg>`;

  // a clump of little cottage flowers on stems (five round petals each)
  const flower = (x, y, c) => [...Array(5)].map((_, k) => {
    const an = (k * 2 * Math.PI) / 5 - Math.PI / 2;
    return `<circle cx="${(x + Math.cos(an) * 3.4).toFixed(1)}" cy="${(y + Math.sin(an) * 3.4).toFixed(1)}" r="2.8" fill="${c}"/>`;
  }).join("") + `<circle cx="${x}" cy="${y}" r="2" fill="#ffd35a"/>`;
  const clump = (c) => `<svg viewBox="0 0 34 30"><path d="M10 30 C10 24 9 20 8 14 M17 30 C17 22 18 16 18 9 M24 30 C24 25 25 21 27 16" fill="none" stroke="#6fb85f" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M17 30 C12 27 10 24 11 22 C14 23 16 26 17 30 Z M17 30 C22 27 25 25 25 22 C22 23 19 26 17 30 Z" fill="#7cc06a"/>
    ${flower(8, 12, c)}${flower(18, 7, c)}${flower(27, 14, "#ffffff")}</svg>`;

  // the stepping stones from the bed to the gate
  const stones = `<svg viewBox="0 0 60 120" class="gd-stones" preserveAspectRatio="xMidYMin meet">
   <g fill="#efe6d4" stroke="#cdbb9c" stroke-width="2">
    <ellipse cx="30" cy="12" rx="17" ry="7"/><ellipse cx="24" cy="44" rx="18" ry="7.5"/><ellipse cx="34" cy="78" rx="19" ry="8"/><ellipse cx="27" cy="110" rx="20" ry="8.5"/>
   </g></svg>`;

  const pickets = [...Array(80)].map((_, i) =>
    `<path d="M${i * 22 + 4} ${FH} L${i * 22 + 4} 12 L${i * 22 + 11} 4 L${i * 22 + 18} 12 L${i * 22 + 18} ${FH} Z"/>`).join("");
  const fence = `<svg class="gd-fence" viewBox="0 0 1600 ${FH}" preserveAspectRatio="xMinYMax slice">
    <rect x="0" y="${FH - 10}" width="1800" height="12" fill="#bfdfa6"/>
    <g fill="#fffaf0" stroke="#e4d6bf" stroke-width="1.5" stroke-linejoin="round"><rect x="0" y="17" width="1800" height="6"/><rect x="0" y="31" width="1800" height="6"/>${pickets}</g>
  </svg>`;

  const layer = document.createElement("div");
  layer.className = "garden";
  layer.setAttribute("aria-hidden", "true");
  layer.innerHTML = `<div class="gd-sky"></div>${clouds}
    <div class="gd-far">${hills}</div>
    <div class="gd-lawn"></div>
    <div class="gd-p gd-p-tree">${appleTree}</div>
    <div class="gd-p gd-p-shed">${shed}</div>
    <div class="gd-p gd-p-sun">${sunflowers}</div>
    <div class="gd-p gd-p-crow">${scarecrow}</div>
    <div class="gd-bedshadow"></div>
    <div class="gd-p gd-p-stones">${stones}</div>
    <div class="gd-p gd-p-barrow">${barrow}</div>
    <div class="gd-p gd-p-can">${can}</div>
    <div class="gd-p gd-p-pump">${pumpkins}</div>
    <div class="gd-p gd-f1">${clump("#ffb8c8")}</div><div class="gd-p gd-f2">${clump("#c9b6ff")}</div><div class="gd-p gd-f3">${clump("#ffffff")}</div><div class="gd-p gd-f4">${clump("#ffb8c8")}</div>
    <div class="gd-p gd-t1">${tuft("")}</div><div class="gd-p gd-t2">${tuft("")}</div><div class="gd-p gd-t3">${tuft("")}</div><div class="gd-p gd-t4">${tuft("")}</div>
    ${fence}`;
  document.body.prepend(layer);

  // ---------- placing the scene around the bed ----------
  const board = document.getElementById("board");
  const q = (s) => layer.querySelector(s);
  const put = (el, x, bottomY, w) => {   // x = left edge, bottomY = where its feet are (px from the top of the screen)
    el.style.left = Math.round(x) + "px";
    el.style.top = Math.round(bottomY) + "px";
    el.style.width = Math.round(w) + "px";
  };
  let raf = 0;
  function place() {
    raf = 0;
    if (!board) return;
    const r = board.getBoundingClientRect(), W = innerWidth, H = innerHeight;
    if (!r.width) return;
    const fenceTop = H - (H <= 480 ? 30 : FH);
    const side = Math.min(r.left, W - r.right);           // room beside the bed
    const roomy = side >= 150;
    // the horizon: just behind the top of the bed (a wide screen: a little higher, so the hills show)
    const horizon = Math.max(60, r.top + (roomy ? -20 : 26));
    layer.style.setProperty("--horizon", horizon + "px");
    // things standing behind the bed: their feet a little below its top edge, so the bed is in front of them
    const back = r.top + 14;
    // narrow screens: the back props fit in the gap between the status strip and the bed (or stay hidden if it's tiny)
    const pills = document.querySelector(".hs-strip"), gap = r.top - (pills ? pills.getBoundingClientRect().bottom : 0);
    const s = roomy ? Math.min(1.5, Math.max(1, side / 180)) : Math.max(0.5, Math.min(0.86, (gap + 6) / 118));
    layer.classList.toggle("gd-snug", !roomy && gap < 40);
    if (roomy) {
      // wide screens: the shed, tree, sunflowers and scarecrow stand on the lawn beside the bed
      const feet = Math.min(r.bottom - 6, fenceTop - 30);
      put(q(".gd-p-tree"), Math.max(4, r.left - 320 * s), feet - 26 * s, 130 * s * 0.92);
      put(q(".gd-p-shed"), r.left - 150 * s, feet, 120 * s);
      put(q(".gd-p-sun"), r.right + 14 * s, feet - 4, 70 * s);
      put(q(".gd-p-crow"), Math.min(W - 96 * s, r.right + 96 * s), feet - 10, 92 * s);
    } else {
      put(q(".gd-p-shed"), Math.max(2, r.left - 18), back, 120 * s);
      put(q(".gd-p-tree"), Math.min(W - 112 * s, r.right - 96 * s), back - 4, 130 * s);
      put(q(".gd-p-crow"), Math.min(W - 84 * s, r.right - 86 * s) - 70 * s, back + 2, 92 * s);
      put(q(".gd-p-sun"), Math.max(2, r.left - 18) + 108 * s, back + 2, 70 * s * 0.9);
    }
    // the bed's shadow on the lawn
    const sh = q(".gd-bedshadow");
    sh.style.left = Math.round(r.left - 10) + "px"; sh.style.top = Math.round(r.bottom - 14) + "px";
    sh.style.width = Math.round(r.width + 20) + "px";
    // in front of the bed: the path to the gate, the wheelbarrow, the can and the pumpkins
    const front = Math.min(fenceTop - 2, r.bottom + (roomy ? 70 : 62));   // on the lawn between the bed and the buttons
    const fs = Math.min(1.4, Math.max(0.8, (W - r.width) / 300 + 0.8));
    const st = q(".gd-p-stones");
    st.style.left = Math.round(r.left + r.width / 2 - 30) + "px"; st.style.top = Math.round(r.bottom + 2) + "px";
    st.style.height = Math.max(0, Math.round(fenceTop - r.bottom + 6)) + "px";
    st.style.display = roomy ? "none" : "";   // (wide screens: the hint text sits there)
    if (roomy) {   // beside the bed, on the same lawn as the shed and the scarecrow
      const feet = Math.min(r.bottom - 6, fenceTop - 30);
      put(q(".gd-p-barrow"), Math.max(2, r.left - 260 * s), feet + 14 * s, 100 * s);
      put(q(".gd-p-pump"), r.right + 20 * s, feet + 14 * s, 70 * s);
      put(q(".gd-p-can"), Math.min(W - 84 * s, r.right + 200 * s), feet + 6 * s, 80 * s);
    } else {
      put(q(".gd-p-barrow"), Math.max(2, r.left - 4), front, 100 * fs * 0.8);
      put(q(".gd-p-can"), Math.min(W - 82 * fs, r.right - 78), front, 80 * fs * 0.8);
      put(q(".gd-p-pump"), Math.min(W - 70, r.right - 150), front + 2, 70 * fs * 0.75);
    }
    // flower clumps dotted about the lawn (spread wider when there's room)
    [[0.03, 60], [0.93, 84], [0.22, 170], [0.8, 210]].forEach(([fx, dy], k) => {
      const el = q(".gd-f" + (k + 1)), x = fx * W;
      el.style.display = roomy || k < 2 ? "" : "none";
      put(el, x, Math.min(fenceTop - 10, horizon + dy), 34);
    });
    put(q(".gd-t1"), r.left + r.width * 0.18, Math.min(fenceTop, r.bottom + 34), 20);
    put(q(".gd-t2"), r.left + r.width * 0.72, Math.min(fenceTop, r.bottom + 24), 18);
    put(q(".gd-t3"), 10, horizon + 40, 18);
    put(q(".gd-t4"), W - 30, horizon + 56, 20);
  }
  const later = () => { if (!raf) raf = requestAnimationFrame(place); };
  addEventListener("resize", later);
  addEventListener("scroll", later, { passive: true, capture: true });   // the page or the patch scrolling
  if (window.ResizeObserver && board) new ResizeObserver(later).observe(board);
  later();
  window.GARDEN = { place };
})();
