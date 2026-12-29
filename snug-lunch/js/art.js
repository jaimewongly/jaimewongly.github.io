/* Snug Lunch: every picture. Flat fills, the one house outline (#7a4e32), no gradients, gloss or blur.
 *
 *   ART.THEMES                  the four packs: names, box colours, what friends ask for
 *   ART.piece(food, fp, r)      an <svg> string of one food on its footprint, turned r quarter turns clockwise
 *                               (the real drawing from art/foods.json when it has loaded, else a placeholder)
 *   ART.box(level, opts)        the box itself (rim, floor, compartment walls), in 100 units a cell;
 *                               opts.pieces [{ food, fp, r, x, y }] draws foods in it too (the win shows use this)
 *   ART.foodsFor(level)         which food goes on each piece of a level (the same every time)
 *   ART.loadFoods()             reads art/foods.json and the drawings it lists; resolves when ready (never rejects)
 *   ART.ornament(), ART.favicon(), ART.wall()
 *
 * The real foods are drawn top-down on their footprint (cell = 100 units) in the default orientation listed in
 * footprints.json; the game turns the whole drawing with the piece. Until a food's drawing is here, a placeholder
 * in the pack's colours stands in, so the drawings are a drop-in. */
window.ART = (() => {
  "use strict";
  const O = "#7a4e32";
  let uidN = 0;
  const uid = (p) => p + (++uidN);

  // box colours follow the artist's frames (art/boxes): the drawn frame is used whenever there is one for the box's size,
  // and boxes of other sizes and shapes are drawn here in the same colours
  const THEMES = {
    bento: {
      name: "Bento", tag: "onigiri, tamagoyaki and soba", box: "Bento box",
      rim: "#d9574c", rimLine: "#ee8a80", rimDeep: "#b84238", floor: "#fff1d6", card: "#ffe3d6",
      cols: ["#fffaf3", "#ffd45e", "#ff9f8f", "#9bd583", "#f6c48a", "#ffb37a", "#c9e7a0", "#ffe7a8"],
      asks: ["Could you pack my bento? Every bit has to fit!", "A bento lunch, please! Snug as can be.", "I'd love a bento today. Will it all fit?"],
      thanks: ["Yummy yummy yummy! Best bento ever!", "Every last grain! Thank you!", "So, so yummy! My tummy is doing a dance!"],
    },
    comfort: {
      name: "Comfort food", tag: "mac and cheese, pizza and burgers", box: "Diner tray",
      rim: "#8fd3bd", rimLine: "#72bea5", rimDeep: "#62ab97", floor: "#fffaf3", card: "#dcf2ea",
      cols: ["#ffd45e", "#f6b26b", "#ff8f73", "#e9c79a", "#ffe7a8", "#c98b5a", "#9bd583", "#fff1cf"],
      asks: ["Something warm and cozy, please! All on one tray.", "Could you fill my lunch tray? I'm so hungry!", "Comfort food day! Will it all fit?"],
      thanks: ["Mmm, so cozy! I ate every bite!", "Yummy yummy yummy! Thank you!", "That was the best tray ever! So full now!"],
    },
    fair: {
      name: "Fair food", tag: "corn dogs, pretzels and cotton candy", box: "Snack tray",
      rim: "#e3bd8a", rimLine: "#c99560", rimDeep: "#c99560", floor: "#fffaf3", card: "#fff0c2",
      cols: ["#ffb0c0", "#ffd45e", "#e8a15f", "#ff8f73", "#fffaf3", "#c7e4ff", "#f6c48a", "#ffe7a8"],
      asks: ["Fair snacks, please! Pile them on the tray.", "Could you pack my fair treats? All of them!", "I want one of everything at the fair!"],
      thanks: ["Fair treats! Every last crumb! Thank you!", "Yummy yummy yummy! Can we go again?", "Wheee! That was the yummiest!"],
    },
    breakfast: {
      name: "Breakfast", tag: "pancakes, waffles and eggs", box: "Breakfast tray",
      rim: "#e8b77e", rimLine: "#c99560", rimDeep: "#c99560", floor: "#fffaf3", card: "#dcecfb",
      cols: ["#fff1cf", "#ffd45e", "#9bd583", "#f6b26b", "#ff9f8f", "#e9c79a", "#c9e7a0", "#fffaf3"],
      asks: ["Breakfast in bed? Yes please! Can it all fit?", "Could you pack my breakfast tray? I'm starving!", "Good morning! Will my breakfast fit?"],
      thanks: ["What a yummy morning! I ate it all!", "Yummy yummy yummy! Best breakfast ever!", "So full and so happy! Thank you!"],
    },
    picnic: {
      name: "Picnic", tag: "sandwiches, pie and watermelon", box: "Picnic basket",
      rim: "#dcab6a", rimLine: "#bf8a47", rimDeep: "#bf8a47", floor: "#fffaf3", card: "#e3f2d3",
      cols: ["#fffaf3", "#ff8f73", "#9bd583", "#ffd45e", "#f6c48a", "#ffb0c0", "#c9e7a0", "#e9c79a"],
      asks: ["Picnic time! Could you fill my basket?", "Let's have a picnic! Will it all fit?", "Could you pack a picnic for the park?"],
      thanks: ["Yummy yummy yummy! Best picnic ever!", "I ate the whole basket! Thank you!", "So yummy! Let's nap on the grass now."],
    },
    kbbq: {
      name: "Korean BBQ", tag: "bulgogi, kimchi and tteokbokki", box: "Lunch tin",
      rim: "#d9d6df", rimLine: "#bdb9c6", rimDeep: "#a39eae", floor: "#fff6e6", card: "#ece6df",
      cols: ["#fffaf3", "#ff8f73", "#e8a15f", "#9bd583", "#ffd45e", "#c98b5a", "#ffb0c0", "#f6c48a"],
      asks: ["Could you pack my lunch tin? All of it!", "Korean BBQ lunch, please! Will it fit?", "I'm so hungry for bulgogi! Can you pack it?"],
      thanks: ["Yummy yummy yummy! I ate every bite!", "So spicy and so good! Thank you!", "Best lunch tin ever! My tummy's so happy!"],
    },
    dimsum: {
      name: "Dim Sum", tag: "dumplings, buns and egg tarts", box: "Steamer tray",
      rim: "#e3c08a", rimLine: "#c99560", rimDeep: "#b9874e", floor: "#fff6e2", card: "#f3e4cc",
      cols: ["#fffaf3", "#ffd45e", "#f4eee4", "#e8a85a", "#9bd583", "#ffb347", "#c0563b", "#8fd3bd"],
      asks: ["Dim sum, please! A little of everything!", "Could you fill my steamer tray? I love dumplings!", "Tea and dim sum time! Will it all fit?"],
      thanks: ["Yummy yummy yummy! Every dumpling!", "So many dumplings! Thank you!", "Best dim sum ever! My tummy's so happy!"],
    },
    taco: {
      name: "Taco night", tag: "tacos, burritos and guacamole", box: "Taco tray",
      rim: "#e07a52", rimLine: "#f2a07f", rimDeep: "#c4603c", floor: "#fffaf3", card: "#ffe0c4",
      cols: ["#f6c467", "#9bd583", "#e8603c", "#ffd45e", "#f6dca8", "#fffaf3", "#e8a85a", "#8fd3bd"],
      asks: ["It's taco night! Could you pack it all?", "Tacos, please! Will everything fit?", "Could you fill my taco tray? I'm so hungry!"],
      thanks: ["Yummy yummy yummy! Best taco night ever!", "Every last bite! Thank you!", "So tasty! Can we have taco night again?"],
    },
    viet: {
      name: "Vietnamese", tag: "pho, banh mi and salad rolls", box: "Lacquer tray",
      rim: "#5f9a8a", rimLine: "#86bcae", rimDeep: "#4a8070", floor: "#fbf6ea", card: "#d8ece4",
      cols: ["#fbf6ea", "#9bd583", "#e9b45e", "#f59a7c", "#ff9a4a", "#cfe3ef", "#d98a3e", "#8fd3bd"],
      asks: ["Could you pack my Vietnamese lunch? All of it, please!", "Pho and banh mi, please! Will it all fit?", "I'm so hungry for salad rolls! Can you pack my tray?"],
      thanks: ["Yummy yummy yummy! I ate every bite!", "So fresh and so good! Thank you!", "Best lunch tray ever! My tummy's so happy!"],
    },
    italian: {
      name: "Italian", tag: "pasta, pizza and tiramisu", box: "Lemon platter",
      rim: "#f2d488", rimLine: "#5b84b8", rimDeep: "#d9b45e", floor: "#fffaf3", card: "#fff0c8",
      cols: ["#f8dc92", "#d9573c", "#8cbc52", "#f6d48a", "#9e5a3a", "#fffaf3", "#e3a35a", "#f2a5a0"],
      asks: ["Pasta day! Could you pack my platter?", "Could you fill my Italian lunch? Every last bite!", "Spaghetti, please! Will it all fit?"],
      thanks: ["Mmm, so yummy! I ate every noodle!", "Yummy yummy yummy! Grazie!", "Best pasta ever! My tummy's so happy!"],
    },
    dessert: {
      name: "Dessert box", tag: "cake slices, tarts and doughnuts", box: "Bakery box",
      rim: "#9fd6c2", rimLine: "#c4e8da", rimDeep: "#7fbfa9", floor: "#fffaf3", card: "#ffe4ea",
      cols: ["#f6b8c4", "#f6d878", "#e3a35a", "#a8dcc8", "#6e4630", "#fffaf3", "#d9465a", "#f4e6cf"],
      asks: ["A whole box of desserts? Yes please! Will it all fit?", "Could you pack my bakery box? Every slice!", "Cake day! Can you fill my box?"],
      thanks: ["Yummy yummy yummy! Every last crumb!", "So sweet! Thank you!", "Best dessert box ever! My tummy's so happy!"],
    },
  };

  // ---------------- the foods (art/foods.json), as a drop-in ----------------
  const FOODS = { bento: [], comfort: [], fair: [], breakfast: [], picnic: [], kbbq: [], dimsum: [], taco: [], viet: [], italian: [], dessert: [] };
  let FRAMES = {};   // pack -> "WxH" -> { vb: [..], inner, gx, gy }
  const svgText = new Map();     // food id -> { vb: [x, y, w, h], inner }
  let loaded = null;
  function parseSvg(text) {
    const m = /<svg\b([^>]*)>([\s\S]*)<\/svg>\s*$/i.exec(text.trim());
    if (!m) return null;
    const vb = /viewBox="([^"]+)"/i.exec(m[1]);
    const v = vb ? vb[1].trim().split(/[\s,]+/).map(Number) : null;
    if (!v || v.length !== 4 || v.some((n) => !isFinite(n))) return null;
    // no scripts or outside links in a drawing
    const inner = m[2].replace(/<script[\s\S]*?<\/script>/gi, "").replace(/\son\w+="[^"]*"/gi, "");
    return { vb: v, inner };
  }
  // fetch many files a few at a time (a small server can refuse a hundred at once)
  function some(list, job, n) {
    let i = 0;
    const lane = () => (i < list.length ? Promise.resolve(job(list[i++])).catch(() => {}).then(lane) : null);
    return Promise.all(Array.from({ length: Math.min(n || 8, list.length) }, lane));
  }
  // art/all.json holds every drawing in one file (tools/bundle_art.py), so a phone gets them all in one request;
  // without it (or for a drawing it lacks) each file is fetched on its own
  let bundle = {};
  const getSvg = (path) => (typeof bundle[path] === "string" ? Promise.resolve(bundle[path]) : fetch("art/" + path).then((r) => (r.ok ? r.text() : "")).catch(() => ""));
  function loadFoods() {
    if (loaded) return loaded;
    loaded = fetch("art/all.json", { cache: "no-cache" }).then((r) => (r.ok ? r.json() : null)).catch(() => null).then((b) => { if (b && b.files && typeof b.files === "object") bundle = b.files; })
      .then(() => fetch("art/foods.json", { cache: "no-cache" })).then((r) => (r.ok ? r.json() : [])).catch(() => []).then((list) => {
      if (!Array.isArray(list)) return;
      const ok = list.filter((f) => f && typeof f.id === "string" && /^[a-z0-9-]{1,40}$/.test(f.id) && typeof f.footprint === "string" &&
        window.PZ && PZ.FOOT[f.footprint] && typeof f.svg === "string" && /^[a-z0-9/_-]+\.svg$/i.test(f.svg) && !f.svg.includes(".."));
      return some(ok, (f) => getSvg(f.svg).then((t) => {
        const p = t && parseSvg(t);
        if (!p) return;
        svgText.set(f.id, p);
        const th = FOODS[f.theme] ? f.theme : null;
        if (th) FOODS[th].push({ id: f.id, name: typeof f.name === "string" ? f.name.slice(0, 40) : f.id, footprint: f.footprint, theme: th });
      }), 8);
    }).then(() => { for (const k in FOODS) FOODS[k].sort((a, b) => (a.id < b.id ? -1 : 1)); })
      .then(() => fetch("art/boxes.json", { cache: "no-cache" }).then((r) => (r.ok ? r.json() : {})).catch(() => ({}))).then((bx) => {
        if (!bx || typeof bx !== "object") return;
        const jobs = [];
        for (const pk of Object.keys(THEMES)) {
          const sizes = bx[pk] && bx[pk].sizes; if (!sizes || typeof sizes !== "object") continue;
          for (const k of Object.keys(sizes)) {
            const f = sizes[k];
            if (!f || typeof f.svg !== "string" || !/^[a-z0-9/_-]+\.svg$/i.test(f.svg) || !(f.cell === 100) || !isFinite(f.gridX) || !isFinite(f.gridY)) continue;
            jobs.push(() => getSvg(f.svg).then((t) => {
              const p = t && parseSvg(t); if (!p) return;
              (FRAMES[pk] = FRAMES[pk] || {})[f.cols + "x" + f.rows] = Object.assign(p, { gx: +f.gridX, gy: +f.gridY });
            }));
          }
        }
        return some(jobs, (j) => j(), 8);
      }).then(() => { bundle = {}; });
    return loaded;
  }
  const hasArt = () => svgText.size > 0;

  // placeholder names, so every piece still has a name to say
  const PH_NAMES = {
    bento: ["Rice", "Tamagoyaki", "Onigiri", "Edamame", "Karaage", "Sushi roll", "Broccoli", "Tempura"],
    comfort: ["Mac and cheese", "Pizza", "Chicken tenders", "Burger", "Fries", "Grilled cheese", "Mashed potatoes", "Pie"],
    fair: ["Corn dog", "Pretzel", "Cotton candy", "Popcorn", "Churro", "Funnel cake", "Nachos", "Candy apple"],
    breakfast: ["Pancakes", "Toast", "Bacon", "Waffle", "Croissant", "Omelette", "Hash brown", "Fried egg"],
    picnic: ["Sandwich", "Pie", "Macarons", "Watermelon", "Cupcake", "Baguette", "Cheese", "Fruit salad"],
    kbbq: ["Kimchi", "Rice", "Bulgogi", "Tteokbokki", "Rolled egg", "Japchae", "Pajeon", "Bingsu"],
    dimsum: ["Har gow", "Siu mai", "Egg tart", "Custard buns", "Spring rolls", "Turnip cake", "Steamer", "Jasmine tea"],
    taco: ["Taco", "Guacamole", "Salsa", "Burrito", "Quesadilla", "Flan", "Tamale", "Horchata"],
    viet: ["Pho", "Banh mi", "Salad rolls", "Banh xeo", "Iced coffee", "Che", "Spring rolls", "Vermicelli bowl"],
    italian: ["Spaghetti", "Ravioli", "Pizza", "Tiramisu", "Cannoli", "Panna cotta", "Bruschetta", "Farfalle"],
    dessert: ["Shortcake", "Cheesecake", "Carrot cake", "Eclairs", "Brownies", "Doughnuts", "Fruit tart", "Matcha roll"],
  };
  // a level's foods: for each piece, a food of the pack drawn for that footprint. Across a pack's boxes the foods take
  // turns, so every food the pack has turns up (Jaime: use every one of them). A footprint the pack has no drawing for
  // borrows one from another pack, and only with no drawing at all does a placeholder show.
  const usedBefore = new Map();
  function turnsBefore(level, fp) {
    if (level.mode !== "pack" || !(level.i > 0)) return Math.floor(PZ.rng((level.seed || 1) ^ 0x51ed27)() * 97);
    const k = level.pack + ":" + level.i + ":" + fp;
    if (usedBefore.has(k)) return usedBefore.get(k);
    let n = 0;
    for (let j = 0; j < level.i; j++) { try { n += PZ.level(level.pack, j).tray.filter((p) => p.fp === fp).length; } catch (e) { /* skip */ } }
    usedBefore.set(k, n);
    return n;
  }
  // turns (optional): how many foods of each footprint this pack has already served, so an endless run takes turns
  // through every drawing (game.js keeps the count per pack)
  function foodsFor(level, turns) {
    const th = THEMES[level.pack] ? level.pack : "bento", seen = {};
    return level.tray.map((p, i) => {
      let list = FOODS[th].filter((f) => f.footprint === p.fp);
      if (!list.length) for (const k in FOODS) if (k !== th) list = list.concat(FOODS[k].filter((f) => f.footprint === p.fp));
      if (list.length) { const n = (turns ? turns[p.fp] || 0 : turnsBefore(level, p.fp)) + (seen[p.fp] = (seen[p.fp] || 0) + 1) - 1; return list[n % list.length].id; }
      return "ph:" + th + ":" + i;
    });
  }
  function foodName(id) {
    if (typeof id !== "string") return "Food";
    if (id.startsWith("ph:")) { const [, th, i] = id.split(":"); const l = PH_NAMES[th] || PH_NAMES.bento; return l[(+i || 0) % l.length]; }
    for (const k in FOODS) { const f = FOODS[k].find((x) => x.id === id); if (f) return f.name; }
    return "Food";
  }

  // ---------------- one piece ----------------
  // the outline of a footprint, as rounded cells joined by flat bridges (100 units a cell, inset 6)
  function blob(fp, fill, stroke) {
    const F = PZ.FOOT[fp], has = new Set(F.cells.map((c) => c.join(","))), I = 6, S = 100 - 2 * I;
    let d = "";
    for (const [x, y] of F.cells) {
      d += `<rect x="${x * 100 + I}" y="${y * 100 + I}" width="${S}" height="${S}" rx="24"/>`;
      if (has.has((x + 1) + "," + y)) d += `<rect x="${x * 100 + 50}" y="${y * 100 + I}" width="100" height="${S}"/>`;
      if (has.has(x + "," + (y + 1))) d += `<rect x="${x * 100 + I}" y="${y * 100 + 50}" width="${S}" height="100"/>`;
      if (has.has((x + 1) + "," + y) && has.has(x + "," + (y + 1)) && has.has((x + 1) + "," + (y + 1))) d += `<rect x="${x * 100 + 50}" y="${y * 100 + 50}" width="100" height="100"/>`;
    }
    return stroke ? `<g fill="${O}" stroke="${O}" stroke-width="${stroke}" stroke-linejoin="round" vector-effect="non-scaling-stroke">${d.replace(/\/>/g, ' vector-effect="non-scaling-stroke"/>')}</g>`
      : `<g fill="${fill}">${d}</g>`;
  }
  function placeholder(fp, theme, i) {
    const T = THEMES[theme] || THEMES.bento, col = T.cols[(i * 3 + fp.length) % T.cols.length], F = PZ.FOOT[fp];
    const rnd = PZ.rng(PZ.hash(theme + fp + i));
    let dots = "";
    for (const [x, y] of F.cells) for (let k = 0; k < 3; k++) {
      dots += `<ellipse cx="${(x * 100 + 26 + rnd() * 48).toFixed(1)}" cy="${(y * 100 + 26 + rnd() * 48).toFixed(1)}" rx="6" ry="4" transform="rotate(${Math.round(rnd() * 180)} ${(x * 100 + 50)} ${(y * 100 + 50)})" fill="${O}" opacity=".22"/>`;
    }
    return blob(fp, null, 4) + blob(fp, col) + dots;
  }
  // the real drawing, its ids made unique for this copy
  function realArt(id) {
    const p = svgText.get(id); if (!p) return null;
    const tag = uid("_f");
    const inner = p.inner.replace(/(\bid="|url\(#|href="#)([\w-]+)/g, (m, a, b) => a + b + tag);
    return { vb: p.vb, inner };
  }
  // turned r quarter turns clockwise: the drawing turns about its middle and the box swaps sides
  function piece(food, fp, r, cls) {
    const F = PZ.FOOT[fp]; r = fp === "1" || fp === "4O" ? 0 : ((r % 4) + 4) % 4;
    const W = F.w * 100, H = F.h * 100, tw = r % 2 ? H : W, th = r % 2 ? W : H;
    const rot = ["", `translate(${H} 0) rotate(90)`, `translate(${W} ${H}) rotate(180)`, `translate(0 ${W}) rotate(270)`][r];
    let body;
    const real = typeof food === "string" && !food.startsWith("ph:") ? realArt(food) : null;
    if (real) body = `<svg x="0" y="0" width="${W}" height="${H}" viewBox="${real.vb.join(" ")}" overflow="visible">${real.inner}</svg>`;
    else { const [, th2, i] = (typeof food === "string" ? food : "ph:bento:0").split(":"); body = placeholder(fp, THEMES[th2] ? th2 : "bento", +i || 0); }
    return `<svg class="${cls || "pc-art"}" viewBox="0 0 ${tw} ${th}" xmlns="http://www.w3.org/2000/svg" overflow="visible" aria-hidden="true"><g transform="${rot}">${body}</g></svg>`;
  }

  // ---------------- the box ----------------
  // The frames are the artist's (art/_src make_art.py box(), ported here so a box of any size or shape can have one).
  // A plain rectangle uses the artist's own drawn file from art/boxes when there is one for that size. Odd shapes and
  // compartments keep the same frame round their bounding box, with the liner drawn only under their cells and little
  // walls between compartments.
  const fx = (v) => (Math.round(v * 10) / 10).toString();
  const R_ = (x, y, w, h, r, fill, sw = 4.5, col = O, extra = "") => `<rect x="${fx(x)}" y="${fx(y)}" width="${fx(w)}" height="${fx(h)}" rx="${fx(r)}" fill="${fill}"${sw ? ` stroke="${col}" stroke-width="${sw}"` : ""}${extra}/>`;
  const C_ = (cx, cy, r, fill) => `<circle cx="${fx(cx)}" cy="${fx(cy)}" r="${fx(r)}" fill="${fill}"/>`;
  const star = (cx, cy, r, ri) => { let d = ""; for (let i = 0; i < 10; i++) { const a = (-90 + i * 36) * Math.PI / 180, q = i % 2 ? ri : r; d += (i ? "L" : "M") + fx(cx + q * Math.cos(a)) + " " + fx(cy + q * Math.sin(a)); } return d + "Z"; };
  function scallop(x0, y0, x1, y1, step) {
    const nx = Math.max(4, Math.round((x1 - x0) / step)), ny = Math.max(4, Math.round((y1 - y0) / step)), sx = (x1 - x0) / nx, sy = (y1 - y0) / ny;
    let d = `M${fx(x0)} ${fx(y0)}`;
    for (let i = 0; i < nx; i++) d += `q${fx(sx / 2)} -9 ${fx(sx)} 0`;
    for (let i = 0; i < ny; i++) d += `q9 ${fx(sy / 2)} 0 ${fx(sy)}`;
    for (let i = 0; i < nx; i++) d += `q${fx(-sx / 2)} 9 ${fx(-sx)} 0`;
    for (let i = 0; i < ny; i++) d += `q-9 ${fx(-sy / 2)} 0 ${fx(-sy)}`;
    return d + "Z";
  }
  // returns { inner, gx, gy, w, h }: the frame drawing in its own units, the grid's top-left at (gx, gy)
  function frameArt(pack, cols, rows, liner) {
    const cw = cols * 100, ch = rows * 100, FW = 7;
    let o = "", M, W, H;
    if (pack === "bento") {
      M = 46; W = cw + 2 * M; H = ch + 2 * M;
      o = R_(4, 4, W - 8, H - 8, 44, "#d9574c", FW) + R_(15, 15, W - 30, H - 30, 34, "none", 4, "#ee8a80");
      o += liner ? liner(M, "#fff1d6", 12, 22) : R_(M - 12, M - 12, cw + 24, ch + 24, 22, "#fff1d6");
      const bx = W - 62, by = H - 20;
      for (let k = 0; k < 5; k++) { const a = (-90 + 72 * k) * Math.PI / 180; o += C_(bx + 7.5 * Math.cos(a), by + 7.5 * Math.sin(a), 5.6, "#ffd3dc"); }
      o += C_(bx, by, 3.4, "#ffd466");
      const y = H + 12;
      o += R_(70, y + 4, W - 110, 11, 5.5, "#e8b77e") + R_(70, y + 24, W - 110, 11, 5.5, "#e8b77e") + R_(40, y - 4, 44, 48, 16, "#8fd3bd");
      H += 64;
    } else if (pack === "comfort") {
      M = 58; W = cw + 2 * M; H = ch + 2 * M;
      o = R_(4, 4, W - 8, H - 8, 50, "#8fd3bd", FW) + R_(17, 17, W - 34, H - 34, 38, "none", 4, "#72bea5");
      for (const x of [24, W - 24 - 14]) o += R_(x, H / 2 - 44, 14, 88, 7, "#72bea5", 0);
      o += liner ? liner(M, "#fffaf3", 14, 12) : R_(M - 14, M - 14, cw + 28, ch + 28, 12, "#fffaf3") + R_(M - 6, M - 6, cw + 12, ch + 12, 6, "none", 3, "#f6c9c2");
    } else if (pack === "fair") {
      M = 54; W = cw + 2 * M; H = ch + 2 * M;
      o = R_(4, 4, W - 8, H - 8, 26, "#e3bd8a", FW);
      o += `<path d="M8 8L${M - 16} ${M - 16}M${W - 8} 8L${W - M + 16} ${M - 16}M8 ${H - 8}L${M - 16} ${H - M + 16}M${W - 8} ${H - 8}L${W - M + 16} ${H - M + 16}" fill="none" stroke="#c99560" stroke-width="3"/>`;
      o += liner ? liner(M, "#fffaf3", 16, 8) : `<path d="${scallop(M - 16, M - 16, W - M + 16, H - M + 16, 30)}" fill="#fffaf3" stroke="${O}" stroke-width="4.5"/>`;
      [["#ee6c5e", W / 2 - 40], ["#ffd466", W / 2], ["#8fd3bd", W / 2 + 40]].forEach(([c, x]) => { o += `<path d="${star(x, 20, 10.5, 5.2)}" fill="${c}"/>`; });
    } else if (pack === "kbbq") {   // an old-school steel lunch tin, with a spoon and chopsticks below
      M = 52; W = cw + 2 * M; H = ch + 2 * M;
      o = R_(4, 4, W - 8, H - 8, 40, "#d9d6df", FW) + R_(15, 15, W - 30, H - 30, 30, "none", 4, "#f1eff5") + R_(24, 24, W - 48, H - 48, 24, "none", 3, "#bdb9c6");
      o += liner ? liner(M, "#fff6e6", 12, 18) : R_(M - 12, M - 12, cw + 24, ch + 24, 18, "#fff6e6");
      if (UTENSILS === "a") {
        // a little place setting below the tin: a spoon (head and handle one piece, on a slight tilt), a gap, then
        // a pair of chopsticks on a slight tilt the other way. Nothing touches.
        const y = H + 30, sp = `<g transform="rotate(-5 70 ${fx(y)})"><rect x="88" y="${fx(y - 4.5)}" width="${fx(Math.min(150, W * 0.3))}" height="9" rx="4.5" fill="#d9d6df" stroke="${O}" stroke-width="4.5"/>` +
          `<ellipse cx="66" cy="${fx(y)}" rx="27" ry="17" fill="#d9d6df" stroke="${O}" stroke-width="4.5"/><ellipse cx="64" cy="${fx(y - 1)}" rx="16" ry="9" fill="#efedf3"/></g>`;
        const c0 = 88 + Math.min(150, W * 0.3) + 34, cl = W - 26 - c0;
        const ch2 = `<g transform="rotate(3 ${fx(c0)} ${fx(y)})"><rect x="${fx(c0)}" y="${fx(y - 12)}" width="${fx(cl)}" height="8" rx="4" fill="#d9d6df" stroke="${O}" stroke-width="4.5"/>` +
          `<rect x="${fx(c0)}" y="${fx(y + 4)}" width="${fx(cl)}" height="8" rx="4" fill="#d9d6df" stroke="${O}" stroke-width="4.5"/></g>`;
        o += sp + ch2;
        H += 66;
      }
    } else if (pack === "dimsum") {   // a bamboo steamer tray: woven rim, a paper liner with little steam holes
      M = 56; W = cw + 2 * M; H = ch + 2 * M;
      o = R_(4, 4, W - 8, H - 8, 40, "#e3c08a", FW) + R_(17, 17, W - 34, H - 34, 30, "none", 4, "#f0d6a8");
      o += R_(27, 27, W - 54, H - 54, 22, "none", 3.5, "#c99560", ' stroke-dasharray="14 10"');
      o += liner ? liner(M, "#fff6e2", 14, 16) : R_(M - 14, M - 14, cw + 28, ch + 28, 16, "#fff6e2");
      if (!liner) for (let y = M + 20; y < M + ch; y += 50) for (let x = M + 20 + (((y - M) / 50) % 2) * 25; x < M + cw; x += 50) o += C_(x, y, 2.6, "#efdfbf");
    } else if (pack === "taco") {   // a painted terracotta tray, little tile flowers round the rim
      M = 54; W = cw + 2 * M; H = ch + 2 * M;
      o = R_(4, 4, W - 8, H - 8, 34, "#e07a52", FW) + R_(16, 16, W - 32, H - 32, 26, "none", 4, "#f2a07f");
      const flower = (cx, cy, c) => { let g = ""; for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; g += C_(cx + 5.5 * Math.cos(a), cy + 5.5 * Math.sin(a), 4, c); } return g + C_(cx, cy, 2.6, "#fffaf3"); };
      const n = Math.max(2, Math.round((W - 120) / 90));
      for (let k = 0; k <= n; k++) { const x = 60 + (W - 120) * k / n, c = k % 2 ? "#8fd3bd" : "#ffd466"; o += flower(x, 29, c) + flower(x, H - 29, c); }
      o += liner ? liner(M, "#fffaf3", 14, 12) : R_(M - 14, M - 14, cw + 28, ch + 28, 12, "#fffaf3") + R_(M - 6, M - 6, cw + 12, ch + 12, 6, "none", 3, "#ffd466", ' stroke-dasharray="10 9"');
    } else if (pack === "viet") {   // a jade lacquer tray with a gold line and little gold lotus dots round the rim
      M = 54; W = cw + 2 * M; H = ch + 2 * M;
      o = R_(4, 4, W - 8, H - 8, 32, "#5f9a8a", FW) + R_(16, 16, W - 32, H - 32, 24, "none", 3.5, "#e8c060");
      const lotus = (cx, cy) => { let g = ""; for (let k = 0; k < 3; k++) { const a = (-90 + (k - 1) * 40) * Math.PI / 180; g += `<ellipse cx="${fx(cx + 5 * Math.cos(a))}" cy="${fx(cy + 5 * Math.sin(a))}" rx="2.6" ry="5" transform="rotate(${(k - 1) * 40} ${fx(cx + 5 * Math.cos(a))} ${fx(cy + 5 * Math.sin(a))})" fill="#e8c060"/>`; } return g; };
      const n = Math.max(2, Math.round((W - 120) / 100));
      for (let k = 0; k <= n; k++) { const x = 60 + (W - 120) * k / n; o += lotus(x, 34) + lotus(x, H - 26); }
      o += liner ? liner(M, "#fbf6ea", 14, 14) : R_(M - 14, M - 14, cw + 28, ch + 28, 14, "#fbf6ea");
    } else if (pack === "italian") {   // a lemon-yellow majolica platter: a blue line, little lemons round the rim
      M = 54; W = cw + 2 * M; H = ch + 2 * M;
      o = R_(4, 4, W - 8, H - 8, 40, "#f2d488", FW) + R_(16, 16, W - 32, H - 32, 30, "none", 4, "#5b84b8");
      const lem = (cx, cy) => `<ellipse cx="${fx(cx)}" cy="${fx(cy)}" rx="7" ry="5" fill="#ffd23a" stroke="${O}" stroke-width="2.4"/><ellipse cx="${fx(cx + 6)}" cy="${fx(cy - 5)}" rx="4" ry="2" transform="rotate(-30 ${fx(cx + 6)} ${fx(cy - 5)})" fill="#7cb862"/>`;
      const n = Math.max(2, Math.round((W - 120) / 100));
      for (let k = 0; k <= n; k++) { const x = 60 + (W - 120) * k / n; o += lem(x, 32) + lem(x, H - 30); }
      o += liner ? liner(M, "#fffaf3", 14, 16) : R_(M - 14, M - 14, cw + 28, ch + 28, 16, "#fffaf3") + R_(M - 6, M - 6, cw + 12, ch + 12, 8, "none", 3, "#8fb8d8", ' stroke-dasharray="10 9"');
    } else if (pack === "dessert") {   // a mint bakery box with a paper doily, little sprinkles round the rim
      M = 54; W = cw + 2 * M; H = ch + 2 * M;
      o = R_(4, 4, W - 8, H - 8, 30, "#9fd6c2", FW) + R_(16, 16, W - 32, H - 32, 22, "none", 4, "#c4e8da");
      const cols = ["#f6b8c4", "#ffd466", "#fffaf3", "#8fb8d8"], n = Math.max(3, Math.round((W - 100) / 44));
      for (let k = 0; k <= n; k++) { const x = 50 + (W - 100) * k / n, c = cols[k % 4]; o += R_(x - 6, 30 - 2.5 + (k % 2) * 2, 12, 5, 2.5, c, 0, O, ` transform="rotate(${k % 2 ? 30 : -30} ${fx(x)} 30)"`) + R_(x - 6, H - 30 - 2.5 - (k % 2) * 2, 12, 5, 2.5, cols[(k + 2) % 4], 0, O, ` transform="rotate(${k % 2 ? -30 : 30} ${fx(x)} ${fx(H - 30)})"`); }
      o += liner ? liner(M, "#fffaf3", 16, 8) : `<path d="${scallop(M - 16, M - 16, W - M + 16, H - M + 16, 30)}" fill="#fffaf3" stroke="${O}" stroke-width="4.5"/>`;
    } else if (pack === "picnic") {   // a wicker basket lined with a cloth
      M = 60; W = cw + 2 * M; H = ch + 2 * M;
      o = R_(4, 4, W - 8, H - 8, 38, "#dcab6a", FW) + R_(16, 16, W - 32, H - 32, 28, "none", 6, "#bf8a47", ' stroke-dasharray="20 13"');
      o += R_(28, 28, W - 56, H - 56, 20, "none", 6, "#bf8a47", ' stroke-dasharray="20 13" stroke-dashoffset="16"');
      o += liner ? liner(M, "#fffaf3", 16, 14) : R_(M - 16, M - 16, cw + 32, ch + 32, 14, "#fffaf3") + R_(M - 7, M - 7, cw + 14, ch + 14, 7, "none", 3, "#9bd583", ' stroke-dasharray="10 9"');
    } else {   // breakfast: a wooden tray with a linen napkin
      M = 58; W = cw + 2 * M; H = ch + 2 * M;
      o = R_(4, 4, W - 8, H - 8, 34, "#e8b77e", FW) + R_(17, 17, W - 34, H - 34, 24, "none", 4, "#c99560");
      for (const x of [23, W - 23 - 15]) o += R_(x, H / 2 - 46, 15, 92, 7.5, "#c99560", 0);
      o += liner ? liner(M, "#fffaf3", 14, 10) : R_(M - 14, M - 14, cw + 28, ch + 28, 10, "#fffaf3") + R_(M - 5, M - 5, cw + 10, ch + 10, 5, "none", 3, "#9cc9ea", ' stroke-dasharray="10 9"');
    }
    return { inner: `<g stroke-linejoin="round" stroke-linecap="round">${o}</g>`, gx: M, gy: M, w: W, h: H };
  }
  // the liner under an odd-shaped box's cells: each cell's square, widened by `pad` where it faces outside, joined into
  // one shape with one outline (drawn twice: the outline, then the fill over its inner half)
  function cellLiner(b) {
    const has = (x, y) => b.cells.has(x + "," + y);
    return (M, fill, pad) => {
      let rs = "";
      for (const k of b.cells) {
        const [x, y] = k.split(",").map(Number);
        const l = has(x - 1, y) ? 0 : pad, t = has(x, y - 1) ? 0 : pad, r = has(x + 1, y) ? 0 : pad, d = has(x, y + 1) ? 0 : pad;
        rs += `<rect x="${M + x * 100 - l}" y="${M + y * 100 - t}" width="${100 + l + r}" height="${100 + t + d}"/>`;
      }
      const grow = rs.replace(/<rect x="([\d.-]+)" y="([\d.-]+)" width="([\d.]+)" height="([\d.]+)"\/>/g, (m, x, y, w, h) => `<rect x="${+x - 0.6}" y="${+y - 0.6}" width="${+w + 1.2}" height="${+h + 1.2}"/>`);
      return `<g fill="${O}" stroke="${O}" stroke-width="9" stroke-linejoin="round">${rs}</g><g fill="${fill}">${grow}</g>`;
    };
  }
  // the lunch tin's utensils: "a" a spoon and a pair of chopsticks laid side by side, "b" none (Jaime to pick)
  let UTENSILS = "a";
  const isRect = (b) => b.cells.size === b.w * b.h && new Set(b.region.values()).size === 1;
  function frameOf(level) {
    const b = level.box, pk = THEMES[level.pack] ? level.pack : "bento";
    // (the lunch tin is always drawn here, so its utensils follow UTENSILS)
    const F = isRect(b) && pk !== "kbbq" && FRAMES[pk] && FRAMES[pk][b.w + "x" + b.h];
    if (F) return { inner: F.inner, vb: F.vb, gx: F.gx, gy: F.gy, w: F.vb[2], h: F.vb[3], file: true };
    const A = frameArt(pk, b.w, b.h, isRect(b) ? null : cellLiner(b));
    return Object.assign(A, { vb: [0, 0, A.w, A.h] });
  }
  // where the grid sits in the box picture, in 100 units a cell: the whole picture's box, with the grid at (0, 0)
  function boxGeom(level) { const F = frameOf(level); return { x: -F.gx, y: -F.gy, w: F.w, h: F.h }; }
  function box(level, opts) {
    opts = opts || {};
    const b = level.box, F = frameOf(level), T = THEMES[level.pack] || THEMES.bento;
    const tag = uid("_x"), inner = F.inner.replace(/(\bid="|url\(#|href="#)([\w-]+)/g, (m, a, c) => a + c + tag);
    // compartment walls: a little ridge in the frame colour along every edge between two compartments
    let walls = "", dots = "";
    for (const k of b.cells) {
      const [x, y] = k.split(",").map(Number), g = b.region.get(k);
      if (b.cells.has((x + 1) + "," + y) && b.region.get((x + 1) + "," + y) !== g) walls += `M${x * 100 + 100} ${y * 100 + 4}v92`;
      if (b.cells.has(x + "," + (y + 1)) && b.region.get(x + "," + (y + 1)) !== g) walls += `M${x * 100 + 4} ${y * 100 + 100}h92`;
      // a gentle dashed grid between neighbouring squares, so it's always clear which squares a food covers
      if (opts.grid !== false) {
        if (b.cells.has((x + 1) + "," + y) && b.region.get((x + 1) + "," + y) === g) dots += `M${x * 100 + 100} ${y * 100 + 6}v88`;
        if (b.cells.has(x + "," + (y + 1)) && b.region.get(x + "," + (y + 1)) === g) dots += `M${x * 100 + 6} ${y * 100 + 100}h88`;
      }
    }
    let foods = "";
    for (const p of opts.pieces || []) {
      const t = PZ.turned(p.fp, p.r);
      foods += piece(p.food, p.fp, p.r, "bx-food").replace("<svg ", `<svg x="${p.x * 100}" y="${p.y * 100}" width="${t.w * 100}" height="${t.h * 100}" `);
    }
    return `<svg class="${opts.cls || "box-art"}" viewBox="${-F.gx} ${-F.gy} ${F.w} ${F.h}" xmlns="http://www.w3.org/2000/svg" overflow="visible" aria-hidden="true">` +
      `<g transform="translate(${-F.gx - F.vb[0]} ${-F.gy - F.vb[1]})">${inner}</g>` +
      (dots ? `<path d="${dots}" fill="none" stroke="${T.rimDeep}" stroke-width="3.5" stroke-dasharray="11 9" stroke-dashoffset="-4" stroke-linecap="round" opacity=".38"/>` : "") +
      (walls ? `<path d="${walls}" stroke="${O}" stroke-width="15" stroke-linecap="round" fill="none"/><path d="${walls}" stroke="${T.rim}" stroke-width="7" stroke-linecap="round" fill="none"/>` : "") +
      foods + `</svg>`;
  }

  // ---------------- the page ----------------
  // a little onigiri for the title plate (it bobs in the plate's corner)
  const ONI = `<path d="M20 5.5 C25 5.5 34.5 22 34.5 28 C34.5 33 30 35 20 35 C10 35 5.5 33 5.5 28 C5.5 22 15 5.5 20 5.5 Z" fill="#fffaf3" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>` +
    `<path d="M12.5 26 H27.5 V35 H12.5 Z" fill="#4f6b4a" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>` +
    `<ellipse cx="15" cy="21.5" rx="1.6" ry="2.3" fill="${O}"/><ellipse cx="25" cy="21.5" rx="1.6" ry="2.3" fill="${O}"/><ellipse cx="12" cy="24.5" rx="2.4" ry="1.5" fill="#ffb0c0"/><ellipse cx="28" cy="24.5" rx="2.4" ry="1.5" fill="#ffb0c0"/>` +
    `<path d="M18.5 23.5 Q20 25 21.5 23.5" fill="none" stroke="${O}" stroke-width="1.6" stroke-linecap="round"/>`;
  const ornament = () => `<svg viewBox="0 0 40 40" aria-hidden="true"><g class="orn-bob">${ONI}</g></svg>`;
  const favicon = () => "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40">` +
    `<rect x="3" y="7" width="34" height="27" rx="5" fill="#e9846f" stroke="${O}" stroke-width="2.6"/><rect x="7.5" y="11.5" width="11" height="18" rx="2" fill="#fffaf3" stroke="${O}" stroke-width="2"/>` +
    `<rect x="21.5" y="11.5" width="11" height="8" rx="2" fill="#ffd45e" stroke="${O}" stroke-width="2"/><rect x="21.5" y="21.5" width="11" height="8" rx="2" fill="#9bd583" stroke="${O}" stroke-width="2"/></svg>`);

  // the kitchen wall: warm butter paper with a scatter of tiny flat sprigs and rice grains, and a honey shelf near the top
  // (no stripes, no gingham). The pattern is hard-edged and very soft so the board reads clearly over it.
  function wall() {
    const p = uid("bw");
    return `<svg class="wall-art" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs>` +
      `<pattern id="${p}" width="120" height="120" patternUnits="userSpaceOnUse">` +
      `<g fill="#f3dcb6"><ellipse cx="18" cy="22" rx="5" ry="3" transform="rotate(-30 18 22)"/><ellipse cx="78" cy="14" rx="5" ry="3" transform="rotate(40 78 14)"/>` +
      `<ellipse cx="52" cy="70" rx="5" ry="3" transform="rotate(15 52 70)"/><ellipse cx="104" cy="94" rx="5" ry="3" transform="rotate(-50 104 94)"/><ellipse cx="14" cy="98" rx="5" ry="3" transform="rotate(70 14 98)"/></g>` +
      `<g fill="#e6d3a6"><path d="M92 48 c4 -7 12 -7 13 -1 c-5 2 -9 3 -13 1Z"/><path d="M30 52 c-4 -7 -12 -7 -13 -1 c5 2 9 3 13 1Z"/><path d="M64 108 c3 -6 10 -6 11 -1 c-4 2 -8 3 -11 1Z"/></g>` +
      `</pattern></defs><rect width="100%" height="100%" fill="#fcefd9"/><rect width="100%" height="100%" fill="url(#${p})"/></svg>`;
  }

  // the soft patch under a food in the box: the squares it covers, tinted, with a dashed edge (drawn before the food)
  function bed(fp, r, pack) {
    const t = PZ.turned(fp, r), T = THEMES[pack] || THEMES.bento, has = new Set(t.cells.map((c) => c.join(","))), I = 7, S = 100 - 2 * I;
    let d = "";
    for (const [x, y] of t.cells) {
      d += `<rect x="${x * 100 + I}" y="${y * 100 + I}" width="${S}" height="${S}" rx="18"/>`;
      if (has.has((x + 1) + "," + y)) d += `<rect x="${x * 100 + 50}" y="${y * 100 + I}" width="100" height="${S}"/>`;
      if (has.has(x + "," + (y + 1))) d += `<rect x="${x * 100 + I}" y="${y * 100 + 50}" width="${S}" height="100"/>`;
      if (has.has((x + 1) + "," + y) && has.has(x + "," + (y + 1)) && has.has((x + 1) + "," + (y + 1))) d += `<rect x="${x * 100 + 50}" y="${y * 100 + 50}" width="100" height="100"/>`;
    }
    return `<svg viewBox="0 0 ${t.w * 100} ${t.h * 100}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><g fill="${T.rimDeep}" stroke="${T.rimDeep}" stroke-width="5" opacity=".2">${d}</g></svg>`;
  }
  return { O, THEMES, FOODS, piece, box, boxGeom, bed, setUtensils: (v) => { UTENSILS = v; }, foodsFor, foodName, loadFoods, hasArt, ornament, favicon, wall, uid, ONI };
})();
