// Snack Snake: pixel-art snacks, drawn as little grids of letters.
// Each letter is a colour from that snack's palette; "." is see-through.
(function () {
  const SNACKS = [
    {
      name: "Burger",
      palette: { o: "#b8601f", O: "#f2a53e", w: "#fff1c2", g: "#6cc94a", G: "#3f9a2a", y: "#ffd23f", b: "#80432a", B: "#5a2c16" },
      crumbs: ["#f2a53e", "#6cc94a", "#80432a"],
      grid: [
        "....oooo....",
        "..oOOOOOOo..",
        ".oOOwOOOwOo.",
        ".oOOOOwOOOo.",
        "oOOOOOOOOOOo",
        "gGgGgGgGgGgG",
        "yyyyyyyyyyyy",
        ".bbbbbbbbbb.",
        ".bBbbbBbbBb.",
        "oOOOOOOOOOOo",
        ".oooooooooo.",
      ],
    },
    {
      name: "Donut",
      palette: { p: "#d9548a", P: "#ff94bd", t: "#e3a35e", T: "#f3c283", y: "#ffe04a", c: "#5fd0f0", w: "#ffffff" },
      crumbs: ["#ff94bd", "#ffe04a", "#5fd0f0"],
      grid: [
        "...pppppp...",
        "..pPPyPPPp..",
        ".pPPPPPcPPp.",
        "pPcPPttPPwPp",
        "pPPPt..tPPPp",
        "pPyPt..tPyPp",
        "pPPPPttPPPPp",
        ".tPwPPPcPPt.",
        ".TtPPPPPPtT.",
        "..TttttttT..",
        "...TTTTTT...",
      ],
    },
    {
      name: "Fries",
      palette: { y: "#ffd84a", Y: "#eeaa22", r: "#ef4a4a", R: "#b8312f", w: "#ffffff" },
      crumbs: ["#ffd84a", "#eeaa22"],
      grid: [
        "...y..y.y...",
        "..yY.yYyY...",
        "..yYyyYyYy..",
        ".yyYyYyYyYy.",
        ".RrrrrrrrrR.",
        ".RrrwrrwrrR.",
        "..RrrwwrrR..",
        "..RrrrrrrR..",
        "..RrrrrrrR..",
        "...RRRRRR...",
      ],
    },
    {
      name: "Hot dog",
      palette: { t: "#c97a30", T: "#f2b35e", d: "#a8352a", D: "#e0573e", y: "#ffd23f" },
      crumbs: ["#f2b35e", "#e0573e", "#ffd23f"],
      grid: [
        "..tttttttt..",
        ".tTTTTTTTTt.",
        "dDDDDDDDDDDd",
        "dDyyDDyyDDyd",
        "dyDDyyDDyyDd",
        "dDDDDDDDDDDd",
        ".tTTTTTTTTt.",
        "..tttttttt..",
      ],
    },
    {
      name: "Pizza",
      palette: { c: "#b8692a", C: "#e39d4c", y: "#ffd45a", Y: "#f5b83a", r: "#d6402f", g: "#5fa83a" },
      crumbs: ["#ffd45a", "#d6402f", "#e39d4c"],
      grid: [
        "cccccccccccc",
        "CCCCCCCCCCCC",
        ".yyrryyyyyy.",
        ".yyrryygyrr.",
        "..yyyyyyrr..",
        "..ygrryyyy..",
        "...yrryyY...",
        "...yyyyyY...",
        "....yyyY....",
        "....yyyY....",
        ".....yY.....",
      ],
    },
    {
      name: "Cherries",
      palette: { g: "#4f8a2a", L: "#7cc443", r: "#e8334a", R: "#a81f33", w: "#ffd6dc" },
      crumbs: ["#e8334a", "#7cc443"],
      grid: [
        "......gLL...",
        ".....g.gLL..",
        "....g...g...",
        "...g.....g..",
        ".rrr....rrr.",
        "rwrrr..rwrrr",
        "rrrrr..rrrrr",
        "rrrRr..rrrRr",
        ".rRR....rRR.",
      ],
    },
    {
      name: "Cupcake",
      palette: { f: "#ff9cc2", F: "#ffc8dd", s: "#ffffff", r: "#e8334a", c: "#5fd0f0", y: "#ffe04a", w: "#d9a05a", W: "#b87a3a" },
      crumbs: ["#ff9cc2", "#ffe04a", "#5fd0f0"],
      grid: [
        ".....rr.....",
        "....rrr.....",
        "...fFFFf....",
        "..fFcFFyFf..",
        ".fFFFFFFcFf.",
        "fFyFFcFFFFFf",
        ".wWwWwWwWwW.",
        ".wWwWwWwWwW.",
        "..wWwWwWwW..",
        "..wWwWwWwW..",
      ],
    },
  ];

  // Draw each snack once onto its own small canvas, one canvas pixel per grid square.
  for (const s of SNACKS) {
    const h = s.grid.length;
    const w = Math.max(...s.grid.map((r) => r.length));
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const g = c.getContext("2d");
    s.grid.forEach((row, y) => {
      [...row].forEach((ch, x) => {
        const col = s.palette[ch];
        if (!col) return;
        g.fillStyle = col;
        g.fillRect(x, y, 1, 1);
      });
    });
    s.canvas = c;
    s.w = w;
    s.h = h;
    // A bigger copy as a picture, for the "you ate" list on the game-over card.
    const big = document.createElement("canvas");
    big.width = w * 4;
    big.height = h * 4;
    const bg = big.getContext("2d");
    bg.imageSmoothingEnabled = false;
    bg.drawImage(c, 0, 0, w * 4, h * 4);
    s.url = big.toDataURL();
  }

  window.SNACKS = SNACKS;
})();
