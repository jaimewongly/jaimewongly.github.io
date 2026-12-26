/* Two by Two rework (mock, Mr. Picky 2026-12-23): new fish art, three directions.
 * Every drawing sits in a 100x100 box. One outline colour (#7a4e32), 2.6 units wide, which is 2px on a phone tile.
 * Flat fills only. Clip ids are numbered (tbt-c1, tbt-c2 ...), never typed by hand.
 *   TBT_ART.A[i](), TBT_ART.B[i](), TBT_ART.C[i]()  ->  svg markup (string)
 *   TBT_ART.url(svg)  ->  image URL      TBT_ART.thin(svg, k)  ->  the same drawing with a lighter outline
 */
(function () {
  "use strict";
  const O = "#7a4e32", CH = "#ffb0c0", W = 2.6;
  let n = 0;
  const P = (d, fill, w = W) => `<path d="${d}" fill="${fill}" stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const D = (d, fill) => `<path d="${d}" fill="${fill}"/>`;
  const Ln = (d, w = 2, col = O) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const C = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
  const CO = (x, y, r, fill, w = W) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${O}" stroke-width="${w}"/>`;
  const E = (x, y, rx, ry, fill, rot = 0) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}"${rot ? ` transform="rotate(${rot} ${x} ${y})"` : ""}/>`;
  // details clipped inside a body, with the body's outline drawn again on top
  function inside(d, fill, content) {
    const id = "tbt-c" + (++n);
    return `<clipPath id="${id}"><path d="${d}"/></clipPath>${D(d, fill)}<g clip-path="url(#${id})">${content}</g>${P(d, "none")}`;
  }
  // an outlined tube along a path (seahorse body, tails)
  const tube = (d, w, fill) => Ln(d, w + 2 * W, O) + Ln(d, w, fill);
  // the house face: two dot eyes, pink cheeks, a small smile. cx is the middle of the face.
  function face(cx, y, o = {}) {
    const g = o.gap || 8, s = o.s || 1, r = 3.6 * s;
    const mouth = o.mouth === "o" ? `<ellipse cx="${cx}" cy="${y + 5.5 * s}" rx="${2.2 * s}" ry="${2.6 * s}" fill="#c9675f" stroke="${O}" stroke-width="1.8"/>`
      : o.mouth === "wide" ? Ln(`M${cx - 6 * s} ${y + 3.5 * s} Q${cx} ${y + 9 * s} ${cx + 6 * s} ${y + 3.5 * s}`)
      : o.mouth === "none" ? ""
      : Ln(`M${cx - 2.8 * s} ${y + 3.2 * s} Q${cx} ${y + 6.2 * s} ${cx + 2.8 * s} ${y + 3.2 * s}`);
    return C(cx - g, y, r, O) + C(cx + g, y, r, O) + C(cx - g + r * 0.32, y - r * 0.38, r * 0.3, "#fff") + C(cx + g + r * 0.32, y - r * 0.38, r * 0.3, "#fff") + E(cx - g - 4.5 * s, y + 5.5 * s, 4 * s, 2.6 * s, CH) + E(cx + g + 4.5 * s, y + 5.5 * s, 4 * s, 2.6 * s, CH) + mouth;
  }
  const wrap = (inner, k = 1, dy = 0) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><g transform="translate(50 ${50 + dy}) scale(${k}) translate(-50 -50)">${inner}</g></svg>`;
  const url = (svg) => "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  const thin = (svg, k) => svg.replace(/stroke-width="([\d.]+)"/g, (_, w) => `stroke-width="${(w * k).toFixed(2)}"`);


  // the Little Lagoons creatures (animals/proposed.js), reused line for line at 2.5x so the two games share one starfish and one turtle
  const LL = (inner) => `<g transform="scale(2.5)">${inner}</g>`;
  const lst = (w) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const STAR_D = "M17.9 3.3 Q22.2 2.7 22.7 8.8 Q23.2 14.8 28.6 12.0 Q34.0 9.3 35.8 13.2 Q37.7 17.2 32.1 19.5 Q26.5 21.9 30.8 26.1 Q35.1 30.4 31.9 33.4 Q28.7 36.3 24.8 31.7 Q20.8 27.2 18.1 32.6 Q15.3 38.0 11.5 35.9 Q7.7 33.8 10.9 28.6 Q14.0 23.4 8.0 22.5 Q2.0 21.5 2.9 17.3 Q3.7 13.0 9.6 14.4 Q15.5 15.8 14.5 9.8 Q13.5 3.8 17.9 3.3 Z";
  const starfish = () => LL(`<path d="${STAR_D}" fill="#ff9f8a" ${lst(1.04)}/>` +
    [[18.5, 8.1, 1.25], [18.9, 11.8, 1.0], [31.4, 15.3, 1.25], [28.1, 16.8, 1.0], [28.6, 29.8, 1.25], [26.1, 27.1, 1.0], [13.9, 31.6, 1.25], [15.7, 28.4, 1.0], [7.6, 18.2, 1.25], [11.3, 18.9, 1.0]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffd6c8"/>`).join("")) +
    face(50, 49.5, { gap: 7.5 });
  const turtle = () => { const U = (parts, fill) => `<g stroke="${O}" stroke-width="2.08" stroke-linejoin="round" fill="${O}">${parts.join("")}</g><g fill="${fill}">${parts.join("")}</g>`;
    return LL(U([`<ellipse cx="9.4" cy="15" rx="5.4" ry="3.1" transform="rotate(-38 9.4 15)"/>`, `<ellipse cx="30.6" cy="15" rx="5.4" ry="3.1" transform="rotate(38 30.6 15)"/>`,
      `<ellipse cx="11" cy="30" rx="4.2" ry="2.8" transform="rotate(38 11 30)"/>`, `<ellipse cx="29" cy="30" rx="4.2" ry="2.8" transform="rotate(-38 29 30)"/>`, `<path d="M18.4,32 L20,37 L21.6,32 Z"/>`, `<circle cx="20" cy="8.6" r="6.4"/>`], "#a5e0a0") +
      `<ellipse cx="20" cy="23" rx="10.6" ry="10.8" fill="#4fae7c" ${lst(1.04)}/><path d="M20,16.6 L24.8,19.6 L24.8,26.2 L20,29.2 L15.2,26.2 L15.2,19.6 Z" fill="#7fd09c" ${lst(0.8)}/>` +
      `<path d="M20,16.6 V12.6 M24.8,19.6 L29,17 M24.8,26.2 L29,29 M20,29.2 V33.6 M15.2,26.2 L11,29 M15.2,19.6 L11,17" fill="none" ${lst(0.8)}/>`) + face(50, 19.5, { gap: 6.5, s: 0.9 }); };

  // ================= A: "looking at you". Bodies you can name at a glance, with the cupcakes' two-eyed face =================
  const A = [
    // 1 Tiny Fry
    () => wrap(P(`M32 53 C24 44 17 41 11 43 C14 48 14 58 11 63 C17 65 24 62 32 53 Z`, "#ff9e6e") + P(`M50 32 C50 24 59 21 66 26 C63 29 62 31 62 33 Z`, "#ff9e6e") +
      inside(`M29 53 C29 39 43 30 58 30 C74 30 85 40 85 53 C85 66 74 75 58 75 C43 75 29 67 29 53 Z`, "#ffc49a", D(`M20 64 Q58 76 92 62 L92 90 L20 90 Z`, "#ffe6cf")) +
      face(62, 51) + CO(22, 24, 5, "#fffaf3", 2) + CO(31, 14, 3, "#fffaf3", 2), 0.76),
    // 2 Guppy: small green body, a big coral fan tail with cream spots
    () => wrap(inside(`M46 54 C36 40 24 27 11 27 C5 36 5 46 9 54 C5 62 5 72 11 81 C24 81 36 68 46 54 Z`, "#ff8a6b",
        D(`M0 20 L10 20 Q5 54 10 90 L0 90 Z`, "#ffd9a8") + C(22, 42, 3.2, "#fff3d6") + C(18, 58, 3.4, "#fff3d6") + C(30, 52, 2.8, "#fff3d6") + C(26, 68, 2.6, "#fff3d6") + C(15, 36, 2.2, "#fff3d6")) +
      P(`M58 39 C56 30 49 26 42 27 C45 31 45 37 44 43 Z`, "#ff8a6b") +
      inside(`M40 54 C40 43 52 36 65 36 C80 36 90 44 90 54 C90 64 80 72 65 72 C52 72 40 65 40 54 Z`, "#9bd583", D(`M30 63 Q64 75 96 61 L96 90 L30 90 Z`, "#d8f0c4")) +
      face(69, 52, { gap: 7.5 }), 0.84),
    // 3 Clownfish
    () => wrap(inside(`M27 52 C20 42 14 38 9 39 C7 47 7 57 9 65 C14 66 20 62 27 52 Z`, "#ff8a3d", D(`M0 30 L13 30 L13 75 L0 75 Z`, "#7a4e32")) +
      inside(`M66 30 C62 19 50 15 40 19 C44 23 44 29 42 35 Z`, "#ff8a3d", D(`M36 12 L70 12 L64 22 L42 22 Z`, "#7a4e32")) +
      P(`M54 76 C52 84 46 88 39 87 C42 83 42 79 42 74 Z`, "#ff8a3d") +
      inside(`M22 52 C22 36 38 26 56 26 C74 26 89 38 89 52 C89 66 74 78 56 78 C38 78 22 68 22 52 Z`, "#ff8a3d",
        P(`M44 20 Q51 52 44 84 L53 84 Q60 52 53 20 Z`, "#fffaf3", 2) + P(`M25 20 Q30 52 25 84 L32 84 Q37 52 32 20 Z`, "#fffaf3", 2)) +
      face(71, 50), 0.86),
    // 4 Starfish (the Little Lagoons one)
    () => wrap(starfish(), 0.88),
    // 5 Goldfish: a round gold egg with a tall back fin and a long double veil tail
    () => wrap(inside(`M36 53 C28 39 17 30 5 30 C7 38 10 44 16 49 C10 51 7 56 8 62 C12 60 16 60 20 62 C13 68 9 75 7 83 C19 83 30 73 36 60 Z`, "#ffd27a", Ln(`M34 54 L10 36 M33 56 L12 56 M34 58 L11 78`, 1.6, "#ffb347")) +
      inside(`M64 30 C62 18 52 11 39 11 C42 18 41 26 38 35 Z`, "#ffd27a", Ln(`M60 30 L50 15 M52 31 L44 15`, 1.6, "#ffb347")) +
      P(`M54 77 C52 86 45 90 37 89 C40 85 41 81 42 76 Z`, "#ffd27a") +
      inside(`M28 54 C28 38 42 28 58 28 C76 28 90 40 90 54 C90 68 76 80 58 80 C42 80 28 70 28 54 Z`, "#ffa02e", D(`M18 66 Q58 82 96 62 L96 95 L18 95 Z`, "#ffd08a")) +
      face(72, 52, { gap: 8 }), 0.9),
    // 6 Pufferfish
    () => { let sp = ""; for (let i = 0; i < 12; i++) { if (i === 5) continue; const a = (i / 12) * Math.PI * 2 + 0.26, c = Math.cos(a), s = Math.sin(a), x = 54 + c * 27, y = 52 + s * 27;
        sp += P(`M${(x - s * 4.5).toFixed(1)} ${(y + c * 4.5).toFixed(1)} L${(54 + c * 38).toFixed(1)} ${(52 + s * 38).toFixed(1)} L${(x + s * 4.5).toFixed(1)} ${(y - c * 4.5).toFixed(1)} Z`, "#fff6d6", 2.2); }
      return wrap(P(`M30 52 C22 44 15 42 9 44 C12 49 12 55 9 60 C15 62 22 60 30 52 Z`, "#ffb347") + sp +
        inside(`M26 52 C26 34 40 24 54 24 C70 24 82 36 82 52 C82 68 70 80 54 80 C40 80 26 70 26 52 Z`, "#ffd75e", D(`M10 64 Q54 80 96 62 L96 95 L10 95 Z`, "#fff6d6") + C(38, 36, 3, "#f2b23c") + C(48, 30, 2.4, "#f2b23c") + C(32, 46, 2.2, "#f2b23c")) +
        face(58, 49, { gap: 10, mouth: "o", s: 1.05 }), 0.92); },
    // 7 Betta: a little berry fish in a huge frilly gown
    () => { const T = `M52 50 C44 30 30 14 12 10 C16 20 10 26 4 30 C10 36 6 44 2 50 C6 56 10 64 4 70 C10 74 16 80 12 90 C30 86 44 70 52 50 Z`;
      return wrap(inside(T, "#f285b0", Ln(`M50 50 L14 16 M50 50 L8 36 M50 50 L6 50 M50 50 L8 66 M50 50 L14 84`, 1.6, "#d9588f") + `<path d="${T}" fill="none" stroke="#ffe0ea" stroke-width="9"/>`) +
        P(`M72 36 C68 22 56 12 40 10 C46 18 48 28 50 40 Z`, "#f285b0") + P(`M70 66 C66 80 54 90 38 93 C44 84 47 74 50 62 Z`, "#f285b0") +
        inside(`M44 51 C44 40 56 33 68 33 C82 33 92 41 92 51 C92 61 82 69 68 69 C56 69 44 62 44 51 Z`, "#c2457f", D(`M36 60 Q68 72 98 58 L98 90 L36 90 Z`, "#dd6f9c")) +
        face(72, 49, { gap: 7.5 }), 0.98); },
    // 8 Jellyfish
    () => wrap(tube(`M34 56 C30 66 38 74 34 88`, 4, "#ffc9a0") + tube(`M50 58 C46 70 54 80 50 94`, 4, "#ffc9a0") + tube(`M66 56 C70 66 62 74 66 88`, 4, "#ffc9a0") +
      inside(`M18 52 C18 28 33 14 50 14 C67 14 82 28 82 52 C82 58 76 60 71 56 C67 61 59 61 55 56 C52 60 48 60 45 56 C41 61 33 61 29 56 C24 60 18 58 18 52 Z`, "#fff0b0", C(33, 32, 2.6, "#ffd97a") + C(42, 23, 2, "#ffd97a") + C(65, 28, 2.4, "#ffd97a")) +
      face(50, 40, { gap: 9 }), 0.94),
    // 9 Sea Turtle (the Little Lagoons one, with a bigger head for its face)
    () => wrap(turtle(), 0.98),
    // 10 Whale: navy, with a pale grooved tummy and a spout
    () => wrap(tube(`M46 22 C46 13 40 9 33 11`, 3.2, "#fffaf3") + tube(`M51 22 C51 13 57 9 64 11`, 3.2, "#fffaf3") +
      P(`M22 50 C12 44 6 34 8 24 C14 28 18 28 22 26 C22 32 26 40 30 46 Z`, "#4f68c4") +
      inside(`M14 56 C14 36 32 24 54 24 C78 24 94 38 94 56 C94 72 78 82 54 82 C32 82 14 74 14 56 Z`, "#4f68c4", D(`M0 64 Q54 82 100 60 L100 95 L0 95 Z`, "#fff6e6") + Ln(`M38 72 L38 84 M48 74 L48 84 M58 73 L58 84`, 1.6, "#e8d4b4")) +
      P(`M44 70 C40 78 34 82 27 81 C30 77 31 73 33 68 Z`, "#4f68c4", 2.2) +
      face(68, 52, { gap: 10, mouth: "wide" }), 1.0),
    // 11 Rainbowfish: a real rainbowfish shape (deep body, two back fins) in soft lengthwise bands. No shiny scales.
    () => wrap(inside(`M27 53 L7 35 C11 46 11 60 7 71 Z`, "#ffc27a", `<path d="M27 53 L7 35 C11 46 11 60 7 71 Z" fill="none" stroke="#ff8f7d" stroke-width="7"/>`) +
      P(`M50 31 C48 22 42 18 35 19 C38 24 38 29 36 35 Z`, "#ff9f8f") + P(`M70 32 C68 22 61 17 53 18 C56 23 56 28 55 31 Z`, "#ffc27a") +
      P(`M64 76 C60 87 47 90 35 85 C40 82 42 78 43 74 Z`, "#8fd0ff") +
      inside(`M21 53 C23 38 40 28 58 28 C77 28 91 40 92 53 C91 66 77 79 58 79 C40 79 23 68 21 53 Z`, "#ffe48a",
        D(`M10 20 L100 20 L100 38 Q58 34 10 40 Z`, "#ff9f8f") + D(`M10 40 Q58 34 100 38 L100 47 Q58 44 10 49 Z`, "#ffc27a") + D(`M10 58 Q58 55 100 57 L100 67 Q58 67 10 67 Z`, "#a8e6a0") + D(`M10 67 Q58 67 100 67 L100 90 L10 90 Z`, "#8fd0ff")) +
      face(74, 51, { gap: 8 }), 1.0),
    // 12 Koi
    () => wrap(P(`M22 52 C14 40 8 34 3 34 C6 42 7 47 10 52 C7 57 6 62 3 70 C8 70 14 64 22 52 Z`, "#fff3e6") +
      P(`M54 34 C50 25 42 22 32 23 C35 28 35 33 33 38 Z`, "#fff3e6") + P(`M48 70 C46 78 40 82 34 81 C37 77 37 73 37 69 Z`, "#fff3e6", 2.2) +
      inside(`M16 53 C20 40 38 32 58 32 C78 32 92 42 92 53 C92 64 78 74 58 74 C38 74 20 66 16 53 Z`, "#fffaf3",
        D(`M58 26 L96 26 L96 44 C90 40 84 42 78 41 C70 40 64 44 60 38 Z`, "#f2604a") + D(`M26 28 L50 28 C54 36 50 44 46 50 C42 56 36 58 32 54 C28 50 30 44 28 40 Z`, "#f2604a") + D(`M14 50 C18 46 24 48 24 53 C24 58 18 60 14 58 Z`, "#f2604a") + C(48, 66, 4, "#f2604a")) +
      Ln(`M88 58 Q93 62 92 67 M84 62 Q87 67 85 71`, 1.8) + face(74, 51, { gap: 7.5 }), 1.0),
    // 13 Manta Ray: charcoal on top, so it never sits blue on blue
    () => wrap(tube(`M50 74 C50 84 54 90 60 95`, 3.4, "#5a6384") +
      P(`M38 30 C34 22 34 14 40 10 C44 14 46 22 46 30 Z`, "#5a6384") + P(`M62 30 C66 22 66 14 60 10 C56 14 54 22 54 30 Z`, "#5a6384") +
      inside(`M50 26 C62 26 70 31 76 39 C85 40 93 46 97 58 C87 55 78 57 70 63 C64 71 58 76 50 77 C42 76 36 71 30 63 C22 57 13 55 3 58 C7 46 15 40 24 39 C30 31 38 26 50 26 Z`, "#5a6384",
        E(50, 68, 17, 10, "#fff6e6") + C(24, 47, 2.6, "#fff6e6") + C(31, 53, 2, "#fff6e6") + C(76, 47, 2.6, "#fff6e6") + C(69, 53, 2, "#fff6e6")) +
      face(50, 45, { gap: 10, mouth: "wide" }), 1.0),
    // 14 Whale Shark: the biggest fish in the sea
    () => wrap(P(`M24 53 C17 44 11 32 5 22 C2 36 4 46 9 53 C4 60 2 70 5 86 C11 76 17 62 24 53 Z`, "#40588f") +
      P(`M50 30 C48 17 42 9 33 6 C36 15 34 24 32 34 Z`, "#40588f") + P(`M58 72 C55 84 48 91 38 93 C41 86 41 79 42 70 Z`, "#40588f") +
      inside(`M20 53 C20 37 37 27 58 27 C80 27 96 38 96 52 C96 67 80 77 58 77 C38 77 20 70 20 53 Z`, "#4f6aa8",
        D(`M10 60 Q58 76 100 58 L100 95 L10 95 Z`, "#fff6e6") + [[30, 40, 2.6], [38, 34, 2.2], [46, 41, 2.6], [54, 33, 2.2], [62, 39, 2.4], [70, 32, 2], [36, 48, 2], [80, 36, 2.2], [88, 43, 1.8], [26, 50, 1.8]].map(([x, y, r]) => C(x, y, r, "#fff6e6")).join("")) +
      face(76, 50, { gap: 9.5, mouth: "wide" }), 1.0),
  ];
  const A_NAMES = ["Tiny Fry", "Guppy", "Clownfish", "Starfish", "Goldfish", "Pufferfish", "Betta", "Jellyfish", "Sea Turtle", "Whale", "Rainbowfish", "Koi", "Manta Ray", "Whale Shark"];

  // ================= B: plush, from the front (Jaime's pick, round 3). Every friend is the same ball; fins, tails and colours tell them apart =================
  const BALL = `M20 54 C20 36 34 24 50 24 C66 24 80 36 80 54 C80 72 66 84 50 84 C34 84 20 72 20 54 Z`;
  const mirror = (svg) => svg + `<g transform="translate(100 0) scale(-1 1)">${svg}</g>`;
  // several shapes sharing ONE outline (no line where they join): drawn fat in brown, then again in the fill colour
  const union = (shapes, fill) => `<g stroke="${O}" stroke-width="${W * 2}" stroke-linejoin="round" fill="${O}">${shapes}</g><g fill="${fill}">${shapes}</g>`;
  function plush(o) {
    const fin = o.fin, ball = o.ball || BALL;
    return wrap((o.back || "") +
      (o.sides === false ? "" : mirror(P(o.sideD || `M24 54 C12 48 6 58 9 69 C16 70 22 66 27 62 Z`, fin))) +
      (o.top === false ? "" : P(o.topD || `M41 28 C38 14 50 7 59 12 C59 18 59 23 59 28 Z`, o.topFill || fin)) +
      (o.arms ? union(o.arms + `<path d="${ball}"/>`, o.body) : "") +
      inside(ball, o.body, (o.belly ? E(50, 78, 21, 13, o.belly) : "") + (o.mark || "")).replace(o.arms ? /<path d="[^"]+" fill="none" stroke="#7a4e32"[^>]*\/>$/ : /$^/, "") +
      (o.front || "") + face(50, o.fy || 50, { gap: 11, s: 1.05, mouth: o.mouth }), o.k || 0.94);
  }
  const TAILB = (fill, extra = "") => P(`M64 76 C76 74 90 80 95 93 C84 98 72 95 62 86 Z`, fill) + extra;
  const sparkle4 = (x, y, r, fill = "#fff3b8") => { const k = r * 0.24; return P(`M${x} ${y - r} Q${x + k} ${y - k} ${x + r} ${y} Q${x + k} ${y + k} ${x} ${y + r} Q${x - k} ${y + k} ${x - r} ${y} Q${x - k} ${y - k} ${x} ${y - r} Z`, fill, 1.8); };
  const drop = (x, y, s, rot) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${P(`M0 -8 C4 -3 6 1 6 4 C6 8 3 10 0 10 C-3 10 -6 8 -6 4 C-6 1 -4 -3 0 -8 Z`, "#fffaf3", 2.2 / s)}</g>`;
  const CROWNB = P(`M34 26 L31 6 L42 15 L50 1 L58 15 L69 6 L66 26 Z`, "#ffd45e") + P(`M33 22 L67 22 L66 29 L34 29 Z`, "#ffb347", 2.2) + CO(50, 15, 2.8, "#ef5a5a", 1.8);
  const B = [
    // 1 Tiny Fry
    () => plush({ body: "#ffc49a", belly: "#ffe6cf", fin: "#ff9e6e", k: 0.8, back: TAILB("#ff9e6e") + CO(16, 20, 5, "#fffaf3", 2) + CO(25, 10, 3, "#fffaf3", 2) }),
    // 2 Guppy
    () => plush({ body: "#9bd583", belly: "#d8f0c4", fin: "#ff8a6b", k: 0.84,
      back: inside(`M60 72 C76 62 96 70 99 92 C88 102 68 98 58 86 Z`, "#ff8a6b", C(80, 80, 3, "#fff3d6") + C(88, 88, 2.6, "#fff3d6") + C(74, 90, 2.4, "#fff3d6") + C(90, 76, 2, "#fff3d6")) }),
    // 3 Clownfish
    () => plush({ body: "#ff8a3d", belly: "#ffb877", fin: "#ff8a3d", k: 0.88,
      mark: P(`M10 18 Q25 30 27 54 Q25 78 10 92 L19 94 Q35 78 36 54 Q35 30 21 16 Z`, "#fffaf3", 2) + P(`M90 18 Q75 30 73 54 Q75 78 90 92 L81 94 Q65 78 64 54 Q65 30 79 16 Z`, "#fffaf3", 2) }),
    // 4 Starfish: the ball and its five stubby arms are one shape, with no line between them
    () => plush({ body: "#ff9f8a", fin: "#ff9f8a", k: 0.9, sides: false, top: false, fy: 52,
      arms: [0, 72, 144, 216, 288].map((a) => `<path d="M37 36 C37 6 63 6 63 36 Z" transform="rotate(${a} 50 54)"/>`).join(""),
      front: [0, 72, 144, 216, 288].map((a) => `<g transform="rotate(${a} 50 54)">${C(50, 17, 2.6, "#ffd6c8")}${C(50, 25, 2, "#ffd6c8")}</g>`).join("") }),
    // 5 Goldfish
    () => plush({ body: "#ffa02e", belly: "#ffd08a", fin: "#ffd27a", k: 0.92, topD: `M38 28 C32 12 44 2 56 4 C60 12 61 20 61 28 Z`,
      back: mirror(P(`M32 76 C18 76 8 86 7 98 C20 99 32 92 40 82 Z`, "#ffd27a")) }),
    // 6 Pufferfish: spikes all round, plus little side fins and a tail
    () => { let sp = ""; for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); sp += P(`M${(50 + c * 27 - s * 4.5).toFixed(1)} ${(54 + s * 27 + c * 4.5).toFixed(1)} L${(50 + c * 39).toFixed(1)} ${(54 + s * 39).toFixed(1)} L${(50 + c * 27 + s * 4.5).toFixed(1)} ${(54 + s * 27 - c * 4.5).toFixed(1)} Z`, "#fff6d6", 2.2); }
      return plush({ body: "#ffd75e", belly: "#fff6d6", fin: "#ffb347", k: 0.92, back: sp, top: false, mouth: "o",
        sideD: `M22 56 C8 50 2 60 5 72 C13 73 21 69 27 64 Z` }); },
    // 7 Betta: a flowing veil tail behind, gown fins at the sides and a crest
    () => { const G = `M28 44 C10 34 0 46 5 58 C-1 66 3 78 11 80 C14 90 28 88 32 76 Z`, T = `M56 74 C70 66 90 66 98 76 C92 80 98 88 94 94 C86 92 84 100 76 100 C66 100 58 92 54 84 Z`;
      return plush({ body: "#c2457f", belly: "#dd6f9c", fin: "#f285b0", k: 0.96, sides: false, topD: `M34 30 C28 12 42 2 50 12 C58 2 72 12 66 30 Z`,
        back: inside(T, "#f285b0", Ln(`M58 78 L92 72 M58 82 L92 86 M58 86 L78 98`, 1.6, "#d9588f") + `<path d="${T}" fill="none" stroke="#ffe0ea" stroke-width="7"/>`) +
          mirror(inside(G, "#f285b0", `<path d="M28 44 C10 34 0 46 5 58 C-1 66 3 78 11 80 C14 90 28 88 32 76" fill="none" stroke="#ffe0ea" stroke-width="8"/>`)) }); },
    // 8 Jellyfish: a spotty dome with a frilled hem, two arms waving hello and curly two-colour tentacles
    () => plush({ body: "#ffb3cf", fin: "#ffd3e2", k: 0.96, sides: false, top: false, fy: 45, mouth: "wide",
      ball: `M20 54 C20 36 34 24 50 24 C66 24 80 36 80 54 C80 62 78 66 75 68 C71 72 66 72 62.5 68 C59 72 53.5 72 50 68 C46.5 72 41 72 37.5 68 C34 72 29 72 25 68 C22 66 20 62 20 54 Z`,
      back: mirror(tube(`M24 62 C12 62 6 52 10 44 C12 40 17 41 16 45`, 4, "#ffd3e2")) +
        [[32, "#ffd3e2"], [44, "#fff3d6"], [56, "#ffd3e2"], [68, "#fff3d6"]].map(([x, c], i) => tube(`M${x} 66 C${x - 6} 74 ${x + 6} 80 ${x} 87 C${x - 5} 92 ${x + 4} 96 ${x + (i % 2 ? -3 : 3)} 100`, 4, c)).join(""),
      mark: C(33, 34, 4, "#ffd3e2") + C(50, 29, 3.2, "#ffd3e2") + C(67, 34, 4, "#ffd3e2") + C(24, 48, 2.6, "#ffd3e2") + C(76, 48, 2.6, "#ffd3e2") + `<path d="M20 61 Q50 56 80 61" fill="none" stroke="#fff3d6" stroke-width="3" stroke-linecap="round"/>` }),
    // 9 Sea Turtle
    () => plush({ body: "#a5e0a0", belly: "#d3f2cf", fin: "#a5e0a0", k: 0.98, top: false, sideD: `M22 56 C8 52 2 62 6 72 C14 72 22 68 27 64 Z`,
      back: inside(`M10 50 C10 26 28 12 50 12 C72 12 90 26 90 50 C90 62 84 72 76 78 L24 78 C16 72 10 62 10 50 Z`, "#4fae7c", Ln(`M50 12 L50 24 M22 22 L34 32 M78 22 L66 32 M10 46 L22 48 M90 46 L78 48`, 2, O)) }),
    // 10 Whale: the spout is three drops floating above, not joined to his head
    () => plush({ body: "#4f68c4", fin: "#4f68c4", k: 1.0, top: false,
      back: `<g transform="translate(0 -3.5)">${mirror(tube(`M47.5 15 C47 7 40 3 35.5 7 C32.5 10 35 14.5 38.5 12.5`, 2.6, "#fffaf3"))}</g>` + P(`M72 42 C80 32 82 24 80 16 C86 19 92 19 97 16 C97 28 90 38 78 46 Z`, "#4f68c4"),
      mark: E(50, 80, 26, 16, "#fff6e6") + Ln(`M40 70 L40 86 M50 68 L50 86 M60 70 L60 86`, 1.6, "#e8d4b4"), mouth: "wide" }),
    // 11 Rainbowfish
    () => plush({ body: "#ffe48a", fin: "#ff9f8f", k: 1.0, topFill: "#ffc27a",
      mark: D(`M10 10 L90 10 L90 36 Q50 30 10 36 Z`, "#ff9f8f") + D(`M10 36 Q50 30 90 36 L90 46 Q50 41 10 46 Z`, "#ffc27a") + D(`M10 62 Q50 60 90 62 L90 73 Q50 74 10 73 Z`, "#a8e6a0") + D(`M10 73 Q50 74 90 73 L90 95 L10 95 Z`, "#8fd0ff") }),
    // 12 Koi: white ball, red cap and patches, two whiskers
    () => plush({ body: "#fffaf3", fin: "#fff3e6", k: 1.0,
      mark: D(`M30 18 C40 30 60 30 70 18 Z`, "#f2604a") + D(`M40 20 L60 20 C64 30 58 38 50 38 C42 38 36 30 40 20 Z`, "#f2604a") + C(26, 66, 8, "#f2604a") + C(72, 74, 6, "#f2604a"),
      front: Ln(`M29.5 59 Q25 61 24.5 66.5 M70.5 59 Q75 61 75.5 66.5`, 1.9) }),
    // 13 Manta Ray: the ball with wide wings, two little horns and a thin tail
    () => plush({ body: "#5a6384", fin: "#5a6384", k: 1.0, top: false, sides: false,
      back: tube(`M52 80 C54 88 60 92 66 97`, 3.2, "#5a6384") + mirror(P(`M30 38 C16 34 4 42 1 56 C10 54 20 58 28 68 Z`, "#5a6384")) + mirror(P(`M40 28 C36 20 36 12 42 8 C46 12 48 20 48 28 Z`, "#5a6384")),
      mark: E(50, 80, 22, 14, "#fff6e6") + C(30, 40, 2.4, "#fff6e6") + C(70, 40, 2.4, "#fff6e6") + C(36, 33, 1.8, "#fff6e6") + C(64, 33, 1.8, "#fff6e6"), mouth: "wide" }),
    // 14 Whale Shark: spotted back, cream tummy, tall back fin and a shark tail
    () => plush({ body: "#4f6aa8", fin: "#40588f", k: 1.0, topD: `M40 28 C40 14 46 6 56 2 C58 12 60 20 60 28 Z`,
      mark: E(50, 80, 26, 16, "#fff6e6") + [[32, 38, 2.6], [42, 31, 2.2], [58, 31, 2.2], [68, 38, 2.6], [50, 35, 2], [26, 50, 2], [74, 50, 2]].map(([x, y, r]) => C(x, y, r, "#fff6e6")).join(""), mouth: "wide" }),
    // Golden Koi: no patches now. Clean gold, a pale star on his forehead, pale fin tips and sparkles around him
    () => plush({ body: "#ffd45e", belly: "#fff3b8", fin: "#ffb347", k: 1.0, back: sparkle4(14, 22, 7) + sparkle4(88, 34, 5) + sparkle4(20, 90, 4.5),
      mark: `<path d="M50 28 Q51.5 33 56 34.5 Q51.5 36 50 41 Q48.5 36 44 34.5 Q48.5 33 50 28 Z" fill="#fff3b8"/>`,
      front: Ln(`M29.5 59 Q25 61 24.5 66.5 M70.5 59 Q75 61 75.5 66.5`, 1.9) }),
    // Royal Fish: a wide two-lobed top fin like the Betta's, with a small crown perched in front of it
    () => plush({ body: "#ff6b6b", belly: "#ff9a8f", fin: "#ffcf4d", k: 1.0, fy: 52, topD: `M32 32 C24 12 40 0 50 11 C60 0 76 12 68 32 Z`,
      back: mirror(P(`M32 76 C18 76 8 86 7 98 C20 99 32 92 40 82 Z`, "#ffcf4d")),
      front: `<g transform="translate(50 30) scale(0.52) translate(-50 -29)">${P(`M34 26 L31 6 L42 15 L50 1 L58 15 L69 6 L66 26 Z`, "#ffd45e", 4.4) + P(`M33 22 L67 22 L66 29 L34 29 Z`, "#ffb347", 4) + CO(50, 15, 3.4, "#ef5a5a", 3)}</g>` }),
  ];
  const B_NAMES = A_NAMES.concat(["Golden Koi", "Royal Fish"]);
  // round 4: the proposed line-up. Favourites sit at the tiles seen most; Guppy and Manta Ray are left out.
  const ORDER = ["Starfish", "Clownfish", "Goldfish", "Pufferfish", "Betta", "Sea Turtle", "Jellyfish", "Whale", "Koi", "Golden Koi", "Rainbowfish", "Whale Shark", "Royal Fish"];
  const resize = (svg, k) => svg.replace(/scale\(([\d.]+)\)/, `scale(${k})`);   // each friend a touch bigger than the one before
  const LINEUP = ORDER.map((nm, i) => () => resize(B[B_NAMES.indexOf(nm)](), (0.8 + Math.min(i, 10) * 0.02).toFixed(2)));
  const LEFT_OUT = ["Guppy", "Manta Ray"].map((nm) => B[B_NAMES.indexOf(nm)]);
  const C_ = [], C_NAMES = [];

  // ---- the scratch build: direction A becomes the Fishies tiles (12 to 14 are not drawn yet, they repeat the Whale Shark) ----
  const SET = LINEUP;
  const S = window.FF_STICKERS;
  if (S) {
    // round 5: the Sea Friends tiles are stickers.js's side views again (this set stays for reference)
    // small icons (mode tabs, the tank and bakery rows): the same picture with a slightly heavier line, so it does not go to a hairline
    S.mini = (u) => { const t = decodeURIComponent(u.slice(u.indexOf(",") + 1)); return url(thin(t, 1.5)); };
  }
  window.TBT_ART = { ORDER, LINEUP, LEFT_OUT, A, B, C: C_, A_NAMES, B_NAMES, C_NAMES, url, thin, wrap, P, D, Ln, C0: C, CO, E, face, inside, tube };
})();
