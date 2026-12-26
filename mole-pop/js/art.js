/* Mole Pop: every drawing, in code. House style: flat fills, the one #7a4e32 outline, round joins and caps.
   The moles are Carrot Patch's (lilac fur #b6a1b8, star nose, "all head" domes with paws), given the house glow-up:
   tall-oval eyes with cream rings, soft white brows, pink cheeks and a little "w" mouth.
   A hole is one small SVG (viewBox 0 -20 120 170): the soil mound, the dark pit, whoever is in it, then the mound's front lip
   over them. Every clip id is made with a running number, so no two drawings ever share one. */
window.MP_ART = (() => {
  "use strict";
  const O = "#7a4e32", CREAM = "#fffaf2", BLUSH = "#ffb0c0", NOSE = "#ff7f9c", PAW = "#ffb8c8";
  const SOIL = "#d7a46f", PIT = "#634129", WALL = "#8c5f40";
  const FUR = { mole: ["#b6a1b8", "#e6dae6"], gold: ["#f4c457", "#fff0c4"], pot: ["#b6a1b8", "#e6dae6"] };
  let uid = 0;
  const S = (w = 3) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const star = (cx, cy, R, r, n = 5) => {
    let d = "";
    for (let k = 0; k < n * 2; k++) {
      const a = -Math.PI / 2 + (k * Math.PI) / n, q = k % 2 ? r : R;
      d += (k ? "L" : "M") + (cx + q * Math.cos(a)).toFixed(2) + " " + (cy + q * Math.sin(a)).toFixed(2);
    }
    return d + "Z";
  };
  // a four-point sparkle
  const sparkle = (cx, cy, r) => { const q = r * 0.2; return `M${cx} ${cy - r} Q${cx + q} ${cy - q} ${cx + r} ${cy} Q${cx + q} ${cy + q} ${cx} ${cy + r} Q${cx - q} ${cy + q} ${cx - r} ${cy} Q${cx - q} ${cy - q} ${cx} ${cy - r} Z`; };

  // ---------------- the mole ----------------
  // face: "up" (happy, eyes open), "bonk" (happy squeezed eyes, a little "o"), "oh" (surprised: the pot just came off)
  const DOME = "M16 128 C14 70 32 30 60 30 C88 30 106 70 104 128 Z";
  function moleFace(face) {
    let eyes;
    if (face === "bonk") {
      eyes = `<path d="M38 74 Q44 65 50 74 M70 74 Q76 65 82 74" fill="none" ${S(3.2)}/>`;
    } else {
      const k = face === "oh" ? 1.12 : 1;
      eyes = [44, 76].map((x) => `<ellipse cx="${x}" cy="71" rx="${(6.4 * k).toFixed(2)}" ry="${(10.4 * k).toFixed(2)}" fill="${CREAM}"/>` +
        `<ellipse cx="${x}" cy="72" rx="${(4.3 * k).toFixed(2)}" ry="${(8.3 * k).toFixed(2)}" fill="${O}"/><circle cx="${x + 1.7}" cy="68" r="1.6" fill="#fff"/>`).join("");
    }
    const by = face === "oh" ? 49 : 53;
    const brows = `<ellipse cx="44" cy="${by}" rx="5.2" ry="2.9" fill="${CREAM}"/><ellipse cx="76" cy="${by}" rx="5.2" ry="2.9" fill="${CREAM}"/>`;
    const mouth = face === "up" ? `<path d="M53 99 Q56.5 103 60 99 Q63.5 103 67 99" fill="none" ${S(2.4)}/>`
      : `<ellipse cx="60" cy="101" rx="3.6" ry="4.2" fill="#d97a8a" ${S(2.2)}/>`;
    return brows + eyes + `<ellipse cx="31" cy="88" rx="7" ry="4.4" fill="${BLUSH}"/><ellipse cx="89" cy="88" rx="7" ry="4.4" fill="${BLUSH}"/>` + mouth;
  }
  function moleBody(kind) {
    const [fur, muz] = FUR[kind] || FUR.mole;
    return `<path d="${DOME}" fill="${fur}" ${S(3)}/><ellipse cx="60" cy="96" rx="25" ry="18" fill="${muz}"/>` +
      `<path d="${star(60, 87, 7.6, 4.1)}" fill="${NOSE}" ${S(2)}/>`;
  }
  // an upside-down terracotta flowerpot worn as a hat, with a sprout poking out of its drainage hole
  const POT = `<g><path d="M58 16 C58 8 55 3 51 0" fill="none" stroke="${O}" stroke-width="5.4" stroke-linecap="round"/><path d="M58 16 C58 8 55 3 51 0" fill="none" stroke="#8fd06e" stroke-width="2.4" stroke-linecap="round"/>` +
    `<path d="M51 1 C44 -4 39 1 42 6 C47 7 50 5 51 1 Z" fill="#8fd06e" ${S(2.2)}/><path d="M56 6 C60 -1 67 0 67 5 C64 9 59 9 56 6 Z" fill="#8fd06e" ${S(2.2)}/>` +
    `<path d="M40 14 H80 L87 42 H33 Z" fill="#e9875a" ${S(3)}/><path d="M47 21 L45 34" stroke="#f4a476" stroke-width="3.4" stroke-linecap="round"/>` +
    `<rect x="27" y="39" width="66" height="13" rx="5" fill="#f4a476" ${S(3)}/></g>`;
  // the gold mole's two sparkles
  const SPARKS = `<path d="${sparkle(14, 46, 10)}" fill="#fff6d0" ${S(2.2)}/><path d="${sparkle(107, 60, 7)}" fill="#fff6d0" ${S(2)}/>`;
  const PAWS = `<path d="M27 133 C27 124 45 124 45 133 C45 140 27 140 27 133 Z M75 133 C75 124 93 124 93 133 C93 140 75 140 75 133 Z" fill="${PAW}" ${S(2.5)}/>`;

  // ---------------- Daisy (the one bunny): the friend you must NOT pop ----------------
  // Her own Dress-Up Closet drawing (viewBox -20 -40 240 290, body line x 100), baked in js/daisy.js, at 0.55 so her chin rests
  // on the pit's rim. Each copy gets its own ids (the baked drawing would otherwise share its clips between holes).
  const DAISY_K = 0.55;
  let dn = 0;
  function own(svg) {
    const tag = "d" + (++dn) + "_";
    const ids = [...new Set([...svg.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]))];
    let s = svg;
    for (const id of ids) s = s.split(`"${id}"`).join(`"${tag}${id}"`).split(`#${id})`).join(`#${tag}${id})`).split(`#${id}"`).join(`#${tag}${id}"`);
    return s.replace(/\bvnk(\d+)/g, `vnk$1${tag}`);
  }
  function daisy() {
    const svg = window.MP_DAISY || "";
    if (!svg) return "";
    const inner = own(svg).replace(/^<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "");
    return `<svg x="${(60 - 120 * DAISY_K).toFixed(1)}" y="-2" width="${240 * DAISY_K}" height="${290 * DAISY_K}" viewBox="-20 -40 240 290" overflow="visible">${inner}</svg>`;
  }
  // her carrot, held up at the rim in her right paw (the viewer's right)
  const CARROT = `<g transform="translate(97 106) rotate(12)"><path d="M0 -24 C-4 -33 -11 -35 -15 -32 C-11 -28 -5 -25 -1 -22 Z M0 -24 C0 -33 3 -38 7 -39 C7 -33 4 -28 1 -23 Z M1 -23 C6 -30 12 -30 15 -27 C11 -24 6 -22 1 -21 Z" fill="#7cc46a" ${S(2.2)}/>` +
    `<path d="M-9 -20 C-5 -24 6 -24 10 -20 C9 -4 5 8 1.6 18 C0.7 20 -0.7 20 -1.6 18 C-5 8 -8 -4 -9 -20 Z" fill="#ff9a4d" ${S(2.5)}/><path d="M-5 -10 H1 M-2 -1 H4" stroke="${O}" stroke-width="2" stroke-linecap="round"/></g>` +
    `<path d="M87 131 C87 122 104 122 104 131 C104 138 87 138 87 131 Z" fill="#f8e5d8" ${S(2.5)}/>`;

  // ---------------- the tilled mound (Mr. Picky's glow-up, 2026-12-25) ----------------
  // The pit and the lip keep their exact old shapes (the critters are clipped to them); around them, a heap of
  // freshly dug soil with a lit top, crumbly clods on the rim, a shadowed burrow and grass tufts at its foot.
  const SOIL_LT = "#e6ba86", SOIL_DK = "#c08a56", BURROW = "#4b2f1c";
  const tuft = (x, y, k, flip) => `<path transform="translate(${x} ${y}) scale(${flip ? -k : k} ${k})" d="M-8 0 C-8 -6 -10 -10 -13 -13 C-7 -11 -4 -7 -3 -2 C-2 -9 0 -14 2 -17 C3 -11 3 -6 2 -1 C4 -6 8 -9 12 -10 C9 -6 7 -3 7 0 Z" fill="#8cc873"/><path transform="translate(${x} ${y}) scale(${flip ? -k : k} ${k})" d="M-1 0 C-1 -5 0 -9 2 -12" fill="none" stroke="#6fae58" stroke-width="1.6" stroke-linecap="round"/>`;
  const MOUND_BACK = `<ellipse cx="60" cy="138" rx="64" ry="13" fill="#8cc873" opacity=".7"/><path d="M0 126 C-2 112 10 103 23 101 C29 94 41 92 49 96 C56 89 67 89 73 94 C81 91 93 95 97 101 C110 103 122 112 120 126 C118 138 100 144 60 144 C20 144 2 138 0 126 Z" fill="${SOIL}" ${S(3)}/>` +
    `<path d="M13 109 C21 101 33 97 46 100 C54 94 66 94 72 98 C83 96 95 100 105 107 C91 103 31 103 13 109 Z" fill="${SOIL_LT}"/>` +
    [[18, 110, 7, 4.6], [101, 108, 7.5, 4.8], [38, 100, 6, 4], [82, 99, 6.5, 4]].map(([x, y, rx, ry]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${SOIL_DK}" ${S(2)}/><ellipse cx="${x - rx * 0.3}" cy="${y - ry * 0.35}" rx="${rx * 0.4}" ry="${ry * 0.3}" fill="${SOIL_LT}"/>`).join("") +
    `<circle cx="28" cy="104" r="1.6" fill="${SOIL_DK}"/><circle cx="92" cy="103" r="1.4" fill="${SOIL_DK}"/><circle cx="60" cy="95" r="1.5" fill="${SOIL_DK}"/>`;
  const PIT_SVG = `<ellipse cx="60" cy="120" rx="50" ry="16" fill="${PIT}" ${S(2.6)}/><path d="M11.5 117 C22 105.5 98 105.5 108.5 117 C94 111 26 111 11.5 117 Z" fill="${WALL}"/>` +
    `<path d="M18 121 C30 113 90 113 102 121 C88 118 32 118 18 121 Z" fill="${BURROW}"/><ellipse cx="60" cy="126" rx="30" ry="6" fill="${BURROW}"/>`;
  const LIP = `<path d="M2 121 A58 22 0 0 0 118 121 L110 120 A50 16 0 0 1 10 120 Z" fill="${SOIL}" ${S(3)}/>` +
    `<path d="M12 124 C30 131 90 131 108 124 C104 129 98 132 92 134 C70 137 50 137 28 134 C20 132 15 128 12 124 Z" fill="${SOIL_LT}"/>` +
    [[24, 136, 6.5, 4.2], [60, 141, 7, 4], [95, 135, 6, 4]].map(([x, y, rx, ry]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${SOIL_DK}" ${S(2)}/><ellipse cx="${x - rx * 0.3}" cy="${y - ry * 0.35}" rx="${rx * 0.4}" ry="${ry * 0.3}" fill="${SOIL_LT}"/>`).join("") +
    `<circle cx="42" cy="138" r="1.6" fill="${SOIL_DK}"/><circle cx="78" cy="139" r="1.5" fill="${SOIL_DK}"/><circle cx="110" cy="129" r="1.3" fill="${SOIL_DK}"/>` +
    tuft(3, 133, 0.9, false) + tuft(117, 131, 0.85, true) + tuft(108, 141, 0.6, false);

  // ---------------- one hole ----------------
  // The game fills [data-crit] (clipped by the pit) and [data-paws] (resting on the lip).
  function hole() {
    const n = ++uid;
    return `<svg class="mp-hole" viewBox="0 -20 120 170" aria-hidden="true">
<defs><clipPath id="mp-c${n}"><path d="M-40 -60 H160 V120 H110 A50 16 0 0 1 10 120 H-40 Z"/></clipPath>
<clipPath id="mp-p${n}"><rect x="-40" y="-60" width="200" height="206"/></clipPath></defs>
${MOUND_BACK}${PIT_SVG}
<g clip-path="url(#mp-c${n})"><g data-crit></g></g>
${LIP}
<g clip-path="url(#mp-p${n})"><g data-paws></g></g>
<g data-fx></g>
</svg>`;
  }
  // what goes in a hole: [the critter, its paws]
  function critter(kind, face) {
    if (kind === "daisy") return [daisy(), CARROT];
    const hat = kind === "pot" && face === "up" ? POT : "";
    return [moleBody(kind) + moleFace(face) + (kind === "gold" ? SPARKS : "") + hat, PAWS];
  }
  // a popped-off pot, for its little hop away
  const POT_ALONE = `<svg viewBox="22 -8 76 64" aria-hidden="true">${POT}</svg>`;
  // the bonk: a flat ring of short dashes, and little stars that pop above the head
  const BURST = [0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<path d="M0 -36 V-48" transform="rotate(${a})" stroke="${O}" stroke-width="8" stroke-linecap="round"/><path d="M0 -36 V-48" transform="rotate(${a})" stroke="#fff6d0" stroke-width="4" stroke-linecap="round"/>`).join("");
  const STARS = (gold) => [[-28, 4, 8], [0, -10, 10], [28, 4, 8]].map(([x, y, r]) => `<path d="${star(x, y, r, r * 0.5)}" fill="${gold ? "#ffd45e" : "#fff6d0"}" ${S(2.2)}/>`).join("");

  // ---------------- the garden behind the holes ----------------
  // Drawn to the stage's own size in pixels (w x h), with the lawn starting at y = lawn. Few, big props: the sky, one
  // cloud pair, the hill with the windmill, a picket fence, one big pot of poppies.
  function scene(w, h, lawn, still, spots = []) {
    const u = Math.max(0.72, Math.min(1.6, Math.min(w / 380, lawn / 150)));
    const fenceY = lawn + 2, ph = 30 * u, pw = 14 * u, gap = 10 * u;
    const cloud = (x, y, s) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(3)})"><path d="M-30 0 C-31 -11 -21 -17 -13 -13 C-9 -24 9 -26 14 -16 C23 -20 32 -11 30 0 Z" fill="#fffaf3" ${S(2.5 / s)}/></g>`;
    let fence = "";
    for (let x = -6; x < w + pw; x += pw + gap) fence += `<path d="M${x.toFixed(1)} ${fenceY} V${(fenceY - ph + 6 * u).toFixed(1)} L${(x + pw / 2).toFixed(1)} ${(fenceY - ph).toFixed(1)} L${(x + pw).toFixed(1)} ${(fenceY - ph + 6 * u).toFixed(1)} V${fenceY} Z" fill="#fff7ea" ${S(2.5)}/>`;
    const rail = (y) => `<rect x="-6" y="${y.toFixed(1)}" width="${w + 12}" height="${(5 * u).toFixed(1)}" rx="${(2 * u).toFixed(1)}" fill="#f2e3c9" ${S(2.5)}/>`;
    // the windmill: a tapered tower, a coral cap, four sails turning slowly (still under reduced motion)
    const T = Math.min(1.08 * u, (lawn - 8 - 0.55 * ph) / 136), mx = w * 0.8, my = fenceY - ph * 0.55;   // the sails never touch the top edge
    const sail = (a) => `<g transform="rotate(${a})"><path d="M-2.5 -5 V-56 H12 V-14 Z" fill="#fffaf3" ${S(2.4 / T)}/><path d="M-2.5 -21 H12 M-2.5 -38 H12" stroke="#e8d6bd" stroke-width="${2 / T}"/></g>`;
    const mill = `<g transform="translate(${mx.toFixed(1)} ${my.toFixed(1)}) scale(${T.toFixed(3)})">
<path d="M-24 0 L-16 -70 C-14 -77 14 -77 16 -70 L24 0 Z" fill="#f9e3c3" ${S(2.8 / T)}/>
<path d="M-8 0 V-15 C-8 -23 8 -23 8 -15 V0 Z" fill="#c99560" ${S(2.5 / T)}/><circle cx="0" cy="-42" r="5.5" fill="#bfe3f4" ${S(2.4 / T)}/>
<path d="M-21 -70 C-21 -91 21 -91 21 -70 Z" fill="#e8705a" ${S(2.8 / T)}/>
<g transform="translate(0 -77)"><g class="mp-sails${still ? "" : " turn"}">${sail(0)}${sail(90)}${sail(180)}${sail(270)}</g><circle r="5.2" fill="#ffd45e" ${S(2.4 / T)}/></g></g>`;
    const flower = (x, y, r, c, s) => `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="${-r * 0.62}" rx="${r * 0.5}" ry="${r * 0.64}" transform="rotate(${a})" fill="${c}" ${S(2.2 / s)}/>`).join("")}<circle r="${r * 0.38}" fill="#ffd45e" ${S(2.2 / s)}/></g>`;
    const ps = 0.95 * u, px = Math.max(30 * u, w * 0.1);
    const pot = `<g transform="translate(${px.toFixed(1)} ${(fenceY + 4 * u).toFixed(1)}) scale(${ps.toFixed(3)})">
<path d="M-6 -30 C-8 -44 -14 -52 -20 -56 M6 -30 C8 -46 14 -54 18 -60 M0 -30 V-62" fill="none" stroke="${O}" stroke-width="${5.4 / ps}" stroke-linecap="round"/>
<path d="M-6 -30 C-8 -44 -14 -52 -20 -56 M6 -30 C8 -46 14 -54 18 -60 M0 -30 V-62" fill="none" stroke="#7cc46a" stroke-width="${2.6 / ps}" stroke-linecap="round"/>
<path d="M-4 -40 C-16 -44 -20 -36 -16 -32 C-10 -32 -6 -35 -4 -40 Z M4 -45 C16 -49 20 -41 16 -37 C10 -37 6 -40 4 -45 Z" fill="#8fd06e" ${S(2.2 / ps)}/>
${flower(-20, -60, 12, "#ff8a7a", ps)}${flower(19, -64, 12, "#ffb0c0", ps)}${flower(0, -70, 13, "#ff7b6b", ps)}
<path d="M-21 -30 H21 L16 0 H-16 Z" fill="#e9875a" ${S(2.8 / ps)}/><rect x="-25" y="-35" width="50" height="10" rx="4" fill="#f4a476" ${S(2.8 / ps)}/></g>`;
    // the lawn's little things, scattered (never in rows) and kept out from under the mounds: grass tufts, clover,
    // pebbles, a few carrot tops and lettuces poking up, and a wooden sign by the path
    const free = (x, y, r) => spots.every(([hx, hy, hs]) => ((x - hx) / (64 * hs + r)) ** 2 + ((y - hy - 4 * hs) / (30 * hs + r)) ** 2 > 1);
    const pathY = fenceY, pathH = 13 * u;
    let dots = "", n = 0;
    const tuftAt = (x, y, k) => `<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${k.toFixed(2)})" d="M-8 0 C-8 -6 -10 -10 -13 -13 C-7 -11 -4 -7 -3 -2 C-2 -9 0 -14 2 -17 C3 -11 3 -6 2 -1 C4 -6 8 -9 12 -10 C9 -6 7 -3 7 0 Z" fill="#8cc873"/><path transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${k.toFixed(2)})" d="M-1 0 C-1 -5 0 -9 2 -12" fill="none" stroke="#72b25c" stroke-width="1.6" stroke-linecap="round"/>`;
    const clover = (x, y, k) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${k.toFixed(2)})"><path d="M0 0 V6" stroke="#6fae58" stroke-width="1.8" stroke-linecap="round"/>${[-90, 30, 150].map((a) => `<path transform="rotate(${a})" d="M0 0 C2 -2 7 -3 7 1 C9 3 5 7 0 0 Z" fill="#7cc46a" stroke="#5e9e4b" stroke-width="1"/>`).join("")}</g>`;
    const pebble = (x, y, k, c) => `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(5 * k).toFixed(1)}" ry="${(3.4 * k).toFixed(1)}" fill="${c}" stroke="#b9a58c" stroke-width="1.4"/><ellipse cx="${(x - 1.5 * k).toFixed(1)}" cy="${(y - 1.2 * k).toFixed(1)}" rx="${(1.8 * k).toFixed(1)}" ry="${(1 * k).toFixed(1)}" fill="#fffaf3" opacity=".7"/>`;
    const carrotTop = (x, y, k) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${k.toFixed(2)})"><path d="M0 -2 C-6 -6 -13 -13 -11 -20 C-5 -18 -2 -10 0 -2 Z M0 -2 C-3 -10 -1 -20 4 -25 C8 -18 5 -9 0 -2 Z M0 -2 C5 -8 11 -14 17 -14 C15 -7 7 -3 0 -2 Z" fill="#7cc46a" stroke="#5e9e4b" stroke-width="${1.2 / k}" stroke-linejoin="round"/><path d="M-6.5 0 C-5 -4.5 5 -4.5 6.5 0 C5 3.5 -5 3.5 -6.5 0 Z" fill="#ff9a4d" ${S(1.8 / k)}/></g>`;
    const lettuce = (x, y, k) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${k.toFixed(2)})"><path d="M-12 0 C-16 -8 -10 -16 -4 -12 C-4 -20 6 -20 6 -12 C12 -16 18 -8 13 0 Z" fill="#86c968" stroke="#5e9e4b" stroke-width="${1.4 / k}" stroke-linejoin="round"/><path d="M-6 0 C-8 -6 -4 -11 0 -9 C4 -11 8 -6 6 0 Z" fill="#b9e69a" stroke="#5e9e4b" stroke-width="${1.2 / k}" stroke-linejoin="round"/><path d="M0 -1 V-8" stroke="#6fae58" stroke-width="${1.4 / k}" stroke-linecap="round"/></g>`;
    const R = (i, a) => ((i * a) % 1);
    // soft patches of lighter and deeper grass, for depth
    let patches = "";
    for (let i = 1; i <= 9; i++) {
      const x = R(i, 0.381966) * w, y = lawn + pathH + R(i, 0.7071068) * (h - lawn - pathH), rx = (40 + R(i, 0.2360680) * 50) * u, ry = rx * 0.32;
      patches += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" fill="${i % 2 ? "#b1de97" : "#9bd17e"}"/>`;
    }
    for (let i = 1; i <= 90 && n < 34; i++) {
      const x = R(i, 0.6180339) * w, y = lawn + pathH + 14 * u + R(i, 0.4142136) * Math.max(10, h - lawn - pathH - 20 * u);
      if (!free(x, y, 8 * u)) continue;
      n++;
      const kind = i % 5;
      dots += kind === 0 ? clover(x, y, u * 0.9) : kind === 1 ? pebble(x, y, u * (0.8 + R(i, 0.31) * 0.5), i % 2 ? "#e8e0d2" : "#d9cfbf") : kind === 2 && n % 2 ? carrotTop(x, y, u * 1.05)
        : kind === 4 && n % 3 === 0 ? lettuce(x, y, u * 0.8) : tuftAt(x, y, u * (0.9 + (i % 3) * 0.15));
    }
    // the path along the fence, with a few pebbles in it
    let path = `<path d="M-6 ${pathY} H${w + 6} V${(pathY + pathH).toFixed(1)} C${(w * 0.7).toFixed(1)} ${(pathY + pathH + 3 * u).toFixed(1)} ${(w * 0.3).toFixed(1)} ${(pathY + pathH - 2 * u).toFixed(1)} -6 ${(pathY + pathH + 1 * u).toFixed(1)} Z" fill="#ecd3a6" ${S(2.5)}/>`;
    for (let i = 1; i <= 9; i++) path += `<ellipse cx="${(R(i, 0.7548777) * w).toFixed(1)}" cy="${(pathY + pathH * (0.35 + R(i, 0.5698403) * 0.4)).toFixed(1)}" rx="${(2.4 * u).toFixed(1)}" ry="${(1.5 * u).toFixed(1)}" fill="#d6b98b"/>`;
    // a little wooden sign on the path's edge
    const sx = w * 0.5, sk = u * 0.9;
    const sign = `<g transform="translate(${sx.toFixed(1)} ${(pathY + pathH * 0.8).toFixed(1)}) scale(${sk.toFixed(3)})"><rect x="-2.5" y="-24" width="5" height="26" fill="#b98455" ${S(2.2 / sk)}/>` +
      `<path d="M-26 -40 H22 L28 -32 L22 -24 H-26 Z" fill="#e2b07c" ${S(2.4 / sk)}/><path d="M-21 -35 H14 M-21 -29 H6" stroke="#c99560" stroke-width="${1.4 / sk}" stroke-linecap="round"/>` +
      `<text x="-1" y="-28.6" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="600" font-size="11" fill="#7a4e32">moles</text></g>`;
    // the brown potting shed behind the fence (never a red barn): plank walls, a shingle roof, a window box
    const shk = Math.min(1.05 * u, (lawn - 10) / 96), shx = w * 0.27;
    const shed = `<g transform="translate(${shx.toFixed(1)} ${(fenceY + 2).toFixed(1)}) scale(${shk.toFixed(3)})">
<path d="M-34 0 V-52 H34 V0 Z" fill="#b98455" ${S(2.8 / shk)}/>
<path d="M-17 -52 V0 M0 -52 V0 M17 -52 V0" stroke="#a06f45" stroke-width="${1.6 / shk}"/>
<path d="M-42 -50 L0 -84 L42 -50 Z" fill="#8f6a4e" ${S(2.8 / shk)}/><path d="M-30 -60 H30 M-18 -70 H18" stroke="#7a5a42" stroke-width="${1.6 / shk}"/>
<rect x="-24" y="-44" width="20" height="16" rx="2" fill="#bfe3f4" ${S(2.4 / shk)}/><path d="M-14 -44 V-28 M-24 -36 H-4" stroke="${O}" stroke-width="${1.6 / shk}"/>
<rect x="-27" y="-29" width="26" height="6" rx="2" fill="#a8774c" ${S(2 / shk)}/>
<circle cx="-22" cy="-31" r="3" fill="#ff8a7a" ${S(1.4 / shk)}/><circle cx="-14" cy="-32" r="3" fill="#ffd45e" ${S(1.4 / shk)}/><circle cx="-6" cy="-31" r="3" fill="#ffb0c0" ${S(1.4 / shk)}/>
<path d="M6 0 V-36 H26 V0 Z" fill="#a8774c" ${S(2.4 / shk)}/><circle cx="21" cy="-17" r="1.8" fill="#ffd45e"/></g>`;
    const hills = `<path d="M-10 ${fenceY} C${(w * 0.2).toFixed(1)} ${(fenceY - 70 * u).toFixed(1)} ${(w * 0.45).toFixed(1)} ${(fenceY - 58 * u).toFixed(1)} ${(w * 0.7).toFixed(1)} ${(fenceY - 40 * u).toFixed(1)} S${w + 10} ${(fenceY - 30 * u).toFixed(1)} ${w + 10} ${(fenceY - 30 * u).toFixed(1)} V${fenceY} Z" fill="#d5ecc2" stroke="#a9c99a" stroke-width="2"/>`;
    return `<svg class="mp-scene" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">
<rect width="${w}" height="${lawn + 4}" fill="#d6ecf7"/>
${cloud(w * 0.2, lawn * 0.36, u * 0.95)}${cloud(w * 0.52, lawn * 0.2, u * 0.7)}${cloud(w * 0.86, lawn * 0.12, u * 0.55)}
${hills}
<path d="M-10 ${fenceY} C${(w * 0.3).toFixed(1)} ${(fenceY - 44 * u).toFixed(1)} ${(w * 0.62).toFixed(1)} ${(fenceY - 34 * u).toFixed(1)} ${w + 10} ${(fenceY - 60 * u).toFixed(1)} V${fenceY} Z" fill="#c3e3a8" ${S(2.5)}/>
${mill}${shed}${fence}${rail(fenceY - ph * 0.72)}${rail(fenceY - ph * 0.34)}
<rect x="-6" y="${fenceY}" width="${w + 12}" height="${h - fenceY + 8}" fill="#a6d888" ${S(3)}/>
${patches}${path}${dots}${pot}${sign}
</svg>`;
  }

  // ---------------- How to play: three little pictures ----------------
  function howto(k) {
    const box = (inner) => `<svg viewBox="-4 -26 128 176" aria-hidden="true"><rect x="-10" y="-30" width="140" height="190" fill="#d6ecf7"/><rect x="-10" y="104" width="140" height="60" fill="#a6d888"/>${inner}</svg>`;
    const h = (crit, paws, extra = "") => `${MOUND_BACK}${PIT_SVG}${crit}${LIP}${paws}${extra}`;
    const finger = `<g class="mp-how-finger"><path d="M76 58 C76 50 87 50 87 58 V80 C93 76 101 78 101 86 V104 C101 118 92 126 81 126 C70 126 63 119 61 110 L55 94 C53 88 61 84 65 90 L76 100 Z" fill="#fffaf3" ${S(3)}/></g>`;
    if (k === 1) { const [c, p] = critter("mole", "up"); return box(h(c, p, finger)); }
    if (k === 2) {
      const [c, p] = critter("daisy", "up");
      return box(h(c, p, `<g transform="translate(16 20)"><circle r="16" fill="#fffaf3" ${S(3)}/><path d="M-8 -8 L8 8 M8 -8 L-8 8" stroke="#e8705a" stroke-width="5" stroke-linecap="round"/></g>`));
    }
    const [c, p] = critter("gold", "up");
    return box(h(c, p, `<g transform="translate(60 2)"><rect x="-27" y="-15" width="54" height="29" rx="14.5" fill="#fffaf3" ${S(2.6)}/><text x="0" y="6.5" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="600" font-size="18" fill="#d9663f">+50</text></g>`));
  }

  // the title plate's one ornament: a mole peeking over the plate's corner
  const ORN = `<svg viewBox="8 24 104 120" aria-hidden="true"><path d="${DOME}" fill="#b6a1b8" ${S(5)}/><ellipse cx="60" cy="96" rx="25" ry="18" fill="#e6dae6"/>` +
    `<g class="mp-orn-eyes">${[44, 76].map((x) => `<ellipse cx="${x}" cy="71" rx="6.4" ry="10.4" fill="${CREAM}"/><ellipse cx="${x}" cy="72" rx="4.3" ry="8.3" fill="${O}"/>`).join("")}</g>` +
    `<ellipse cx="31" cy="88" rx="7" ry="4.4" fill="${BLUSH}"/><ellipse cx="89" cy="88" rx="7" ry="4.4" fill="${BLUSH}"/><path d="${star(60, 87, 7.6, 4.1)}" fill="${NOSE}" ${S(3)}/>` +
    `<path d="M53 99 Q56.5 103 60 99 Q63.5 103 67 99" fill="none" ${S(3.4)}/><path d="M27 133 C27 124 45 124 45 133 C45 140 27 140 27 133 Z M75 133 C75 124 93 124 93 133 C93 140 75 140 75 133 Z" fill="${PAW}" ${S(4.5)}/></svg>`;

  return { hole, critter, POT_ALONE, BURST, STARS, scene, howto, ORN, star, sparkle, O };
})();
