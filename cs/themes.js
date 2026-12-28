/* Cover-system samples (2026-12-28, study only; nothing live uses this).
 * Each game: its source cover page, the hue its world lives in, and two strengths:
 *   A  subtle: a pale wall in the game's hue, its motif tone-on-tone (one colour, a shade deeper)
 *   B  bolder: the game's own page colour (as Roly-Poly does), the motif a little stronger
 * Shared rules: flat fills, no gradients, no stripes; the same wooden shelf; the board, outline,
 * tilt and buddy untouched. Card colour = hsl(hue, 48%, 82%) for every game (one muted family). */
(function () {
  const CODE = "http://127.0.0.1:20500/";
  const cov = (id) => `${CODE}arcade/tools/covers/covers.html?c=${id}&code=${CODE}`;
  const enc = (s) => "url(\"data:image/svg+xml," + encodeURIComponent(s) + "\")";
  const tile = (w, h, inner) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${inner}</svg>`;
  const at = (x, y, r, k, s) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})">${s}</g>`;
  // ---- the shape kit: each about 34px across, centred on 0,0, one colour c (and the wall w for holes)
  const SH = {
    gear: (c, w) => `<g fill="${c}">${Array.from({ length: 8 }, (_, i) => `<rect x="-4" y="-19" width="8" height="9" rx="2" transform="rotate(${i * 45})"/>`).join("")}<circle r="13"/></g><circle r="5" fill="${w}"/>`,
    marble: (c, w) => `<circle r="8" fill="${c}"/><circle cx="-2.6" cy="-2.6" r="2.4" fill="${w}"/>`,
    bell: (c) => `<path d="M-10 6 Q-10 -12 0 -12 Q10 -12 10 6 L13 9 H-13 Z" fill="${c}"/><circle cy="12" r="3" fill="${c}"/>`,
    pane: (c) => `<path d="M-12 15 V-3 A12 12 0 0 1 12 -3 V15 Z" fill="none" stroke="${c}" stroke-width="3.5" stroke-linejoin="round"/><path d="M0 -15 V15 M-12 3 H12" stroke="${c}" stroke-width="3"/>`,
    gem: (c) => `<path d="M0 -10 L8 0 L0 10 L-8 0 Z" fill="${c}"/>`,
    shoe: (c, w) => `<path d="M-10 -11 V0 A10 10 0 0 0 10 0 V-11" fill="none" stroke="${c}" stroke-width="7" stroke-linecap="round"/><g fill="${w}"><circle cx="-10" cy="-4" r="1.6"/><circle cx="10" cy="-4" r="1.6"/><circle cx="-7" cy="5" r="1.6"/><circle cx="7" cy="5" r="1.6"/></g>`,
    cactus: (c) => `<g fill="${c}"><rect x="-5" y="-16" width="10" height="32" rx="5"/><path d="M-5 2 H-11 Q-14 2 -14 -1 V-8 a3 3 0 0 1 6 0 V-3 H-5 Z"/><path d="M5 -2 H11 Q14 -2 14 -5 V-11 a3 3 0 0 0 -6 0 V-7 H5 Z"/></g>`,
    spark: (c) => `<path d="M0 -10 Q1.6 -1.6 10 0 Q1.6 1.6 0 10 Q-1.6 1.6 -10 0 Q-1.6 -1.6 0 -10 Z" fill="${c}"/>`,
    star: (c) => `<path d="M0 -12 L3.5 -4 L12 -3.5 L5.5 2 L7.5 10.5 L0 6 L-7.5 10.5 L-5.5 2 L-12 -3.5 L-3.5 -4 Z" fill="${c}" stroke="${c}" stroke-width="2" stroke-linejoin="round"/>`,
    dot: (c) => `<circle r="3" fill="${c}"/>`,
    clover: (c) => `<g fill="${c}"><circle cx="0" cy="-6" r="5.5"/><circle cx="-6" cy="1" r="5.5"/><circle cx="6" cy="1" r="5.5"/></g><path d="M0 2 Q1 9 5 13" fill="none" stroke="${c}" stroke-width="2.6" stroke-linecap="round"/>`,
    flower: (c, w) => `<g fill="${c}">${Array.from({ length: 5 }, (_, i) => `<circle cx="0" cy="-7" r="4.6" transform="rotate(${i * 72})"/>`).join("")}</g><circle r="3.4" fill="${w}"/>`,
    sprout: (c) => `<path d="M0 12 V-2" stroke="${c}" stroke-width="3" stroke-linecap="round"/><path d="M0 -1 Q-3 -12 -13 -11 Q-11 -2 0 -1 Z M0 -3 Q3 -14 13 -13 Q11 -4 0 -3 Z" fill="${c}"/>`,
    mound: (c) => `<path d="M-14 6 Q-12 -8 0 -8 Q12 -8 14 6 Z" fill="${c}"/>`,
  };
  // a sparse scatter on a T x T tile, kept off the edges so it repeats without seams
  const scatter = (T, list, c, w) => tile(T, T, `<rect width="${T}" height="${T}" fill="${w}"/>` + list.map(([s, x, y, r = 0, k = 1, cc]) => at(x, y, r, k, SH[s](cc || c, w))).join(""));

  // recolour a game's own wallpaper (Roly-Poly's carpet, Jazz Jam's lounge, Hive Five's comb)
  const recolour = (svg, map) => Object.entries(map).reduce((s, [a, b]) => s.split(a).join(b), svg);

  window.COVER_THEMES = {
    "roly-poly-lanes": {
      name: "Roly Poly Lanes", src: cov("roly-poly-lanes"), hue: 230,
      own: { url: "../arcade/tools/covers/boards/rpl-carpet.svg", size: 240 },
      A: { wall: "#dfe3f5", ownMap: { "#2c3d96": "#dfe3f5", "#f0745c": "#cdd3ef", "#f9aebd": "#cdd3ef", "#ffd166": "#cdd3ef", "#8fd0f2": "#cdd3ef", "#9fe0b8": "#cdd3ef" } },
      F: { wall: "#3a4a98", card: "hsl(215 55% 82%)", ownMap: { "#2c3d96": "#3a4a98", "#f0745c": "#a87f97", "#f9aebd": "#9c93c4", "#ffd166": "#b3a981", "#8fd0f2": "#7f9bcb", "#9fe0b8": "#7fa7a8" } },
      B: { wall: "#3a4a98", ownMap: { "#2c3d96": "#3a4a98", "#f0745c": "#a87f97", "#f9aebd": "#9c93c4", "#ffd166": "#b3a981", "#8fd0f2": "#7f9bcb", "#9fe0b8": "#7fa7a8" } },
      note: "its own party carpet: A tone-on-tone, B the real carpet with the confetti softened",
    },
    "marble-run": {
      name: "Marble Run", src: CODE + "marble-run/tools/tile.html", hue: 172,
      A: { wall: "#e1efed", ink: "#cde3e0" }, B: { wall: "#bcdcd7", ink: "#a6cec8" }, F: { wall: "#c6e6df", ink: "#b0d9d0", card: "hsl(160 42% 80%)" },
      motif: (c, w, T = 150) => scatter(T, [["gear", 34, 36, 10, 1.1], ["marble", 112, 30], ["bell", 104, 104, -12, .9], ["marble", 40, 116], ["gear", 78, 76, 0, .55]], c, w), T: 150,
      note: "gears, marbles and bells from the clock tower",
    },
    "stained-glass": {
      name: "Stained Glass", src: CODE + "stained-glass/tools/tile.html", hue: 36,
      A: { wall: "#f6e8d2", ink: "#ebd6b6" }, B: { wall: "#efd3a6", ink: "#e2bf88", jewels: ["#d9a7a0", "#a9c4b8", "#b1b3d3"] }, F: { wall: "#f3d9de", ink: "#e8c4cc", card: "hsl(352 62% 86%)" },
      motif: (c, w, T = 150, J) => scatter(T, [["pane", 36, 38, -6], ["gem", 110, 34, 0, .8, J && J[0]], ["pane", 108, 106, 8, .9], ["gem", 38, 112, 0, .8, J && J[1]], ["gem", 74, 74, 0, .55, J && J[2]]], c, w), T: 150,
      note: "little arched panes and jewel diamonds from the garden window",
    },
    "jazz-jam": {
      name: "Jazz Jam", src: CODE + "jazz-jam/tools/tile.html", hue: 232,
      own: { css: CODE + "jazz-jam/css/style.css", size: 160 },
      A: { wall: "#dfe1f1", ownMap: { "%23303c72": "%23cbcfe8", "%233a4680": "%23cbcfe8", "%23595a7c": "%23cbcfe8" } },
      F: { wall: "#6e4a6c", card: "hsl(308 38% 84%)", ownMap: { "%23303c72": "%237e5a7c", "%233a4680": "%23856182", "%23595a7c": "%23856182" } },
      B: { wall: "#2f3a68", ownMap: { "%23303c72": "%233e4a7e", "%233a4680": "%23485489", "%23595a7c": "%235b5f88" } },
      note: "the Jazz Lounge's own gramophones and notes: A pale, B the lounge's navy",
    },
    "trail-ride": {
      name: "Trail Ride", src: CODE + "trail-ride/tools/tile.html", hue: 28,
      A: { wall: "#f7e5cf", ink: "#eed2b1" }, B: { wall: "#f2c8a0", ink: "#e6b386" }, F: { wall: "#f6d2b6", ink: "#ecbd9c", card: "hsl(25 60% 82%)" },
      motif: (c, w, T = 150) => scatter(T, [["shoe", 36, 40, -14], ["cactus", 112, 36, 0, .95], ["spark", 74, 82, 0, .7], ["cactus", 38, 114, 0, .8], ["shoe", 112, 112, 16, .9]], c, w), T: 150,
      note: "horseshoes and cactuses from the trail (Western)",
    },
    "hive-five": {
      name: "Hive Five", src: cov("hive-five"), hue: 42,
      own: { url: "../hive-five/img/comb.svg", size: 124.708, h: 108 },
      A: { wall: "#fbf0d6", ownMap: { "#fbf0d6": "#fbf0d6", "#f7e5bd": "#f7e7c4", "#f2dfb3": "#f2e0b6" } },
      F: { wall: "#f7e3a8", ink: "#efd28a", card: "hsl(45 85% 80%)", motif: (c, w) => scatter(150, [["flower", 36, 38, 0, .9], ["spark", 110, 34, 0, .8], ["dot", 74, 76], ["flower", 108, 108, 20, .8], ["spark", 38, 114, 0, .7]], c, w), T: 150 },
      B: { wall: "#f9dd9c", ownMap: { "#fbf0d6": "#f9dd9c", "#f7e5bd": "#f3d08a", "#f2dfb3": "#eec983" } },
      note: "the game's own honeycomb page",
    },
    "little-constellations": {
      name: "Little Constellations", src: cov("little-constellations"), hue: 248,
      A: { wall: "#e5e3f6", ink: "#d3cfee" }, B: { wall: "#4b4679", ink: "#5d588f", gold: "#8b84b6" }, F: { wall: "#625e9e", ink: "#6f6aaa", gold: "#8781bd", card: "hsl(268 45% 85%)" },
      motif: (c, w, T = 140, J, g) => scatter(T, [["spark", 32, 34, 0, 1], ["dot", 98, 26, 0, 1, g], ["star", 104, 96, 12, .8], ["dot", 30, 108], ["spark", 70, 70, 0, .55, g], ["dot", 120, 58, 0, .7]], c, w), T: 140,
      note: "sparkles and little stars from its night sky",
    },
    "mole-pop": {
      name: "Mole Pop", src: cov("mole-pop"), hue: 92,
      A: { wall: "#e5f1d4", ink: "#d3e6bc" }, B: { wall: "#c9e1ab", ink: "#b4d391" }, F: { wall: "#c9e1ab", ink: "#b4d391", sprouts: 1, card: "hsl(95 45% 80%)" },
      motif: (c, w, T = 150, J, g, sp) => scatter(T, [["clover", 36, 36, -10], [sp ? "sprout" : "mound", 112, 40, 0, .9], ["flower", 110, 108, 0, .9], [sp ? "sprout" : "mound", 38, 116, 0, .8], ["clover", 76, 78, 14, .6]], c, w), T: 150,
      note: "clovers, flowers and molehills from the garden",
    },
  };
  // ---- card colour: one muted family (same saturation and lightness), hue from the cover's wall
  window.COVER_CARD = (id, s) => (s && COVER_THEMES[id][s] && COVER_THEMES[id][s].card) || `hsl(${COVER_THEMES[id].hue} 48% 82%)`;
  window.COVER_TILE = async (id, s) => {   // -> { wall, image, size } for strength s
    const t = COVER_THEMES[id], v = t[s];
    if (v.motif) return { wall: v.wall, image: enc(v.motif(v.ink, v.wall)), size: `${v.T}px ${v.T}px` };
    if (t.own) {
      let svg;
      if (t.own.css) {
        const css = await (await fetch(t.own.css)).text();
        svg = recolour(css.match(/url\("data:image\/svg\+xml,(<svg[\s\S]*?<\/svg>)"\)/)[1], v.ownMap).split("%23").join("#");
      } else svg = recolour(await (await fetch(t.own.url)).text(), v.ownMap);
      const k = v.scale || 1; return { wall: v.wall, image: enc(svg), size: `${t.own.size * k}px ${(t.own.h || t.own.size) * k}px` };
    }
    return { wall: v.wall, image: enc(t.motif(v.ink, v.wall, t.T, v.jewels, v.gold, v.sprouts)), size: `${t.T}px ${t.T}px` };
  };
})();
