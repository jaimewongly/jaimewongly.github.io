/* Cozy Arcade Museum: the aquarium's specimens.
 * The thirteen sea friends of Two by Two, redrawn for the museum as side-on specimens (Jaime, 2026-12-24: "beautiful
 * specimen redraws, prettier than the round game fish"). The game's own fish are untouched.
 * House style: flat fills, one warm-brown outline (#7a4e32), pink cheeks (#ffb0c0); no gradients, gloss or glow.
 * Every drawing sits in a 120 x 90 box (shown with a small margin: viewBox -4 -3 128 96), nose to the left. Ids are unique per call.
 * Exposes window.MUSEUM_FISH = { draw(id, opts), ids }. */
(function () {
  "use strict";
  const INK = "#7a4e32", CH = "#ffb0c0", CREAM = "#fffdf8";
  let uid = 0;
  const P = (d, fill, w = 2.4) => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const D = (d, fill) => `<path d="${d}" fill="${fill}"/>`;
  const Ln = (d, col = INK, w = 1.4) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const C = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
  const eye = (x, y, r = 2.7) => `${C(x, y, r, INK)}${C(x + r * .32, y - r * .36, r * .36, CREAM)}`;
  const cheek = (x, y, rx = 3.6) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${(rx * .62).toFixed(2)}" fill="${CH}"/>`;
  const smile = (x, y, w = 5) => Ln(`M${x - w / 2},${y} Q${x},${y + w * .6} ${x + w / 2},${y}`, INK, 1.8);
  const clip = (d, inner) => { const id = "mfc" + (++uid); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
  const spark = (x, y, r, fill = CREAM) => { const k = r * .28; return D(`M${x},${y - r} Q${x + k},${y - k} ${x + r},${y} Q${x + k},${y + k} ${x},${y + r} Q${x - k},${y + k} ${x - r},${y} Q${x - k},${y - k} ${x},${y - r}Z`, fill); };
  // little "u" scales in rows, inside a body
  const scales = (x0, x1, y0, y1, col, step = 8) => {
    let d = "", row = 0;
    for (let y = y0; y <= y1; y += step * .8, row++) for (let x = x0 + (row % 2 ? step / 2 : 0); x <= x1; x += step) d += `M${x - 2.6},${y.toFixed(1)} q2.6,3.2 5.2,0 `;
    return Ln(d, col, 1.3);
  };
  // a body drawn, something clipped inside it, then its outline again on top
  const body = (d, fill, inside = "") => `${P(d, fill)}${inside ? clip(d, inside) : ""}<path d="${d}" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>`;

  const ART = {
    starfish() {
      const cx = 60, cy = 47, arm = (R, r, w) => {
        let d = "";
        for (let i = 0; i < 5; i++) {
          const a = (-90 + i * 72) * Math.PI / 180, v0 = a - Math.PI / 5, v1 = a + Math.PI / 5, pt = (ang, rad) => `${(cx + Math.cos(ang) * rad).toFixed(1)},${(cy + Math.sin(ang) * rad).toFixed(1)}`;
          if (!i) d += `M${pt(v0, r)}`;
          d += ` C${pt(a - w, R)} ${pt(a + w, R)} ${pt(v1, r)}`;
        }
        return d + "Z";
      };
      let dots = "";
      for (let i = 0; i < 5; i++) {
        const a = (-90 + i * 72) * Math.PI / 180;
        [[15, 1.9], [21.5, 1.6], [27, 1.2]].forEach(([r, s]) => { dots += C((cx + Math.cos(a) * r).toFixed(1), (cy + Math.sin(a) * r).toFixed(1), s, "#fff1dc"); });
      }
      return `${P(arm(46, 18, .27), "#f39a6b")}${D(arm(32, 13, .2), "#f9b58c")}${dots}
        ${eye(54.5, 45)}${eye(65.5, 45)}${cheek(50, 50.5, 3.2)}${cheek(70, 50.5, 3.2)}${smile(60, 49.5, 5)}`;
    },

    clownfish() {
      const B = "M15,46 C17,28 40,19 64,21 C80,22 92,31 97,41 L97,51 C92,61 80,70 64,71 C40,73 17,64 15,46Z", OR = "#f58a3c", DK = "#4a342b";
      const band = (d) => `<path d="${d}" fill="${CREAM}" stroke="${DK}" stroke-width="2.2" stroke-linejoin="round"/>`;
      return `${P("M95,40 C105,29 115,33 113,46 C115,59 105,63 95,52Z", OR)}${Ln("M106,35 C111,38 111,54 106,57", DK, 2.4)}
        ${P("M38,25 C42,10 58,8 61,21 C68,10 82,13 83,28Z", OR)}${Ln("M42,17 C46,12 54,12 58,17 M66,17 C70,14 77,15 80,20", DK, 2.2)}
        ${P("M39,69 C36,80 48,83 52,71Z", OR)}${P("M62,70 C64,81 76,82 80,67Z", OR)}
        ${body(B, OR, `${band("M32,8 C40,30 40,62 32,84 L43,84 C50,62 50,30 43,8Z")}${band("M60,8 C66,30 66,62 60,84 L71,84 C76,62 76,30 71,8Z")}${band("M87,20 C90,36 90,56 87,72 L94,72 C96,56 96,36 94,20Z")}`)}
        ${P("M47,48 C56,44 62,52 57,60 C51,63 46,56 47,48Z", "#f9a55c", 2)}${Ln("M50,50 L56,56 M49,53 L54,58", DK, 1.1)}
        ${eye(25, 42)}${cheek(26, 50)}${smile(19, 50, 4.5)}`;
    },

    goldfish() {
      const B = "M16,47 C17,30 36,20 58,22 C74,23 86,34 90,42 L90,52 C86,60 74,70 58,72 C36,74 17,64 16,47Z", G = "#f8a23c", F = "#fbc36a", RAY = "#e08a2a";
      return `${P("M88,42 C96,30 106,18 116,14 C114,28 110,38 104,46 C110,52 116,64 118,78 C106,74 96,64 88,52Z", F)}
        ${Ln("M92,44 C100,36 108,26 113,19 M93,47 C101,46 104,46 104,46 M92,50 C100,58 108,68 114,74 M96,41 C102,34 106,28 109,24 M96,53 C102,60 107,66 110,70", RAY, 1.3)}
        ${P("M36,26 C40,8 62,4 78,18 C74,20 70,26 70,30Z", F)}${Ln("M44,24 C46,16 52,11 58,10 M52,24 C55,17 61,13 67,13 M61,25 C64,20 68,17 72,17", RAY, 1.3)}
        ${P("M44,70 C40,84 54,86 58,74Z", F)}${P("M64,71 C66,84 80,82 80,66Z", F)}
        ${body(B, G, `${D("M10,56 C30,70 60,72 92,56 L92,80 L10,80Z", "#ffd591")}${scales(40, 84, 34, 54, RAY)}`)}
        ${P("M46,50 C56,46 62,54 56,62 C50,64 45,58 46,50Z", F, 2)}${Ln("M49,52 L55,58 M48,55 L53,60", RAY, 1.1)}
        ${Ln("M34,30 C38,40 38,54 33,64", RAY, 1.5)}
        ${eye(26, 43)}${cheek(27, 51)}${smile(20, 51, 4.5)}`;
    },

    pufferfish() {
      const B = "M22,48 C22,28 40,16 60,16 C80,16 96,30 96,48 C96,66 80,78 60,78 C40,78 22,68 22,48Z", Y = "#f1cf78";
      let spikes = "";
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2 + .2; if (Math.cos(a) < -.86) continue;   // none on the face
        const rx = 37, ry = 31, x = 59 + Math.cos(a) * rx, y = 47 + Math.sin(a) * ry, x2 = 59 + Math.cos(a) * (rx + 7), y2 = 47 + Math.sin(a) * (ry + 7), px = -Math.sin(a) * 3.2, py = Math.cos(a) * 3.2;
        spikes += P(`M${(x + px).toFixed(1)},${(y + py).toFixed(1)} L${x2.toFixed(1)},${y2.toFixed(1)} L${(x - px).toFixed(1)},${(y - py).toFixed(1)}Z`, CREAM, 1.8);
      }
      return `${P("M94,42 C102,36 110,36 112,40 C108,44 108,52 112,56 C110,60 102,60 94,54Z", "#f6dc9a")}${Ln("M100,44 L108,42 M100,48 L108,48 M100,52 L108,54", "#d9ac4e", 1.2)}
        ${spikes}
        ${body(B, Y, `${D("M10,54 C30,60 80,62 104,52 L104,90 L10,90Z", "#fff6df")}
          ${C(52, 26, 3.4, "#d9a94e")}${C(66, 24, 2.8, "#d9a94e")}${C(78, 30, 3.2, "#d9a94e")}${C(60, 35, 2.4, "#d9a94e")}${C(86, 41, 2.6, "#d9a94e")}${C(72, 39, 2.2, "#d9a94e")}${C(44, 34, 2.2, "#d9a94e")}`)}
        ${P("M60,50 C70,46 76,54 70,61 C64,63 59,58 60,50Z", "#f6dc9a", 2)}
        ${eye(36, 42, 3)}${cheek(38, 51, 4)}
        <ellipse cx="25.5" cy="50" rx="3.4" ry="2.6" fill="#f39a8b" stroke="${INK}" stroke-width="1.8"/>`;
    },

    betta() {
      const B = "M18,44 C20,34 34,28 48,29 C60,30 68,36 72,42 L72,50 C68,55 60,60 48,61 C34,62 20,56 18,44Z", BL = "#4f86c6", R1 = "#e8604e", R2 = "#f28a76", RAY = "#c4483c";
      return `${P("M70,41 C80,22 98,12 112,16 C108,26 114,34 116,44 C116,56 108,64 112,76 C96,80 80,68 70,51Z", R1)}
        ${D("M72,43 C82,30 94,22 104,22 C102,30 106,38 107,45 C107,54 102,60 104,68 C92,68 80,60 72,49Z", R2)}
        ${Ln("M74,44 C84,34 96,24 106,20 M75,46 C88,42 100,38 112,36 M75,48 C88,50 100,52 114,52 M74,50 C84,58 94,66 106,72", RAY, 1.3)}
        ${P("M30,31 C30,12 48,4 66,8 C62,14 66,22 62,32Z", R1)}${Ln("M36,29 C38,20 44,13 52,10 M44,29 C46,22 52,16 58,13 M52,30 C54,24 58,20 62,18", RAY, 1.3)}
        ${P("M34,59 C28,74 34,86 48,88 C46,80 54,76 56,84 C62,78 66,68 66,56Z", R1)}${Ln("M40,60 C38,68 38,76 42,82 M48,61 C48,68 50,72 52,76 M56,60 C58,66 60,70 60,74", RAY, 1.3)}
        ${P("M26,57 C20,66 20,76 24,82 C28,74 32,66 34,60Z", R2, 2)}
        ${body(B, BL, `${D("M10,50 C30,58 60,58 76,48 L76,70 L10,70Z", "#7fb0e3")}${scales(38, 68, 36, 48, "#3a6aa6", 7)}`)}
        ${P("M40,46 C48,42 54,48 50,55 C45,57 40,52 40,46Z", R2, 2)}
        ${eye(26, 41, 2.5)}${cheek(27, 48, 3.2)}${smile(21, 47.5, 4)}`;
    },

    turtle() {
      const SH = "M34,50 C36,24 60,14 78,20 C94,25 102,38 102,52 C90,58 50,58 34,50Z", GR = "#7fc08a", SK = "#bfe3a2", SPOT = "#8fc27c";
      const flip = (d) => `${P(d, SK)}`;
      return `${flip("M96,50 C104,50 112,54 114,60 C108,62 100,60 94,56Z")}
        ${flip("M78,54 C84,62 92,70 100,72 C102,66 96,58 88,52Z")}
        ${P("M36,46 C28,38 14,36 8,44 C6,52 14,58 24,58 C30,58 36,54 38,52Z", SK)}
        ${body(SH, GR, `${Ln("M52,22 L58,34 L74,34 L82,22 M58,34 L50,48 M74,34 L84,46 M50,48 L40,44 M84,46 L100,42 M50,48 L56,58 M84,46 L80,58 M66,58 L66,48 M56,48 L78,47", "#4f9a66", 1.8)}`)}
        ${P("M32,50 C50,60 90,60 104,51 C104,56 100,60 94,61 C74,64 50,64 38,58 C34,56 32,53 32,50Z", "#fff1c9")}
        ${P("M44,56 C40,66 30,76 18,80 C14,72 22,62 34,54Z", SK)}
        ${C(26, 70, 1.6, SPOT)}${C(32, 64, 1.5, SPOT)}${C(22, 75, 1.3, SPOT)}${C(104, 56, 1.4, SPOT)}${C(92, 64, 1.5, SPOT)}${C(18, 40.5, 1.5, SPOT)}${C(25, 39.5, 1.4, SPOT)}
        ${eye(16, 46, 2.5)}${cheek(18, 53, 3.2)}${smile(11.5, 52, 4)}`;
    },

    jellyfish() {
      const BELL = "M28,40 C28,16 46,6 60,6 C74,6 92,16 92,40 C86,46 82,40 76,44 C70,48 66,40 60,44 C54,48 50,40 44,44 C38,40 34,46 28,40Z", PE = "#ffc9a3";
      const tent = (x, k, col, w) => Ln(`M${x},44 c${-5 * k},9 ${5 * k},15 0,23 c${-4 * k},7 ${4 * k},12 0,18`, col, w);
      return `${tent(36, 1, INK, 4.6)}${tent(36, 1, "#f39a8b", 2.2)}${tent(84, -1, INK, 4.6)}${tent(84, -1, "#f39a8b", 2.2)}
        ${[46, 60, 74].map((x, i) => `${Ln(`M${x},44 c${i % 2 ? 5 : -5},8 ${i % 2 ? -6 : 6},13 0,20 c${i % 2 ? 6 : -6},7 ${i % 2 ? -5 : 5},12 0,${i === 1 ? 22 : 16}`, INK, 6.4)}${Ln(`M${x},44 c${i % 2 ? 5 : -5},8 ${i % 2 ? -6 : 6},13 0,20 c${i % 2 ? 6 : -6},7 ${i % 2 ? -5 : 5},12 0,${i === 1 ? 22 : 16}`, "#fff1dc", 3.6)}`).join("")}
        ${body(BELL, PE, `${D("M24,30 C40,38 80,38 96,30 L96,52 L24,52Z", "#ffdcc0")}${C(46, 17, 3, "#fff1dc")}${C(62, 13, 2.2, "#fff1dc")}${C(76, 20, 2.6, "#fff1dc")}${C(54, 23, 1.6, "#fff1dc")}`)}
        ${eye(52, 30)}${eye(68, 30)}${cheek(47, 35.5)}${cheek(73, 35.5)}${smile(60, 34, 5)}`;
    },

    whale() {
      const B = "M10,46 C10,28 30,18 54,20 C74,22 86,34 94,42 C98,44 100,46 102,46 L100,54 C92,56 84,62 70,66 C46,72 10,68 10,46Z", BL = "#6fa3d8";
      return `${P("M98,50 C100,42 104,34 112,30 C116,34 114,40 110,44 C114,46 118,50 116,56 C108,58 102,54 98,50Z", BL)}
        ${Ln("M40,12 c-4,-6 -10,-6 -12,-1 M44,12 c4,-6 10,-6 12,-1", INK, 4.4)}${Ln("M40,12 c-4,-6 -10,-6 -12,-1 M44,12 c4,-6 10,-6 12,-1", CREAM, 2)}${Ln("M42,19 V13", INK, 2)}
        ${body(B, BL, `${D("M0,52 C20,48 50,56 78,52 C90,50 96,52 104,50 L104,80 L0,80Z", "#fff6e6")}${Ln("M14,58 C30,56 46,60 66,58 M18,63 C32,62 46,65 60,63 M26,67.5 C36,67 44,69 52,68", "#e4d3b6", 1.4)}`)}
        ${P("M52,56 C54,66 62,72 70,72 C70,64 64,58 58,54Z", "#5c8fc4", 2.2)}
        ${eye(26, 44, 2.8)}${cheek(28, 51, 4)}${Ln("M12,52 C16,55 21,55 24,53", INK, 1.8)}`;
    },

    koi() { return koi({ base: CREAM, fin: "#fff6e6", ray: "#e4cfae", patches: [["M30,12 C44,16 50,30 44,40 C36,44 26,38 24,28Z", "#ef6a3a"], ["M56,30 C66,24 78,30 78,42 C72,50 60,50 54,42Z", "#ef6a3a"], ["M82,34 C88,32 96,38 96,44 L88,50 C82,48 80,40 82,34Z", "#4a3a35"], ["M48,52 C54,50 60,56 58,64 L46,66Z", "#4a3a35"], ["M14,40 C18,34 26,36 26,42 C24,46 18,46 14,44Z", "#ef6a3a"]] }); },
    goldenkoi() { return koi({ base: "#f3c24f", fin: "#f8d98a", ray: "#d49a2c", net: "#d49a2c", belly: "#fbe3a0", long: true, sparks: true }); },

    rainbowfish() {
      const B = "M14,46 C16,26 38,16 62,18 C80,19 92,30 96,40 L96,52 C92,62 80,72 62,73 C38,75 16,66 14,46Z";
      const bands = ["#f2705c", "#f6a04a", "#f5cf5a", "#8fd08a", "#62b6e8", "#4f86c6"].map((c, i) => `<rect x="0" y="${16 + i * 9.8}" width="120" height="10.2" fill="${c}"/>`).join("");
      return `${P("M94,40 C102,30 110,24 116,24 C114,34 110,42 108,46 C110,50 114,58 116,70 C110,68 102,62 94,52Z", "#f5cf5a")}${Ln("M98,44 L112,30 M99,46 H107 M98,48 L112,64", "#e0a83a", 1.3)}
        ${P("M34,26 C40,8 66,6 82,22 C78,24 76,28 76,30Z", "#f6a04a")}${Ln("M44,24 C48,16 54,12 60,12 M54,24 C58,17 64,15 70,16 M64,25 C68,21 72,20 76,21", "#d97f2c", 1.3)}
        ${P("M42,71 C40,84 54,86 58,74Z", "#62b6e8")}${P("M66,72 C68,84 82,82 82,66Z", "#62b6e8")}
        ${body(B, "#f5cf5a", `${bands}${scales(40, 90, 30, 62, "#fffdf8", 9)}`)}
        ${P("M46,50 C56,46 62,54 56,62 C50,64 45,58 46,50Z", "#f5cf5a", 2)}
        ${spark(72, 34, 5)}${spark(84, 52, 3.4)}${spark(60, 60, 2.6)}
        ${eye(25, 42)}${cheek(26, 50)}${smile(19, 50, 4.5)}`;
    },

    whaleshark() {
      const B = "M6,46 C6,36 14,30 28,30 C52,28 78,34 100,44 L100,50 C80,58 50,64 26,62 C12,62 6,56 6,46Z", SL = "#6d90b8";
      let spots = "";
      for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) spots += C(30 + i * 8.5 + (r % 2 ? 4 : 0), 35 + r * 5.5 + i * .9, r === 1 ? 1.5 : 1.2, "#fffdf8");
      return `${P("M98,44 C102,34 106,22 114,14 C116,26 112,38 108,46 C112,52 114,62 112,72 C104,66 100,56 98,50Z", SL)}
        ${P("M52,32 C54,18 64,10 72,10 C70,18 74,28 78,36Z", SL)}${P("M84,40 C86,34 90,32 94,32 C92,36 94,40 96,43Z", SL, 2)}
        ${body(B, SL, `${D("M0,54 C20,52 60,56 104,48 L104,80 L0,80Z", "#fff6e6")}${spots}`)}
        ${P("M40,56 C42,68 52,76 62,76 C60,66 54,58 48,54Z", "#5d80a8", 2.2)}
        ${Ln("M30,40 v8 M34,40 v8 M38,41 v7", "#56789e", 1.5)}
        ${eye(19, 42, 2.6)}${cheek(21, 49, 3.6)}${Ln("M8,50 C12,54 18,54 22,52", INK, 1.8)}`;
    },

    royalfish() {
      const B = "M22,50 C24,34 38,24 54,24 C70,24 82,36 86,46 L86,56 C82,64 70,76 54,76 C38,76 24,66 22,50Z", RB = "#3f6fc9", GO = "#f2c14e", GD = "#d49a2c";
      return `${P("M84,46 C92,36 102,28 114,28 C110,38 108,46 106,51 C108,56 110,64 114,76 C102,74 92,66 84,56Z", GO)}${Ln("M88,48 L108,33 M89,51 H104 M88,54 L108,70", GD, 1.3)}
        ${P("M38,30 C40,14 54,8 70,14 C80,18 88,18 96,14 C94,26 84,34 72,34Z", GO)}${Ln("M46,28 C48,20 54,15 62,14 M56,28 C60,22 66,19 74,19 M66,30 C72,26 80,24 88,22", GD, 1.3)}
        ${P("M40,72 C40,84 52,90 66,86 C76,84 84,86 92,90 C90,78 82,70 70,68Z", GO)}${Ln("M48,74 C50,80 56,84 62,85 M58,74 C62,79 68,82 76,83 M68,72 C74,76 80,80 86,84", GD, 1.3)}
        ${body(B, RB, `${D("M40,10 C48,30 48,60 40,90 L47,90 C55,60 55,30 47,10Z", GO)}${D("M62,10 C68,30 68,60 62,90 L68,90 C74,60 74,30 68,10Z", GO)}${D("M10,58 C30,70 60,72 92,58 L92,90 L10,90Z", "#6f97e0")}${scales(50, 80, 38, 60, "#2f57a6", 8)}`)}
        ${P("M50,54 C60,50 66,58 60,66 C54,68 49,62 50,54Z", GO, 2)}
        ${P("M22,26 L20,12 L28,18 L33,8 L38,18 L46,12 L44,26Z", GO, 2.2)}${C(33, 20.5, 2, "#e8604e")}${C(26, 21.5, 1.3, CREAM)}${C(40, 21.5, 1.3, CREAM)}
        ${spark(76, 44, 3.4)}${spark(58, 66, 2.4)}
        ${eye(32, 45)}${cheek(33, 53)}${smile(26.5, 53.5, 4.5)}`;
    },
  };

  // the two koi share a body: a long, graceful fish seen side-on, with whiskers and fan fins
  function koi(o) {
    const B = "M10,46 C12,32 30,24 54,25 C74,26 90,34 98,42 L98,50 C90,58 74,66 54,67 C30,68 12,60 10,46Z";
    const tail = o.long
      ? "M96,42 C102,30 108,16 118,8 C118,24 114,36 108,46 C114,54 118,68 116,84 C106,76 100,62 96,50Z"
      : "M96,42 C104,32 110,24 116,20 C116,32 112,40 108,46 C112,52 116,60 116,72 C110,68 104,60 96,50Z";
    const dorsal = o.long ? "M38,28 C40,10 60,4 80,14 C76,20 76,28 74,32Z" : "M40,28 C44,14 60,10 76,20 C74,24 74,28 72,31Z";
    const inside = `${o.belly ? D("M0,54 C30,64 70,64 104,50 L104,80 L0,80Z", o.belly) : ""}${(o.patches || []).map(([d, c]) => D(d, c)).join("")}${o.net ? scales(34, 92, 32, 58, o.net, 8) : scales(34, 92, 34, 56, "#eadcc4", 9)}`;
    return `${P(tail, o.fin)}${Ln(o.long ? "M100,44 C106,34 112,22 116,14 M101,46 H108 M100,48 C106,58 112,70 115,78" : "M100,44 L113,27 M101,46 H108 M100,48 L113,66", o.ray, 1.3)}
      ${P(dorsal, o.fin)}${Ln("M46,26 C48,19 54,14 60,13 M56,27 C58,21 64,17 70,17", o.ray, 1.3)}
      ${P(o.long ? "M40,65 C34,78 40,88 52,86 C54,78 54,72 54,66Z" : "M42,65 C38,76 48,80 54,68Z", o.fin)}${P(o.long ? "M68,64 C68,76 78,84 88,80 C86,72 84,64 82,58Z" : "M68,64 C70,74 80,74 82,60Z", o.fin)}
      ${body(B, o.base, inside)}
      ${P("M44,48 C56,44 62,52 56,60 C50,63 43,56 44,48Z", o.fin, 2)}${Ln("M48,50 L55,56 M47,53 L52,58", o.ray, 1.1)}
      ${Ln("M12,50 c-4,2 -6,6 -5,9 M15,52 c-2,3 -2,7 0,9", INK, 1.6)}
      ${o.sparks ? spark(70, 38, 4.4) + spark(86, 50, 2.8) + spark(40, 58, 2.4) : ""}
      ${eye(22, 42)}${cheek(24, 49.5)}${smile(16.5, 48.5, 4.5)}`;
  }

  const ids = Object.keys(ART);
  // draw(id, { cls, flip, title }): one <svg> of the specimen. flip turns it to face right.
  function draw(id, o = {}) {
    const f = ART[id]; if (!f) return "";
    const inner = f();
    return `<svg viewBox="-4 -3 128 96"${o.cls ? ` class="${o.cls}"` : ""}${o.attrs ? " " + o.attrs : ""} aria-hidden="true">${o.flip ? `<g transform="translate(120 0) scale(-1 1)">${inner}</g>` : inner}</svg>`;
  }
  // the bare drawing, for placing inside another svg
  const inner = (id) => (ART[id] ? ART[id]() : "");
  window.MUSEUM_FISH = { draw, inner, ids };
})();
