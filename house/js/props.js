/* The house prop collection (2026-12-27, Jaime: "definitely, we should start the shared prop collection").
 * ONE canonical, best-quality drawing per common item (strawberries, teacups, cookies, gems, ferns, books...), so the
 * same thing looks the same in every room and game. New art for a common item goes here, not into one room or game.
 * Seeded from the best drawing of each item already in the repo (each entry names its source). Adoption comes later,
 * one room or game at a time, with smoke on each; nothing is swapped over by this file being here.
 *
 * Style (REFINED.md): flat fills, the one house outline #7a4e32, 2-3 flat tones per surface (light upper-left),
 * inner detail in a darker tone with no outline colour, no gradients, blur or glows, no faces on objects,
 * no circle-blob foliage, never pure white.
 *
 * Every prop is drawn in its own 40 x 40 box: x from -20 to 20, standing on its base point (0, 0) and rising to
 * y = -40 (flat things like a cookie or a gem lie on the same box). size = the box's width on screen.
 *   HOUSE_PROPS.svg(name, { x, y, size, variant, line })  -> an SVG <g> string, base point at (x, y)
 *   HOUSE_PROPS.svgDoc(name, opts)                       -> a whole <svg> document string (for <img>, CSS, canvas)
 *   HOUSE_PROPS.image(name, opts)                         -> a cached Image of it, for canvas games:
 *                                                            ctx.drawImage(img, x - size / 2, y - size, size, size)
 *                                                            (img.complete tells you it has loaded; HOUSE_PROPS.ready(list) waits)
 *   HOUSE_PROPS.names()                                   -> every prop name; HOUSE_PROPS.info(name) -> { variants, about, source }
 * variant: 0.. picks a colour or kind (each prop lists how many it has; out of range wraps round).
 * line: the outline width in box units (default: each prop's own, about 1.6 at size 40).
 * night: true draws the night colouring (the spooky / after-dark version, matching the game it came from). Props
 *   with no night colouring of their own draw the same by day and night.
 * palette: { key: colour } overrides any of a prop's named colours (each prop's pal lists its keys), e.g. a sofa in
 *   a room's own fabric: HOUSE_PROPS.svg("sofa", { palette: { cloth: "#8fb8d8" } }).
 * Shared by every game: keep it free of page logic. */
(function () {
  "use strict";
  const O = "#7a4e32";
  const REG = {};
  const f2 = (n) => Math.round(n * 100) / 100;

  // the shared colours, from REFINED.md and the house cast palette
  const P = {
    O, paper: "#f5ecd6", linen: "#efe4cc", gleam: "#fffaf0", cream: "#f4e6cf", shadow: "#5a3e2a",
    oak: ["#c48e58", "#a8743f", "#d8a874"], walnut: ["#8a5a3a", "#74482d", "#9e6c48"],
    brass: ["#c9a050", "#a8823a", "#e0bd72"], copper: "#b87048", iron: "#4a4a48",
    green: { deep: "#4f7a45", mid: "#6e9a52", light: "#97b872", olive: "#8a9a4a", fern: "#5d8a50" },
    terracotta: ["#c9774f", "#a95f3c", "#dd9670"],
    poppy: "#d9574a", marigold: "#e8a33a", plum: "#8a5a7a", cornflower: "#8fb8d8",
  };
  // stroke attributes in box units: ol(w) for an outlined shape, ink(colour, w) for a no-outline inner line
  const ol = (w) => `stroke="${O}" stroke-width="${f2(w)}" stroke-linejoin="round" stroke-linecap="round"`;
  const ink = (c, w) => `fill="none" stroke="${c}" stroke-width="${f2(w)}" stroke-linecap="round" stroke-linejoin="round"`;

  // add a prop: def = { variants, about, source, line, pal, draw(v, k) } where k = { P, O, ol, ink, f2, line, night, c }:
  // pal = { day: { key: colour }, night: { ... } } (optional): k.c is the day or night set with opts.palette laid over it.
  // k.ol(w) = outline attributes of width w (default: the prop's line), k.ink(colour, w) = a no-outline inner line
  // and draw returns the SVG inside the 40 x 40 box (base point 0,0, rising to y = -40)
  function add(name, def) { REG[name] = Object.assign({ variants: 1, line: 1.6, about: "", source: "" }, def); }

  function inner(name, o = {}) {
    const d = REG[name];
    if (!d) return "";
    const v = ((o.variant | 0) % d.variants + d.variants) % d.variants;
    const line = o.line || d.line;
    const night = !!o.night, pal = d.pal || {};
    const c = Object.assign({}, pal.day, night ? pal.night : null, o.palette);
    return d.draw(v, { P, O, f2, line, night, c, ol: (w) => ol(w == null ? line : w), ink });
  }
  function svg(name, o = {}) {
    const s = (o.size || 40) / 40;
    return `<g transform="translate(${f2(o.x || 0)} ${f2(o.y || 0)}) scale(${f2(s)})">${inner(name, o)}</g>`;
  }
  function svgDoc(name, o = {}) {
    const size = o.size || 40;
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="-20 -40 40 40" overflow="visible">${inner(name, o)}</svg>`;
  }
  const cache = {};
  function image(name, o = {}) {
    const size = o.size || 40, dpr = Math.min(3, o.dpr || (typeof devicePixelRatio === "number" ? devicePixelRatio : 1) || 1);
    const k = `${name}|${o.variant | 0}|${size}|${dpr}|${o.line || ""}|${o.night ? 1 : 0}|${o.palette ? JSON.stringify(o.palette) : ""}`;
    if (cache[k]) return cache[k];
    const img = new Image(size, size);
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svgDoc(name, Object.assign({}, o, { size: size * dpr })));
    return (cache[k] = img);
  }
  function ready(list) {   // [[name, opts], ...] -> a promise when all their images have loaded
    return Promise.all(list.map(([n, o]) => { const img = image(n, o); return img.complete ? 0 : new Promise((r) => { img.onload = img.onerror = r; }); }));
  }

  window.HOUSE_PROPS = {
    add, svg, svgDoc, image, ready, P,
    names: () => Object.keys(REG),
    info: (n) => REG[n] && { variants: REG[n].variants, about: REG[n].about, source: REG[n].source, night: !!(REG[n].pal && REG[n].pal.night) || !!REG[n].night, pal: REG[n].pal },
  };
})();

/* ================================ the props ================================ */

/* ---------- group S: the seasons outdoors (pumpkin, tulips, sunflower, wildflowers, leaf-pile) ----------
 * Drawn for the town's seasons (arcade/js/town-season.js, 2026-12-27) from the approved season mock-ups: autumn's
 * pumpkins and leaf piles, spring's tulip clumps, summer's sunflowers and wildflower tufts. Each stands on its base
 * point like every prop; they are small lawn things, so the outline is a touch finer than the indoor props'. */
(function () {
  "use strict";
  const H = window.HOUSE_PROPS, O = H.P.O;
  const S1 = (w) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const at = (k, inner) => `<g transform="scale(${k})">${inner}</g>`;
  const mapleLeaf = (x, y, r, c, k = 1) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})"><path d="M0,-5 L1.4,-2.2 L4.4,-3 L3.2,0 L5,1.6 L1.4,2 L0,4.6 L-1.4,2 L-5,1.6 L-3.2,0 L-4.4,-3 L-1.4,-2.2Z" fill="${c}" ${S1(.8)}/><path d="M0,4.6 V7" stroke="#8a5a3a" stroke-width=".9"/></g>`;
  H.add("pumpkin", {
    variants: 2, about: "a round pumpkin with deep ribs, a curly stem and a leaf (orange, or a paler butter pumpkin)", source: "the town seasons mock-up",
    draw(v) {
      const c = v ? ["#f2b45a", "#d99436", "#f8cf88"] : ["#e8893a", "#c96a26", "#f6b06a"];
      return at(1.9, `<ellipse cx="0" cy=".6" rx="9" ry="1.6" fill="#9a8a50" opacity=".45"/>
    <path d="M0,-11 C-5,-12 -10,-9 -10,-4.5 C-10,0 -5,1.4 0,1 C5,1.4 10,0 10,-4.5 C10,-9 5,-12 0,-11Z" fill="${c[0]}" ${S1(1.3)}/>
    <path d="M-4.5,-10.6 C-6.5,-7 -6.5,-2 -4.5,1 M4.5,-10.6 C6.5,-7 6.5,-2 4.5,1" fill="none" stroke="${c[1]}" stroke-width="1.2"/>
    <path d="M-8,-7.5 C-8.6,-6 -8.6,-4 -8,-2.6" fill="none" stroke="${c[2]}" stroke-width="1.2" stroke-linecap="round"/>
    <path d="M-1,-11 C-1,-14 0,-15.5 2,-16 L2.6,-14.6 C1.4,-14 1.1,-13 1.2,-11Z" fill="#7d8f55" ${S1(1)}/>
    <path d="M1.6,-13.4 C4,-15 6.5,-14 7,-12 C5,-11.4 3,-12 1.6,-13.4Z" fill="#7d8f55" ${S1(.8)}/>`);
    },
  });
  H.add("tulips", {
    variants: 3, about: "a clump of three tulips with two long leaves (red, rose, or golden), the middle one cream", source: "the town seasons mock-up",
    draw(v) {
      const c = ["#d9574a", "#c98478", "#e8a33a"][v];
      return at(2.1, `<ellipse cx="0" cy=".4" rx="8.5" ry="1.6" fill="#97c97b"/>
    ${[[-5, -11, -8], [0, -15, 0], [5, -12, 8]].map(([a, b, r], i) => `<path d="M${a * .4},0 Q${a * .7},${b / 2} ${a},${b}" fill="none" stroke="#5d8a50" stroke-width="1.3"/>
      <path transform="translate(${a} ${b}) rotate(${r})" d="M-3,-1 C-3.4,-4 -3,-6.4 -2.6,-7.4 L-1.2,-5 L0,-7.8 L1.2,-5 L2.6,-7.4 C3,-6.4 3.4,-4 3,-1 C2,.8 -2,.8 -3,-1Z" fill="${i === 1 ? "#f2d0a8" : c}" ${S1(.8)}/>`).join("")}
    <path d="M-1,0 C-6,-2 -8,-6 -7,-9 C-4,-7 -2,-4 -1,0Z M1,0 C6,-2 8,-6 7,-9 C4,-7 2,-4 1,0Z" fill="#6e9a52" ${S1(.8)}/>`);
    },
  });
  H.add("sunflower", {
    variants: 1, about: "a tall sunflower: ten golden petals round a brown seed head, two leaves on its stem", source: "the town seasons mock-up",
    draw() {
      return at(1.8, `<path d="M0,0 V-16" stroke="${O}" stroke-width="3.4" stroke-linecap="round"/><path d="M0,0 V-16" stroke="#5d8a50" stroke-width="1.8"/>
    <path d="M0,-6 C-4,-9 -7,-7 -7,-5 C-4,-4 -2,-5 0,-6Z M0,-10 C4,-13 7,-11 7,-9 C4,-8 2,-9 0,-10Z" fill="#6e9a52" ${S1(.8)}/>
    ${Array.from({ length: 10 }, (_, i) => `<ellipse cx="0" cy="-4.4" rx="1.6" ry="2.8" transform="translate(0 -18) rotate(${i * 36})" fill="#e8b33a" ${S1(.6)}/>`).join("")}
    <circle cx="0" cy="-18" r="2.9" fill="#8a5a3a" ${S1(.7)}/><path d="M-1,-18.8 h.1 M1,-17.4 h.1 M.6,-19.6 h.1" stroke="#6a4430" stroke-width=".9" stroke-linecap="round"/>`);
    },
  });
  H.add("wildflowers", {
    variants: 3, about: "a low leafy tuft with three five-petal flowers, one of them cream (poppy red, marigold, or rose)", source: "the town seasons mock-up",
    draw(v) {
      const c = ["#d9574a", "#e8a33a", "#c98478"][v];
      return at(3, `<path d="M-6,0 C-6,-4 -3,-6 0,-5 C3,-6 6,-4 6,0 Z" fill="#6e9a52" ${S1(.7)}/>
    ${[[-3, -6], [2.6, -7], [0, -3.6]].map(([a, b], i) => `<g transform="translate(${a} ${b})">${[0, 72, 144, 216, 288].map((r) => `<ellipse cx="0" cy="-1.6" rx="1.2" ry="1.6" transform="rotate(${r})" fill="${i === 1 ? "#fff3d6" : c}" ${S1(.45)}/>`).join("")}<circle r=".9" fill="#e8a33a"/></g>`).join("")}`);
    },
  });
  H.add("leaf-pile", {
    variants: 1, about: "a raked heap of autumn leaves with a few maple leaves lying on top", source: "the town seasons mock-up",
    draw() {
      return at(1.4, `<path d="M-14,1 C-13,-5 -6,-8 0,-8 C6,-8 13,-5 14,1 Z" fill="#d9823e" ${S1(1.2)}/>${mapleLeaf(-7, -4, -20, "#cc6648")}${mapleLeaf(1, -7, 15, "#e2b646")}${mapleLeaf(8, -3, 40, "#e8904a")}${mapleLeaf(-1, -2, 80, "#cc6648", .9)}`);
    },
  });
})();

/* ---------- group A: fruit and sweets (strawberry, cherry, orange, cupcake, cookie, chocolate, cake-slice) ---------- */
(function () {
  "use strict";
  const H = window.HOUSE_PROPS, O = H.P.O, GLEAM = H.P.gleam;
  const f2 = (n) => Math.round(n * 100) / 100;
  const G = H.P.green;

  // shared little shapes, all in box units
  // a leaf from (0,0) to (0,-len), as wide as w, turned by a (degrees, 0 = up)
  const leafD = (len, w) => `M0,0 C${f2(w)},${f2(-len * .25)} ${f2(w * .85)},${f2(-len * .75)} 0,${f2(-len)} C${f2(-w * .85)},${f2(-len * .75)} ${f2(-w)},${f2(-len * .25)} 0,0Z`;
  // a crescent inside an ellipse: the outer arc runs along the ellipse from angle a1 to a2 (degrees, 0 = right, clockwise
  // on screen), the inner arc comes back bowed less, so the crescent is thickest in the middle (flat shade/light shapes)
  function crescent(cx, cy, rx, ry, a1, a2, k = 1.35) {
    const p = (a) => [cx + rx * Math.cos(a * Math.PI / 180), cy + ry * Math.sin(a * Math.PI / 180)];
    const [x1, y1] = p(a1), [x2, y2] = p(a2), big = (a2 - a1) > 180 ? 1 : 0;
    return `M${f2(x1)},${f2(y1)} A${f2(rx)},${f2(ry)} 0 ${big} 1 ${f2(x2)},${f2(y2)} A${f2(rx * k)},${f2(ry * k)} 0 0 0 ${f2(x1)},${f2(y1)}Z`;
  }
  // a gently lumpy closed shape round (cx, cy): rx/ry radii, amp = how lumpy, seed picks the lumps; smooth (quadratic midpoints)
  function blob(cx, cy, rx, ry, amp, seed = 1, n = 36) {
    const pts = [];
    for (let i = 0; i < n; i++) {
      const t = i / n * Math.PI * 2, r = 1 + amp * (Math.sin(t * 5 + seed) * .55 + Math.sin(t * 9 + seed * 2.3) * .3 + Math.sin(t * 3 + seed * .7) * .25);
      pts.push([cx + Math.cos(t) * rx * r, cy + Math.sin(t) * ry * r]);
    }
    const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    let m = mid(pts[n - 1], pts[0]), d = `M${f2(m[0])},${f2(m[1])}`;
    for (let i = 0; i < n; i++) { const q = mid(pts[i], pts[(i + 1) % n]); d += ` Q${f2(pts[i][0])},${f2(pts[i][1])} ${f2(q[0])},${f2(q[1])}`; }
    return d + "Z";
  }
  // a shape with thickness: copies of d stepped along (dx, dy) give the side; the union keeps one outline of width w
  function extrude(d, dx, dy, side, top, w, steps = 6) {
    let under = "", fills = "";
    for (let i = steps; i >= 0; i--) {
      const tr = `transform="translate(${f2(dx * i / steps)} ${f2(dy * i / steps)})"`;
      under += `<path d="${d}" ${tr} fill="${O}" stroke="${O}" stroke-width="${f2(w * 2)}" stroke-linejoin="round"/>`;
      if (i) fills += `<path d="${d}" ${tr} fill="${side}"/>`;
    }
    return under + fills + `<path d="${d}" fill="${top}" stroke="${O}" stroke-width="${f2(w)}" stroke-linejoin="round"/>`;
  }
  const teardrop = (x, y, s, a, c) => `<path d="M0,${f2(-1.15 * s)} C${f2(.95 * s)},${f2(-.15 * s)} ${f2(.7 * s)},${f2(.95 * s)} 0,${f2(.95 * s)} C${f2(-.7 * s)},${f2(.95 * s)} ${f2(-.95 * s)},${f2(-.15 * s)} 0,${f2(-1.15 * s)}Z" fill="${c}" transform="translate(${f2(x)} ${f2(y)}) rotate(${a})"/>`;

  // ======================= strawberry =======================
  // the berry with its tip at (0,0), about 28 wide and 38 tall to the stem's end. sw = stroke multiplier (for scaled use)
  const SBR = { c: "#c8453c", d: "#a3342f", l: "#dd6253", seed: "#ecd28a", seedD: "#d2a85e" };
  const SB_BODY = "M0,-1 C-8,-3 -14.5,-12 -14,-21 C-13.6,-27.5 -8,-30.5 0,-28.6 C8,-30.5 13.6,-27.5 14,-21 C14.5,-12 8,-3 0,-1Z";
  function calyx(k, sw, cy = -28.4) {
    const sep = [[-112, 10.5, 3.2, G.mid], [112, 10.5, 3.2, G.mid], [-64, 9.5, 3, G.fern], [64, 9.5, 3, G.fern], [-150, 8.5, 2.9, G.light], [150, 8.5, 2.9, G.light], [180, 7.5, 2.7, G.mid]];
    let s = "";
    for (const [a, len, w, c] of sep) s += `<g transform="translate(0 ${cy}) rotate(${a})"><path d="${leafD(len, w)}" fill="${c}" ${k.ol(1.15 * sw)}/><path d="M0,-1.5 L0,${f2(-len * .7)}" ${k.ink(G.deep, .7 * sw)}/></g>`;
    // the stem: green with the house outline, curving up and away, attached at the calyx's middle
    s += `<path d="M0,${cy} C0,${cy - 4} 1,${cy - 7.5} 3.4,${cy - 9.6}" fill="none" stroke="${O}" stroke-width="${f2(3.5 * sw)}" stroke-linecap="round"/>` +
      `<path d="M0,${cy} C0,${cy - 4} 1,${cy - 7.5} 3.4,${cy - 9.6}" fill="none" stroke="${G.olive}" stroke-width="${f2(1.6 * sw)}" stroke-linecap="round"/>` +
      `<ellipse cx="0" cy="${cy}" rx="${f2(3.2)}" ry="1.9" fill="${G.fern}" ${k.ol(1 * sw)}/>`;
    return s;
  }
  const SEEDS = [[-8, -22, -25], [0, -23.5, 0], [8, -22, 25], [-11, -15.5, -30], [-4, -16.5, -10], [4, -16.5, 10], [11, -15.5, 30], [-7, -9.5, -25], [0, -10.5, 0], [7, -9.5, 25], [-2.8, -4.6, -10], [3, -4.8, 12]];
  function strawberryArt(k, sw = 1) {
    let s = `<path d="${SB_BODY}" fill="${SBR.c}"/>` +
      // shade: the right side and the underside, away from the light
      `<path d="M14,-21 C14.5,-12 8,-3 0,-1 C5.5,-4.5 9.5,-11 10.4,-19.5 C10.6,-22 12,-23 14,-21Z" fill="${SBR.d}"/>` +
      // light: a soft band on the upper-left shoulder
      `<path d="M-12.2,-20 C-12,-24.5 -9,-27 -5,-27 C-8.4,-25.4 -10.4,-23 -10.6,-17.6 C-11.4,-18 -12.2,-18.8 -12.2,-20Z" fill="${SBR.l}"/>`;
    for (const [x, y, a] of SEEDS) s += teardrop(x, y, .95, a, x > 6 ? SBR.seedD : SBR.seed);
    s += `<path d="${SB_BODY}" fill="none" ${k.ol(1.6 * sw)}/>` + calyx(k, sw);
    return s;
  }
  // a strawberry cut in half from tip to top: the red rim, pale flesh, a cream heart and its fine threads
  function strawberryHalf(k) {
    const FLESH = "M0,-4 C-6,-5.6 -11.2,-12.6 -10.8,-20.4 C-10.5,-25.2 -6.4,-27.2 0,-26 C6.4,-27.2 10.5,-25.2 10.8,-20.4 C11.2,-12.6 6,-5.6 0,-4Z";
    const CORE = "M0,-9 C-2.6,-12 -4.2,-18 -3.4,-23.4 C-2.4,-25.4 2.4,-25.4 3.4,-23.4 C4.2,-18 2.6,-12 0,-9Z";
    let s = `<path d="${SB_BODY}" fill="${SBR.c}"/><path d="${FLESH}" fill="#e89a8a"/>` +
      `<path d="M10.8,-20.4 C11.2,-12.6 6,-5.6 0,-4 C4,-6.6 7.4,-12 8,-19 Z" fill="#d97f72"/>`;
    for (const [x1, y1, x2, y2] of [[-2.6, -14, -8, -13], [-3.2, -19, -9.4, -19.6], [-2.4, -23, -7.4, -25], [2.6, -14, 8, -13], [3.2, -19, 9.4, -19.6], [2.4, -23, 7.4, -25], [-1.4, -10.6, -4.4, -7.4], [1.4, -10.6, 4.4, -7.4]])
      s += `<path d="M${x1},${y1} L${x2},${y2}" ${k.ink("#f3cbbd", .8)}/>`;
    s += `<path d="${CORE}" fill="#f6dccf"/>`;
    for (const [x, y, a] of [[-12.4, -18, -80], [-10.4, -10, -55], [-5.6, -4.6, -30], [12.4, -18, 80], [10.4, -10, 55], [5.6, -4.6, 30]]) s += teardrop(x, y, .8, a, SBR.seed);
    s += `<path d="${SB_BODY}" fill="none" ${k.ol(1.6)}/>` + calyx(k, 1);
    return s;
  }
  H.add("strawberry", {
    variants: 2, line: 1.6,
    about: "a ripe strawberry: seeds, a leafy calyx and a stem (2: whole, cut in half)",
    source: "racer/js/treasures.js (the race strawberry) + arcade/js/room-bakery2.js (the cupcake topper), refined",
    draw(v, k) { return v ? strawberryHalf(k) : strawberryArt(k); },
  });

  // ======================= cherry =======================
  const CH = { c: "#b8363c", d: "#8e2630", l: "#d6564e" };
  // one cherry, round, a little wider than tall, its stem dimple at the top
  function cherryBall(k, x, y, r, sw = 1) {
    const B = `M${f2(x)},${f2(y - r * .82)} C${f2(x + r * .5)},${f2(y - r * 1.12)} ${f2(x + r * 1.06)},${f2(y - r * .7)} ${f2(x + r * 1.04)},${f2(y)} C${f2(x + r * 1.02)},${f2(y + r * .72)} ${f2(x + r * .5)},${f2(y + r)} ${f2(x)},${f2(y + r)} C${f2(x - r * .5)},${f2(y + r)} ${f2(x - r * 1.02)},${f2(y + r * .72)} ${f2(x - r * 1.04)},${f2(y)} C${f2(x - r * 1.06)},${f2(y - r * .7)} ${f2(x - r * .5)},${f2(y - r * 1.12)} ${f2(x)},${f2(y - r * .82)}Z`;
    return `<path d="${B}" fill="${CH.c}"/>` +
      `<path d="${crescent(x, y + r * .02, r * 1.02, r * .97, -20, 130, 1.3)}" fill="${CH.d}"/>` +
      `<path d="${crescent(x, y, r * .8, r * .78, 195, 250, 1.6)}" fill="${CH.l}"/>` +
      `<ellipse cx="${f2(x - r * .42)}" cy="${f2(y - r * .38)}" rx="${f2(r * .2)}" ry="${f2(r * .12)}" transform="rotate(-40 ${f2(x - r * .42)} ${f2(y - r * .38)})" fill="${GLEAM}" opacity=".8"/>` +
      `<path d="${B}" fill="none" ${k.ol(1.6 * sw)}/>` +
      `<path d="M${f2(x - r * .28)},${f2(y - r * .78)} Q${f2(x)},${f2(y - r * .6)} ${f2(x + r * .28)},${f2(y - r * .78)}" ${k.ink(CH.d, 1 * sw)}/>`;
  }
  // a stem: the house outline under a green line
  const stem = (d, sw = 1, c = G.olive) => `<path d="${d}" fill="none" stroke="${O}" stroke-width="${f2(3.3 * sw)}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${f2(1.5 * sw)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  function cherryPair(k) {
    const J = [2, -34];   // where the two stems join, the leaf grows from there
    return stem(`M-8.6,-16.4 C-7.6,-24 -3,-30 ${J[0]},${J[1]}`) + stem(`M8.8,-15.4 C8.4,-22 6,-29 ${J[0]},${J[1]}`) +
      `<g transform="translate(${J[0]} ${J[1]}) rotate(74)"><path d="${leafD(14, 5)}" fill="${G.mid}" ${k.ol(1.2)}/><path d="M0,0 C1.6,-4 2.6,-8 2.4,-12 C2.6,-8 1.6,-4 0,0Z M.9,-5 C-1.6,-6 -3.4,-8 -4.4,-10.4 M1.6,-9 C-.6,-10 -2,-11.6 -2.8,-13.2" ${k.ink(G.deep, .8)}/>` +
      `<path d="M0,-1 C3.6,-4 4.6,-9 3.6,-13.6 C3,-9.6 1.6,-5.4 0,-1Z" fill="${G.deep}" opacity=".55"/></g>` +
      `<path d="M${J[0] - 1.6},${J[1] + .6} l1.6,-2.4 l1.6,2.4Z" fill="${G.fern}" ${k.ol(1)}/>` +
      cherryBall(k, -8.6, -8.8, 8.2) + cherryBall(k, 8.8, -8, 8.2);
  }
  H.add("cherry", {
    variants: 1, line: 1.6,
    about: "a pair of glossy cherries on stems joined at the top, with a leaf",
    source: "racer/js/scenery-dessert.js (the glossy cherry) + cake-stacks/js/candle.js, refined",
    draw(v, k) { return cherryPair(k); },
  });

  // ======================= orange =======================
  const OR = { c: "#e0893a", d: "#c26f2b", l: "#eeab5e", pore: "#c9762f" };
  function orangeWhole(k) {
    const cx = 0, cy = -14.8, rx = 16, ry = 14.2;
    let s = `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${OR.c}"/>` +
      `<path d="${crescent(cx, cy, rx, ry, -40, 135, 1.32)}" fill="${OR.d}"/>` +
      `<path d="${crescent(cx, cy, rx * .86, ry * .86, 185, 262, 1.5)}" fill="${OR.l}"/>`;
    // the dimpled peel: little pits, darker on the shade side
    for (const [x, y] of [[-6, -22], [-1, -25], [5, -23], [-9, -14], [-3, -18], [3, -16], [9, -18], [-6, -8], [1, -10], [7, -10], [11, -9], [-1, -5], [5, -4.4], [-10, -20], [12, -14]])
      s += `<path d="M${x - .5},${y} l1,.35" ${k.ink(x > 6 || y > -8 ? "#a95a22" : OR.pore, .95)}/>`;
    s += `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" ${k.ol(1.6)}/>`;
    // the top: a little five-point star where the stem was, a short woody stem and one leaf on it
    s += stem("M0,-28.6 C.2,-30.4 .8,-31.6 2,-32.6", 1, "#8a6a3a") +
      `<g transform="translate(2 -32.6) rotate(72)"><path d="${leafD(14.6, 5.2)}" fill="${G.mid}" ${k.ol(1.2)}/>` +
      `<path d="M0,-1 C3.8,-4 4.8,-9.4 3.8,-14 C3.2,-9.8 1.6,-5.6 0,-1Z" fill="${G.deep}" opacity=".55"/><path d="M0,-1 L0,-12.4 M0,-5 L-3.2,-8 M0,-8.6 L-2.4,-11" ${k.ink(G.deep, .8)}/></g>` +
      `<path d="M-2.6,-28.6 L0,-29.8 L2.6,-28.6 L1.6,-27.4 L0,-28 L-1.6,-27.4Z" fill="${G.fern}" ${k.ol(.9)}/>`;
    return s;
  }
  // half an orange, cut face up, seen a little from above: peel, pith ring, juicy segments
  function orangeHalf(k) {
    const cy = -17, rx = 17, ry = 7.4;
    let s = `<path d="M-17,-17 C-17,-5 -9,0 0,0 C9,0 17,-5 17,-17Z" fill="${OR.c}"/>` +
      `<path d="M17,-17 C17,-5 9,0 0,0 C7,-2.4 12.6,-8 13.2,-17Z" fill="${OR.d}"/>` +
      `<path d="M-15.4,-15 C-15,-9 -11.6,-5.6 -8,-3.8 C-10.6,-6.4 -12.4,-10 -12.6,-15Z" fill="${OR.l}"/>`;
    for (const [x, y] of [[-10, -9], [-4, -6], [3, -5], [8, -10], [-1, -11], [11, -6]]) s += `<path d="M${x - .5},${y} l1,.35" ${k.ink(x > 6 ? "#a95a22" : OR.pore, .95)}/>`;
    s += `<path d="M-17,-17 C-17,-5 -9,0 0,0 C9,0 17,-5 17,-17" fill="none" ${k.ol(1.6)}/>` +
      `<ellipse cx="0" cy="${cy}" rx="${rx}" ry="${ry}" fill="${OR.c}" ${k.ol(1.6)}/>` +
      `<ellipse cx="0" cy="${cy}" rx="15.4" ry="6.5" fill="#f4e6cf"/>` +
      `<ellipse cx="0" cy="${cy}" rx="13.9" ry="5.7" fill="#eda04a"/>`;
    // ten segments, the upper-left ones catching the light
    const n = 10;
    for (let i = 0; i < n; i++) {
      const a0 = (i / n) * Math.PI * 2, a1 = ((i + 1) / n) * Math.PI * 2, am = (a0 + a1) / 2;
      const P = (a, r) => `${f2(Math.cos(a) * 13.2 * r)},${f2(cy + Math.sin(a) * 5.3 * r)}`;
      const lit = Math.cos(am) < .2 && Math.sin(am) < .4;
      s += `<path d="M${P(am, .18)} L${P(a0 + .1, .96)} Q${P(am, 1.08)} ${P(a1 - .1, .96)}Z" fill="${lit ? "#f4b964" : "#e69440"}"/>`;
      s += `<path d="M${P(am, .45)} L${P(am, .78)}" ${k.ink(lit ? "#f8cd86" : "#f0aa56", .8)}/>`;
    }
    s += `<ellipse cx="0" cy="${cy}" rx="2.2" ry="1" fill="#f4e6cf"/>`;
    return s;
  }
  H.add("orange", {
    variants: 2, line: 1.6,
    about: "an orange with a dimpled peel, a stem and a leaf (2: whole, cut in half showing its segments)",
    source: "arcade/js/room-conservatory.js (the citrus tree and bowl of oranges), redrawn bigger with peel, stem and leaf",
    draw(v, k) { return v ? orangeHalf(k) : orangeWhole(k); },
  });

  // ======================= cupcake =======================
  // ported from bakery2's refined cupcake (liner, three-tier frosting swirl, topper), scaled into the box
  const CUPS = [
    { l: { c: "#c98478", d: "#ad6a5f" }, f: { c: "#f2e6c8", d: "#d8c8a0" }, top: "cherry", spr: 0 },          // madder liner, vanilla swirl, a cherry
    { l: { c: "#8a5a3a", d: "#6e4630" }, f: { c: "#8a5a3a", d: "#6a4430", hi: "#b07a52" }, top: "none", spr: 1 }, // walnut liner, chocolate swirl, sprinkles
    { l: { c: "#a3b58e", d: "#8a9c76" }, f: { c: "#e2a69a", d: "#c98478" }, top: "strawberry", spr: 0 },     // sage liner, strawberry swirl, a strawberry
  ];
  function cupcake(v, k) {
    const C = CUPS[v], s = .545, W = (w) => k.ol(w / s), l = C.l, f = C.f, hiC = f.hi || GLEAM;
    let pl = "";
    for (let i = 0; i < 6; i++) {
      const t0 = -23 + i * 46 / 6, t1 = t0 + 46 / 6, b0 = -19 + i * 38 / 6, b1 = b0 + 38 / 6;
      if (i % 2) pl += `<path d="M${f2(t0)},-23.5 L${f2(t1)},-23.5 L${f2(b1)},-.5 L${f2(b0)},-.5Z" fill="${l.d}" opacity=".55"/>`;
    }
    let g = `<path d="M-19,0 L-23,-24 H23 L19,0Z" fill="${l.c}"/>${pl}` +
      `<path d="M-14.7,-1 L-17.3,-23 M-8.3,-1 L-9.7,-23 M-2,-1 L-2.2,-23 M4.3,-1 L4.9,-23 M10.6,-1 L12.3,-23" ${k.ink(l.d, 1.5)} opacity=".8"/>` +
      `<path d="M10,-23.4 H22.6 L18.8,-.6 H8.8Z" fill="#3a2a1a" opacity=".12"/>` +
      `<path d="M-19,0 L-23,-24 H23 L19,0Z" fill="none" ${W(1.6)}/>`;
    const hi = `${k.ink(hiC, 2.2)} opacity=".7"`, sh = (d) => `<path d="${d}" fill="${f.d}" opacity=".8"/>`;
    // three tiers of the swirl, bottom first, each with its shade underside and a light stroke on the left
    g += `<path d="M-26,-24 C-30,-34 -20,-38 -14,-36 C-12,-42 12,-42 14,-36 C20,-38 30,-34 26,-24Z" fill="${f.c}"/>` + sh("M-26,-24 C-27,-28 -25,-30 -22,-30 C-10,-27 10,-27 22,-30 C25,-30 27,-28 26,-24Z") +
      sh("M26,-24 C30,-34 20,-38 16,-36.5 C22,-34 23,-29 20,-25Z") +
      `<path d="M-21,-33 C-18,-36 -15,-36 -13,-35" ${hi}/><path d="M-26,-24 C-30,-34 -20,-38 -14,-36 C-12,-42 12,-42 14,-36 C20,-38 30,-34 26,-24Z" fill="none" ${W(1.6)}/>` +
      `<path d="M-19,-36 C-22,-45 -12,-49 -6,-46 C-2,-51 8,-50 10,-45 C18,-47 22,-40 18,-35 C8,-37 -8,-37 -19,-36Z" fill="${f.c}"/>` + sh("M-19,-36 C-20,-39 -18,-41 -15,-40 C-5,-38 7,-38 16,-40 C19,-40 19,-37 18,-35 C8,-37 -8,-37 -19,-36Z") +
      `<path d="M-15,-43 C-12,-46 -9,-46 -7,-45" ${hi}/><path d="M-19,-36 C-22,-45 -12,-49 -6,-46 C-2,-51 8,-50 10,-45 C18,-47 22,-40 18,-35" fill="none" ${W(1.6)}/>` +
      `<path d="M-10,-46 C-12,-55 -2,-60 2,-56 C8,-58 12,-52 9,-46 C3,-47 -4,-47 -10,-46Z" fill="${f.c}"/>` + sh("M-10,-46 C-10,-48 -8,-50 -6,-49 C-1,-48 4,-48 7,-49 C9,-49 9,-47 9,-46 C3,-47 -4,-47 -10,-46Z") +
      `<path d="M-6,-53 C-4,-55 -2,-55 -1,-54" ${hi}/><path d="M2,-56 C4,-60 1,-63 -1,-62" fill="none" ${W(1.4)}/><path d="M-10,-46 C-12,-55 -2,-60 2,-56 C8,-58 12,-52 9,-46" fill="none" ${W(1.6)}/>`;
    if (C.spr) {
      const SP = [[-14, -30, 20], [10, -33, 140], [-2, -40, 70], [15, -42, 30], [-12, -45, 110], [4, -50, 160], [-20, -35, 60], [20, -31, 100], [2, -31, 10], [-6, -53, 40]];
      const SC = ["#e8a33a", "#8fb8d8", "#d9574a", "#efe4cc", "#97b872", "#c98478"];
      SP.forEach(([x, y, a], i) => { g += `<path d="M${x - 2.6},${y} H${x + 2.6}" stroke="${SC[i % SC.length]}" stroke-width="2.6" stroke-linecap="round" transform="rotate(${a} ${x} ${y})"/>`; });
    }
    let out = `<g transform="scale(${s})">${g}</g>`;
    if (C.top === "cherry") out += stem("M0,-33.6 C.4,-36 2,-37.6 4.4,-38.4", .8) + cherryBall(k, 0, -30.6, 3.6, .8);
    if (C.top === "strawberry") out += `<g transform="translate(0 -28.4) scale(.3)">${strawberryArt(k, 1 / .3 * .72)}</g>`;
    return out;
  }
  H.add("cupcake", {
    variants: 3, line: 1.6,
    about: "a cupcake in a pleated liner with a three-tier frosting swirl (3: vanilla + cherry, chocolate + sprinkles, strawberry + strawberry)",
    source: "arcade/js/room-bakery2.js (the refined cupcake parts), scaled into the box",
    draw(v, k) { return cupcake(v, k); },
  });

  // ======================= cookie =======================
  // seen from 3/4 above: a slightly lumpy round with real thickness, base on the line
  const CK = [
    { top: "#dfa260", side: "#b67a3e", light: "#ebbb7c", seed: 2 },   // chocolate chip
    { top: "#e8c28a", side: "#c49a5e", light: "#f2d4a2", seed: 5 },   // iced sugar cookie
    { top: "#ecc994", side: "#c9a066", light: "#f5dcb0", seed: 8 },   // jam swirl shortbread
  ];
  function cookie(v, k) {
    const c = CK[v], cy = -15.5, rx = 17.6, ry = 10.6, d = blob(0, cy, rx, ry, v === 2 ? 0 : .035, c.seed);
    const scal = () => { // a scalloped round (the shortbread's fluted edge)
      let p = ""; const n = 14;
      for (let i = 0; i <= n * 4; i++) { const t = i / (n * 4) * Math.PI * 2, r = 1 - .045 * Math.abs(Math.sin(t * n / 2 * 2)); p += (i ? " L" : "M") + f2(Math.cos(t) * rx * r) + "," + f2(cy + Math.sin(t) * ry * r); }
      return p + "Z";
    };
    const D = v === 2 ? scal() : d;
    let s = extrude(D, 0, 4.6, c.side, c.top, 1.6, 8);
    // a light rim on the upper-left of the top
    s += `<path d="${crescent(0, cy, rx * .9, ry * .84, 175, 260, 1.45)}" fill="${c.light}"/>`;
    if (v === 0) {
      // chunky chocolate chips, squashed by the view, and a few baked cracks
      s += `<path d="M-9,-19 C-6,-17.6 -4,-17.8 -2,-19.4 M4,-11 C6.4,-10 8.4,-10.4 10,-12" ${k.ink(c.side, 1)}/>`;
      for (const [x, y, a, sc] of [[-10, -14, 10, 1], [-3, -21, -20, .9], [5, -18, 30, 1.05], [11, -15, -10, .85], [-4, -10.4, 15, .95], [3, -12.6, -35, .8], [-13, -18.6, 40, .7], [9, -21.6, 5, .75], [13, -10.6, 20, .7], [-9.6, -8.6, -15, .7]])
        s += `<path d="M-2.6,1 Q-2.4,-2.2 0,-2.6 Q2.6,-2.2 2.6,1 Q0,2.2 -2.6,1Z" fill="#5a3e2a" transform="translate(${x} ${y}) rotate(${a}) scale(${sc} ${f2(sc * .78)})"/>` +
          `<path d="M-1.4,-.8 Q-.6,-1.8 .6,-1.8" ${k.ink("#7a5440", .7)} transform="translate(${x} ${y}) rotate(${a}) scale(${sc} ${f2(sc * .78)})"/>`;
    } else if (v === 1) {
      // smooth icing flooded nearly to the edge, a piped cream bead border round it and sprinkle sticks in the middle
      const ic = blob(0, cy - .3, rx * .9, ry * .86, .02, 3);
      s += `<path d="${ic}" fill="#e2a69a" stroke="#c98478" stroke-width="1" stroke-linejoin="round"/>` +
        `<path d="${crescent(0, cy - .3, rx * .8, ry * .74, 180, 255, 1.5)}" fill="#ecbcb0"/>` +
        `<path d="${crescent(0, cy - .3, rx * .86, ry * .82, 10, 120, 1.25)}" fill="#d4948a"/>`;
      let pp = "";
      for (let i = 0; i < 18; i++) { const t0 = i / 18 * Math.PI * 2, t1 = (i + 1) / 18 * Math.PI * 2, tm = (t0 + t1) / 2;
        const p = (t, r) => `${f2(Math.cos(t) * rx * .76 * r)},${f2(cy - .3 + Math.sin(t) * ry * .7 * r)}`;
        pp += (i ? "" : `M${p(t0, 1)}`) + ` Q${p(tm, 1.16)} ${p(t1, 1)}`; }
      s += `<path d="${pp}" ${k.ink("#c98478", 2.6)}/><path d="${pp}" ${k.ink("#f4e6cf", 1.5)}/>`;
      for (const [x, y, a, col] of [[-4, -18, 30, "#8fb8d8"], [3, -14, 120, "#e8a33a"], [-1, -12.4, 70, "#f4e6cf"], [5, -18.6, 160, "#97b872"], [-7, -14.6, 100, "#e8a33a"], [0.4, -20.4, 10, "#f4e6cf"], [-5.4, -11.4, 150, "#8fb8d8"], [8, -14.4, 50, "#f4e6cf"], [-0.6, -16, 135, "#97b872"], [5, -11.4, 20, "#8fb8d8"]])
        s += `<path d="M${x - 1.5},${y} H${x + 1.5}" stroke="${col}" stroke-width="1.4" stroke-linecap="round" transform="rotate(${a} ${x} ${y})"/>`;
    } else {
      // pressed swirl grooves round a sugared raspberry jam centre
      for (let i = 0; i < 10; i++) {
        const a = i / 10 * Math.PI * 2, a0 = a - .6, r0 = 6.4;
        const x0 = Math.cos(a0) * r0, y0 = cy + Math.sin(a0) * r0 * .6, x1 = Math.cos(a) * rx * .86, y1 = cy + Math.sin(a) * ry * .86;
        s += `<path d="M${f2(x0)},${f2(y0)} Q${f2(Math.cos(a - .1) * rx * .62)},${f2(cy + Math.sin(a - .1) * ry * .5)} ${f2(x1)},${f2(y1)}" ${k.ink(c.side, 1.1)}/>`;
      }
      s += `<ellipse cx="0" cy="${cy}" rx="6.6" ry="4.2" fill="#9e2e3e" ${k.ol(1.3)}/>` +
        `<path d="${crescent(0, cy, 6.6, 4.2, 10, 150, 1.3)}" fill="#7e2232"/>` +
        `<path d="M-3.8,-16.4 Q-2.8,-18.4 -.4,-18.6" ${k.ink("#c94a5e", 1.1)}/>` +
        `<path d="M1.6,-16.2 l.9,.5 M-1.6,-14.4 l.8,-.6 M3.4,-14.8 l.6,.8" ${k.ink("#f4e6cf", .8)}/>`;
    }
    return s;
  }
  H.add("cookie", {
    variants: 3, line: 1.6,
    about: "a thick round cookie seen from 3/4 above (3: chocolate chip, iced with sprinkles, jam swirl shortbread)",
    source: "cookie-box/js/cookies.js (chocChip, the iced finish, jamSwirl), turned into 3/4 view with thickness",
    draw(v, k) { return cookie(v, k); },
  });

  // ======================= chocolate =======================
  // Sweet Sleuth's round 3 chocolates (2026-12-31), turned into 3/4 view with no faces. Shell colours, finishes and the
  // fluted paper cup are copied from sweet-sleuth/js/truffles.js (SH) and the cup() in sweet-sleuth/js/game.js.
  const SHELL = {
    white: { b: "#f5e6c6", d: "#e3cba1", hi: "#fff6e4", fl: "#e9d5ae" },
    dark: { b: "#55301f", d: "#3d2014", hi: "#8b5a40", fl: "#47271a" },
    blond: { b: "#d49448", d: "#b0712e", hi: "#f3c886", fl: "#c2803a" },
  };
  let chocN = 0;
  const chRnd = (seed) => { let a = seed >>> 0; return () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; }; };
  const chFlecks = (seed, n, x0, y0, x1, y1, cols, r0, r1) => {
    const r = chRnd(seed); let s = "";
    for (let i = 0; i < n; i++) s += `<circle cx="${f2(x0 + r() * (x1 - x0))}" cy="${f2(y0 + r() * (y1 - y0))}" r="${f2(r0 + r() * (r1 - r0))}" fill="${cols[i % cols.length]}"/>`;
    return s;
  };
  const chCrystal = (x, y, s, a, c) => `<path d="M0,${f2(-s)} L${f2(s * .8)},0 L0,${f2(s * .9)} L${f2(-s * .75)},0Z" fill="${c}" transform="translate(${f2(x)} ${f2(y)}) rotate(${a})"/>`;
  // a filled shape with its inside details clipped to it, then its outline on top
  const chBody = (d, fill, inside, k, w) => {
    const id = "hpchoc" + (++chocN);
    return `<defs><clipPath id="${id}"><path d="${d}"/></clipPath></defs><path d="${d}" fill="${fill}"/><g clip-path="url(#${id})">${inside}</g><path d="${d}" fill="none" ${k.ol(w)}/>`;
  };
  // the paper cup, in the game's own 46 x 24.8 units; back = the frilled rim and the well inside, front = the pleated wall
  function chCup(w) {
    const cx = 23, cy = 7.6, rx = 21.6, ry = 6.4, bx = 16.6, by = 22.4;
    const fr = (t) => 1 + .04 * Math.abs(Math.cos(t * 13));
    const pt = (t) => f2(cx + Math.cos(t) * rx * fr(t)) + "," + f2(cy + Math.sin(t) * ry * fr(t));
    let rim = "", front = "", inPl = "", pl = "";
    for (let i = 0; i <= 156; i++) rim += (i ? "L" : "M") + pt(i / 156 * Math.PI * 2);
    for (let i = 0; i <= 78; i++) front += (i ? "L" : "M") + pt(Math.PI - i / 78 * Math.PI);
    const ix = rx - 2.2, iy = ry - 1.1, fx = 8.4, fy = 1.6, fcy = cy + 3.2;
    for (let i = 1; i < 12; i++) { const a = Math.PI + i / 12 * Math.PI; inPl += `M${f2(cx + Math.cos(a) * ix * .96)},${f2(cy + Math.sin(a) * iy * .96)} L${f2(cx + Math.cos(a) * fx)},${f2(fcy + Math.sin(a) * fy * .6)} `; }
    for (let i = 1; i < 14; i++) { const a = Math.PI * (1 - i / 14); pl += `M${f2(cx + Math.cos(a) * rx)},${f2(cy + Math.sin(a) * ry + .8)} L${f2(cx + Math.cos(a) * bx)},${f2(by - 2.5 + Math.sin(a) * 2.2)} `; }
    const wall = `${front}L${cx + bx},${by - 2.2} Q${cx},${by + 2.2} ${cx - bx},${by - 2.2}Z`;
    const ln = (c, sw) => `fill="none" stroke="${c}" stroke-width="${f2(sw)}" stroke-linecap="round"`;
    const back = `<path d="${rim}Z" fill="#fff4e2" stroke="${O}" stroke-width="${f2(w)}" stroke-linejoin="round"/>` +
      `<ellipse cx="${cx}" cy="${cy}" rx="${f2(ix)}" ry="${f2(iy)}" fill="#e6cda3" stroke="#c9a677" stroke-width="${f2(w * .62)}"/>` +
      `<path d="M${f2(cx - ix + .6)},${cy - .2} C${cx - 13},${f2(cy - iy - .6)} ${cx + 13},${f2(cy - iy - .6)} ${f2(cx + ix - .6)},${cy - .2} C${cx + 12},${cy - 3} ${cx - 12},${cy - 3} ${f2(cx - ix + .6)},${cy - .2}Z" fill="#d4b285"/>` +
      `<path d="${inPl}" ${ln("#cfac7e", w * .62)}/><ellipse cx="${cx}" cy="${f2(fcy)}" rx="${fx}" ry="${fy}" fill="#f2dfbd" stroke="#d2b083" stroke-width="${f2(w * .62)}"/>`;
    const fw = `<path d="${wall}" fill="#f6e2c0"/>` +
      `<path d="M${f2(cx + rx * .62)},${f2(cy + ry * .8)} L${cx + rx},${cy + .4} L${cx + bx},${by - 2.2} L${f2(cx + bx * .6)},${by - .6}Z" fill="#ecd1a6"/>` +
      `<path d="${pl}" ${ln("#d6b385", w * .7)}/>` +
      `<path d="M${cx - rx + 1.6},${cy + 2.6} Q${cx},${f2(cy + ry + 5.4)} ${cx + rx - 1.6},${cy + 2.6}" ${ln("#fff4e2", w * .75)}/>` +
      `<path d="${wall}" fill="none" stroke="${O}" stroke-width="${f2(w)}" stroke-linejoin="round"/>`;
    return [back, fw];
  }
  // move an absolute M/L/C/Q path from truffles.js's 60 x 60 box into this one: (x - 30) * sx + ox, (y - cy) * sy + oy
  const chMap = (d, sx, sy, cy, ox, oy) => d.replace(/(-?\d*\.?\d+)[ ,](-?\d*\.?\d+)/g, (m, x, y) => `${f2((+x - 30) * sx + ox)},${f2((+y - cy) * sy + oy)}`);
  function chocolate(v, k) {
    const L = k.line;
    if (v === 0) {
      // a cocoa truffle sitting down in the deep fluted paper cup: hand-rolled and a little lumpy, cocoa powder settled
      // on top, a flake of gold leaf. Drawn in truffles.js units (scale .7) so the finish matches the game exactly
      const S = SHELL.dark, CS = 32 / 46, [back, front] = chCup(L / CS);
      let d = "";
      for (let i = 0; i <= 120; i++) { const t = i / 120 * Math.PI * 2, r = 17.5 + .9 * Math.cos(t * 5) + .4 * Math.sin(t * 9); d += (i ? " L" : "M") + f2(30 + Math.cos(t) * r) + "," + f2(32.5 + Math.sin(t) * r); }
      d += "Z";
      const ball = chBody(d, S.b,
        `<path d="M8,28 C14,23 19,26 24,23.5 C29,21 33,25 38,22.5 C43,20 47,25 52,26 V0 H8Z" fill="#8f5d3d"/>` +
        chFlecks(121, 30, 10, 14, 50, 28, ["#a87a58", "#7a4a2e", "#b88a66"], .45, .8) +
        chFlecks(122, 14, 12, 30, 48, 50, ["#7a4a2e", "#6b3e29"], .4, .7) +
        `<path d="M15.4,40 C14.6,35.6 15.4,31.6 18,28.6 C17.4,32 17.6,36 18.6,40Z" fill="${S.hi}"/>` +
        `<path d="M42,44 C40,46.6 36.4,48.6 32,49 C35.4,47.6 38.4,46 40.6,43.4Z" fill="#6e4029"/>`, k, L / .7) +
        `<path d="M26.6,16.4 L31.4,13.8 L35.8,15.6 L35,19.6 L30.4,20.8 L27.2,19.6Z" fill="#e2b23e" ${k.ol(L * .65)}/>` +
        `<path d="M30.4,20.8 L35,19.6 L35.8,15.6 L32.4,17.6Z" fill="#c49128"/><path d="M28.8,16.6 L31.6,15.4" ${k.ink("#f8e09a", 1.1)}/>` +
        `<circle cx="23.4" cy="19.4" r=".6" fill="#e2b23e"/><circle cx="38" cy="21.4" r=".5" fill="#e2b23e"/>`;
      return `<g transform="translate(-16 -17.3) scale(${f2(CS)})">${back}</g>` +
        `<g transform="translate(0 -18) scale(.7) translate(-30 -32.5)">${ball}</g>` +
        `<g transform="translate(-16 -17.3) scale(${f2(CS)})">${front}</g>`;
    }
    if (v === 1) {
      // salted caramel: a blond (caramelised) chocolate square seen from above at an angle, a dark caramel drizzle
      // corner to corner across the top and down the front, sea-salt flakes
      const S = SHELL.blond;
      const top = "M-15.4,-10.6 C-15.4,-11.8 -14.6,-12.4 -13.6,-12.4 L-7.2,-24.6 C-6.6,-25.6 -6,-26 -5,-26 H13.6 C15,-26 15.8,-25 15.2,-23.8 L9.4,-12.4 C8.8,-11.2 8,-10.6 7,-10.6Z";
      const front = "M-15.4,-10.6 H7 V-1.6 C7,-.6 6.4,0 5.4,0 H-13.8 C-14.8,0 -15.4,-.6 -15.4,-1.6Z";
      const side = "M7,-10.6 C8,-10.6 8.8,-11.2 9.4,-12.4 L15.2,-23.8 V-14.6 C15.2,-13.6 14.8,-12.6 14.2,-11.8 L8.6,-1 C8.2,-.4 7.6,0 7,0Z";
      const drz = "M-20,-15.5 L20,-34.5 M-20,-8.5 L20,-27.5 M-20,-1.5 L20,-20.5";
      return chBody(front, S.d, chFlecks(13, 8, -15, -10, 7, 0, [S.fl, "#9c6026"], .35, .6) +
          `<path d="M-.8,-11 V-5.6 M-13,-11 V-8" ${k.ink("#8a4a1e", 2.8)}/><path d="M-.8,-11 V-5.6 M-13,-11 V-8" ${k.ink("#b8692c", 1.3)}/>`, k) +
        chBody(side, "#9a5e26", chFlecks(14, 5, 7, -24, 15, 0, ["#8a521f"], .35, .55), k) +
        chBody(top, S.b, chFlecks(11, 22, -16, -26, 16, -10, [S.fl, S.d, "#e0a75c"], .35, .65) +
          `<path d="${drz}" ${k.ink("#8a4a1e", 3)}/><path d="${drz}" ${k.ink("#b8692c", 1.4)}/>` +
          `<path d="M-12.6,-12.2 L-6.6,-23.4 C-6.4,-23.8 -6,-24 -5.4,-24.2 L-11.2,-12.4Z" fill="${S.hi}"/>`, k) +
        chCrystal(-7, -14.6, 1.6, 20, "#fbf2e2") + chCrystal(6.6, -23.2, 1.5, -15, "#fbf2e2") + chCrystal(4.4, -14.4, 1.3, 40, "#f3e5cc") + chCrystal(-1.6, -22.6, 1.1, 10, "#fbf2e2") +
        `<path d="M-6.4,-15 L-5.4,-15.6" stroke="#fffaf0" stroke-width=".6" stroke-linecap="round"/>`;
    }
    // rose water: a white chocolate heart lying flat, with its thickness, the moulded inner heart, a dried-rose
    // cocoa-butter splash and a rosebud with two leaves in the top dip
    const S = SHELL.white, sx = .74, sy = .48, OY = -15.2;
    const HEART = "M30,51 C15,42 8,34 8,24 C8,16 14,11 20.5,11 C25,11 28,14 30,18 C32,14 35,11 39.5,11 C46,11 52,16 52,24 C52,34 45,42 30,51Z";
    const HT = chMap(HEART, sx, sy, 31, 0, OY);
    const inner = (dx, dy) => chMap(HEART, sx * .5, sy * .5, 31, dx, OY + .5 + dy);
    const dots = [[44.5, 33, 1.6], [47.6, 29.4, .9], [41.4, 38.8, 1.1], [46.4, 37.2, .6], [38.2, 43.4, .8], [43.8, 41.6, .5], [15.4, 33.6, .7], [18.6, 37.4, 1], [13.4, 29.6, .5]]
      .map(([x, y, r]) => `<ellipse cx="${f2((x - 30) * sx)}" cy="${f2((y - 31) * sy + OY)}" rx="${f2(r * sx)}" ry="${f2(r * sy)}" fill="#c98a7e"/>`).join("");
    let s = extrude(HT, 0, 4.6, S.d, S.b, L, 8);
    const id = "hpchoc" + (++chocN);
    s += `<defs><clipPath id="${id}"><path d="${HT}"/></clipPath></defs><g clip-path="url(#${id})">${dots}` +
      `<path d="${inner(.4, .4)}" ${k.ink("#d8bb8e", 1.4)}/><path d="${inner(-.4, -.4)}" ${k.ink("#fff4e0", .9)}/>` +
      `<path d="M-13.2,-15.2 C-14,-18.4 -12.6,-21.2 -9.4,-22.6 C-11,-20.8 -11.6,-18.4 -11.4,-15.2Z" fill="${S.hi}"/></g>` +
      `<path d="${HT}" fill="none" ${k.ol()}/>`;
    // the rosebud (truffles.js's, at .72) in the top dip
    s += `<g transform="translate(0 -22.4) scale(.72)">` +
      `<path d="M-4.5,1 C-9,-1.5 -13,0 -14,2.6 C-10.5,4 -7,3.4 -4.5,1Z M4.5,1 C9,-1.5 13,0 14,2.6 C10.5,4 7,3.4 4.5,1Z" fill="#7f9a58" ${k.ol(L * .9)}/>` +
      `<path d="M-5.5,1.6 L-11.5,2.4 M5.5,1.6 L11.5,2.4" ${k.ink("#5f7b3e", .9)}/>` +
      `<circle r="5.4" fill="#c97b78" ${k.ol(L * 1.1)}/>` +
      `<path d="M-1.8,.6 C-2.4,-2.4 1.8,-3 2.2,-.4 C2.4,1.8 -.6,2.6 -1.4,.8 M-3.6,-1.4 C-2,-4.6 3.4,-4.6 4,-.8" ${k.ink("#9c4f52", 1.2)}/>` +
      `<path d="M-3.4,-.8 C-3.2,-2.6 -2,-3.6 -.6,-3.9 C-1.6,-2.9 -2.2,-1.9 -2.4,-.6Z" fill="#e2a8a0"/></g>` +
      chCrystal(-6, -10.6, 1, 30, "#c97b78") + chCrystal(6.4, -18.4, .9, -20, "#b8696a");
    return s;
  }
  H.add("chocolate", {
    variants: 3, line: 1.6,
    about: "a fancy chocolate (3: cocoa truffle with gold leaf in a deep fluted paper cup, salted caramel square with a caramel drizzle and sea salt, white rose-water heart with a rosebud)",
    source: "sweet-sleuth/js/truffles.js round 3 (truffle, caramel, rose) and the paper cup in sweet-sleuth/js/game.js cup(), faces removed, in 3/4 view",
    draw(v, k) { return chocolate(v, k); },
  });

  // ======================= cake slice =======================
  // Each slice: sp = sponge [base, shade, light], bands = the filling stripes across the cut face [from, to, colour]
  // (0 = the top of the face, 1 = the plate), fr = the frosting [top, back in shade, gleam], crumb = the crumb ticks,
  // crumbAt = the heights of the crumb rows, back = the round back's colour (default fr[1]), drips = frosting drips over
  // the front edge, top = what sits on the dollop of cream at the back.
  const SL = [
    { sp: ["#e8c98a", "#d0ad6a", "#f0d8a4"], bands: [[.30, .40, "#f4e6cf"], [.40, .45, "#c8453c"], [.64, .74, "#f4e6cf"], [.74, .79, "#c8453c"]], fr: ["#f4e6cf", "#ddcba8", GLEAM], top: "strawberry", crumb: "#c99f5e" },
    { sp: ["#8a5a3a", "#6e4630", "#9e6c48"], bands: [[.30, .40, "#f4e6cf"], [.40, .45, "#8e2630"], [.64, .74, "#f4e6cf"], [.74, .79, "#8e2630"]], fr: ["#f4e6cf", "#ddcba8", GLEAM], top: "cherry", crumb: "#6a4430" },
    // 2 chocolate layer: dark sponge, fudge filling, chocolate frosting, a chocolate curl and a raspberry
    { sp: ["#8a5a3a", "#6e4630", "#9e6c48"], bands: [[.34, .44, "#5e3a26"], [.66, .76, "#5e3a26"]], fr: ["#6e4630", "#5a3824", "#9e6c48"], dollop: "#6e4630", dollopInk: "#5a3824", top: "raspberry", crumb: "#5e3a26" },
    // 3 carrot cake: spiced sponge with carrot flecks and walnuts, cream cheese frosting, a little piped carrot on top
    { sp: ["#d39a5e", "#b98048", "#e2b27a"], bands: [[.32, .42, "#f4e6cf"], [.66, .76, "#f4e6cf"]], fr: ["#f4e6cf", "#ddcba8", GLEAM], top: "carrot", crumb: "#e07a38", nuts: true },
    // 4 cheesecake: creamy, no layers, a biscuit base, a berry glaze on top running over the edge
    { sp: ["#f3dca6", "#dfc48a", "#f9e8c2"], bands: [[.82, 1, "#c48e58"]], crumbAt: [.91], fr: ["#c8453c", "#a3342f", "#dd6253"], frost: .1, back: "#dfc48a", backInk: "#cbb078", top: "strawberry", crumb: "#a8743f" },
    // 5 red velvet: red sponge, cream cheese layers and frosting, red crumbs on the cream
    { sp: ["#b8434a", "#94363c", "#cc5c60"], bands: [[.32, .42, "#f4e6cf"], [.66, .76, "#f4e6cf"]], fr: ["#f4e6cf", "#ddcba8", GLEAM], top: "crumbs", crumb: "#8a2c32" },
    // 6 lemon: pale sponge, lemon curd and cream, lemon frosting and half a slice of lemon
    { sp: ["#f0d890", "#d8bc6a", "#f6e6ae"], bands: [[.30, .38, "#f4e6cf"], [.38, .44, "#e8b52e"], [.64, .72, "#f4e6cf"], [.72, .78, "#e8b52e"]], fr: ["#f6e8a6", "#e0cc80", GLEAM], top: "lemon", crumb: "#c9a650" },
  ];
  function cakeSlice(v, k) {
    const c = SL[v], FR = c.frost || .13;
    // the wedge: tip on the left, the round back on the right. Top face A-N-F, front (cut) face A-N-N'-A', back crust N-F-F'-N'
    const A = [-19, -15.6], N = [12.4, -19], F = [17.6, -26.6], A2 = [-19, -1.4], N2 = [12.4, 0];
    const at = (t) => [[A[0], A[1] + (A2[1] - A[1]) * t], [N[0], N[1] + (N2[1] - N[1]) * t]];
    const band = (t0, t1, col) => { const [a0, n0] = at(t0), [a1, n1] = at(t1); return `<path d="M${f2(a0[0])},${f2(a0[1])} L${f2(n0[0])},${f2(n0[1])} L${f2(n1[0])},${f2(n1[1])} L${f2(a1[0])},${f2(a1[1])}Z" fill="${col}"/>`; };
    const FRONT = `M${A[0]},${A[1]} L${N[0]},${N[1]} L${N2[0]},${N2[1]} L${A2[0]},${A2[1]}Z`;
    const CRUST = `M${N[0]},${N[1]} C15.6,-20.6 17.8,-23.2 ${F[0]},${F[1]} L17.6,-10.4 C17.4,-6 15.4,-2 ${N2[0]},${N2[1]}Z`;
    const TOP = `M${A[0]},${A[1]} L${N[0]},${N[1]} C15.6,-20.6 17.8,-23.2 ${F[0]},${F[1]}Z`;
    let s = `<path d="${FRONT}" fill="${c.sp[0]}"/>` + c.bands.map(([t0, t1, col]) => band(t0, t1, col)).join("");
    // crumb: little ticks in the sponge layers
    const CR = c.crumbAt ? c.crumbAt.flatMap((t) => [[-12, t], [-4, t + .02], [5, t]]) : [[-12, .2], [-4, .24], [5, .2], [-8, .55], [1, .58], [8, .52], [-14, .88], [-5, .9], [4, .87]];
    for (const [x, t] of CR) {
      const [a, n] = at(t), u = (x - A[0]) / (N[0] - A[0]), y = a[1] + (n[1] - a[1]) * u;
      s += `<path d="M${x - .6},${f2(y)} l1.2,.3" ${k.ink(c.crumb, .9)}/>`;
    }
    if (c.nuts) for (const [x, t] of [[-9, .56], [3, .22], [7, .88]]) {   // walnut bits in the carrot cake
      const [a, n] = at(t), y = a[1] + (n[1] - a[1]) * ((x - A[0]) / (N[0] - A[0]));
      s += `<path d="M${x - 1.4},${f2(y + .6)} q.4,-1.8 1.6,-1.4 q1.2,-.6 1.4,.8 q-1.4,1.2 -3,.6Z" fill="#9e6c48"/>`;
    }
    s += band(0, FR, c.fr[0]);
    // frosting drips over the front edge
    { const [a, n] = at(FR); const yAt = (x) => a[1] + (n[1] - a[1]) * ((x - A[0]) / (N[0] - A[0]));
      for (const [x, h] of [[-10, 2.4], [-1, 3.4], [7, 2]]) s += `<path d="M${x - 2},${f2(yAt(x - 2) - .4)} L${x - 2},${f2(yAt(x - 2) + h - 1.2)} Q${x},${f2(yAt(x) + h + 1)} ${x + 2},${f2(yAt(x + 2) + h - 1.2)} L${x + 2},${f2(yAt(x + 2) - .4)}Z" fill="${c.fr[0]}"/>`; }
    s += `<path d="${FRONT}" fill="none" ${k.ol(1.6)}/>` +
      // the round back, frosted all over (or bare cheesecake), in shade
      `<path d="${CRUST}" fill="${c.back || c.fr[1]}" ${k.ol(1.6)}/>` +
      `<path d="M14.6,-18 C16.4,-19.6 17,-21 17.2,-22.4 M15.6,-12.6 C16.6,-13.6 17,-15 17.2,-16.4" ${k.ink(c.backInk || (c.fr[0] === "#f4e6cf" ? "#c9b690" : c.fr[1]), 1)}/>` +
      (c.back ? `<path d="M12.4,-2.6 C15,-3.8 16.8,-6 17.5,-8.4 L17.5,-10.2 C17.4,-6 15.4,-2 12.4,0Z" fill="${c.bands[0][2]}"/><path d="${CRUST}" fill="none" ${k.ol(1.6)}/>` : "") +
      `<path d="${TOP}" fill="${c.fr[0]}" ${k.ol(1.6)}/>` +
      `<path d="M-14,-16.6 L6,-19 M2,-21.4 C6,-22.4 10,-23.8 13.4,-25.4" ${k.ink(c.fr[2], 1.2)} opacity=".9"/>`;
    // a dollop of cream and the topping, near the back
    const dol = c.dollop || "#f4e6cf";
    s += `<path d="M5.6,-20.6 C4.6,-23.6 7,-26 9.6,-25.2 C11,-28 15.4,-27 15,-23.6 C16.6,-22.6 15.6,-20 13.6,-20.2 C11,-19.2 8,-19.4 5.6,-20.6Z" fill="${dol}" ${k.ol(1.2)}/>` +
      `<path d="M7,-22.4 C8.6,-21.4 11.6,-21.4 14,-22" ${k.ink(c.dollopInk || "#ddcba8", 1)}/>`;
    if (c.top === "strawberry") s += `<g transform="translate(10.4 -22.6) rotate(8) scale(.42)">${strawberryArt(k, 1 / .42 * .72)}</g>`;
    else if (c.top === "cherry") s += stem("M10.2,-29.4 C10.6,-33 12.6,-35.4 15.6,-36.6", .85) + cherryBall(k, 10.2, -26.4, 4.2, .8);
    else if (c.top === "raspberry") {   // a chocolate curl leaning back and a raspberry of little round drupelets
      s += `<path d="M12.6,-24.4 C11.4,-29.6 13.6,-33.6 17.4,-34.2 C15.4,-31.4 15.2,-28 16.2,-24.6Z" fill="#5a3824" ${k.ol(1.1)}/><path d="M14.4,-26 C13.8,-28.6 14.6,-31 16,-32.4" ${k.ink("#8a5a3a", .8)}/>`;
      for (const [x, y] of [[7.4, -26.6], [10.2, -26.8], [8.8, -29.2], [6.2, -28.8], [11.4, -29], [8.8, -24.8]]) s += `<circle cx="${x}" cy="${y}" r="1.7" fill="#d9465a" ${k.ol(.8)}/>`;
      s += `<circle cx="8.4" cy="-27.4" r=".6" fill="#ec8a94"/>`;
    } else if (c.top === "carrot") {   // a piped orange carrot lying on the cream, with two green leaves
      s += `<path d="M16.4,-30.6 L18.2,-34.2 M16.4,-30.6 L19.8,-31.6" fill="none" stroke="${O}" stroke-width="2.8" stroke-linecap="round"/><path d="M16.4,-30.6 L18.2,-34.2 M16.4,-30.6 L19.8,-31.6" fill="none" stroke="${G.mid}" stroke-width="1.3" stroke-linecap="round"/>` +
        `<path d="M6.4,-25.4 C9.6,-28.6 14,-32 16.8,-31.6 C17.6,-29.2 13.4,-26.2 7.2,-24.2 C6.4,-24.2 6,-24.8 6.4,-25.4Z" fill="#e8823c" ${k.ol(1.1)}/>` +
        `<path d="M10,-26.6 l1.2,1.1 M13,-28.6 l1,1" ${k.ink("#c4622a", .8)}/>`;
    } else if (c.top === "crumbs") {   // red velvet crumbs scattered on the cream
      for (const [x, y, r] of [[8, -25.6, 1.3], [11.4, -27.2, 1.1], [13.6, -24.6, 1.2], [9.8, -23.2, .9], [-6, -19, 1], [-1, -20.4, .9], [-10.6, -17.6, .8]]) s += `<circle cx="${x}" cy="${y}" r="${r}" fill="#b8434a" ${k.ol(.6)}/>`;
    } else if (c.top === "lemon") {   // half a lemon slice standing in the cream
      s += `<g transform="translate(10.6 -24.2) rotate(-8)"><path d="M-5,0 A5,5 0 0 1 5,0Z" fill="#e8b52e" ${k.ol(1.1)}/><path d="M-3.6,-.3 A3.6,3.6 0 0 1 3.6,-.3Z" fill="#f8eaa0"/>` +
        `<path d="M0,-.3 V-3.2 M0,-.3 L-2.4,-2.3 M0,-.3 L2.4,-2.3" ${k.ink("#e8b52e", .7)}/></g>`;
    }
    return s;
  }
  H.add("cake-slice", {
    variants: 7, line: 1.6,
    about: "a slice of layer cake on its side: sponge, cream and jam layers, frosting with drips, a topping at the back (7: vanilla strawberry, chocolate black forest, chocolate layer, carrot cake, cheesecake, red velvet, lemon)",
    source: "arcade/js/museum-art.js (the cafe slice) + teeny-golf/js/glow/tea.js (cakeSlice), redrawn with real layers; variants 2 to 6 for Snug Lunch's dessert box",
    draw(v, k) { return cakeSlice(v, k); },
  });

  // ======================= cake roll =======================
  // a slice of Swiss roll standing on its edge: the sponge rolled round a spiral of cream, a thin baked skin, a swirl of
  // cream and a topping on top (3: matcha with a red bean, strawberry cream with a strawberry, chocolate with a cherry)
  const ROLL = [
    { sp: ["#a8c46c", "#8eab55", "#bdd486"], skin: "#7d9a48", cream: "#f4e6cf", top: "bean" },
    { sp: ["#e8c98a", "#d0ad6a", "#f0d8a4"], skin: "#c99560", cream: "#f4e6cf", bits: "#d9574a", top: "strawberry" },
    { sp: ["#8a5a3a", "#6e4630", "#9e6c48"], skin: "#5e3a26", cream: "#f4e6cf", top: "cherry" },
  ];
  function cakeRoll(v, k) {
    const c = ROLL[v], cx = 0, cy = -16, R = 15.4;
    // the spiral of cream: an Archimedean spiral out from the middle, drawn as one thick cream line
    let sp = "";
    for (let i = 0; i <= 64; i++) { const t = i / 64 * Math.PI * 4.2, r = 1.2 + t * 1.02; sp += (i ? " L" : "M") + f2(cx + Math.cos(t + 2) * r) + "," + f2(cy + Math.sin(t + 2) * r * .96); }
    let s = `<ellipse cx="0" cy="-1.2" rx="18.6" ry="2.6" fill="#ddcba8" ${k.ol(1.3)}/>` +   // a little paper doily under it
      `<ellipse cx="${cx}" cy="${cy}" rx="${R}" ry="${R * .96}" fill="${c.skin}" ${k.ol(1.6)}/>` +
      `<ellipse cx="${cx}" cy="${cy}" rx="${R - 1.6}" ry="${(R - 1.6) * .96}" fill="${c.sp[0]}"/>` +
      `<path d="${crescent(cx, cy, R - 1.6, (R - 1.6) * .96, 10, 150, 1.25)}" fill="${c.sp[1]}"/>` +
      `<path d="${sp}" fill="none" stroke="${c.cream}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`;
    for (const [x, y] of [[-8, -22], [6, -24], [9, -11], [-5, -8], [-10, -14]]) s += `<path d="M${x - .6},${y} l1.2,.3" ${k.ink(c.sp[1], .9)}/>`;
    if (c.bits) for (const [x, y] of [[-3.4, -19.6], [4.6, -14], [-1, -9.4], [-7.4, -12.6], [6.2, -21]]) s += `<ellipse cx="${x}" cy="${y}" rx="1.1" ry=".8" fill="${c.bits}"/>`;   // strawberry bits in the cream
    // a swirl of cream on top and the topping
    s += `<path d="M-6.6,-30.6 C-7.6,-33.6 -4.6,-35.6 -2.4,-34.6 C-1.4,-37.6 3.6,-37.6 3.6,-34.4 C6.6,-35 7.8,-31.6 6,-30.4 C2,-29 -2.6,-29 -6.6,-30.6Z" fill="${c.cream}" ${k.ol(1.2)}/>` +
      `<path d="M-4.6,-31.8 C-1.6,-31 1.6,-31 4.4,-31.8" ${k.ink("#ddcba8", 1)}/>`;
    if (c.top === "bean") s += `<ellipse cx="1" cy="-35.4" rx="2.6" ry="2" fill="#8e3a3a" ${k.ol(1)}/><path d="M.2,-36.2 l1.4,.2" ${k.ink("#b05a5a", .7)}/>` +
      `<path d="M3,-35.6 C5.4,-38.6 8.6,-38.6 9.6,-37.4 C7.6,-35.4 5.4,-35 3,-35.6Z" fill="${G.mid}" ${k.ol(1)}/>`;
    else if (c.top === "strawberry") s += `<g transform="translate(.6 -33.4) rotate(6) scale(.3)">${strawberryArt(k, 1 / .3 * .72)}</g>`;
    else s += stem("M1,-38.6 C1.4,-41 3,-42.6 5.2,-43.2", .8) + cherryBall(k, 1, -36, 3.4, .75);
    return s;
  }
  H.add("cake-roll", {
    variants: 3, line: 1.6,
    about: "a slice of Swiss roll standing on its edge on a doily: a spiral of cream, a thin baked skin, cream and a topping (3: matcha with a red bean, strawberry cream, chocolate with a cherry)",
    source: "new for Snug Lunch's dessert box (2026-12-28), in the cake-slice's layers and outline",
    draw(v, k) { return cakeRoll(v, k); },
  });
})();

/* ---- group B: teacup, teapot, mug, sunflower-seeds, lantern, book ---- */
(function () {
  "use strict";
  const A = window.HOUSE_PROPS;
  const r1 = (n) => Math.round(n * 100) / 100;

  // ---------- china: the teacup and the teapot share these ----------
  // body / shade / light for the china, and the trim of each pattern
  const CHINA = [
    { b: "#f5ecd6", s: "#e2d3b4", l: "#fffaf0", trim: "#c9a050", deco: "rose" },      // 0 rose sprig, gold rim
    { b: "#f5ecd6", s: "#e2d3b4", l: "#fffaf0", trim: "#4f6688", deco: "willow" },    // 1 blue band, blue rim
    { b: "#c9d6c8", s: "#a9bba9", l: "#dde7dc", trim: "#c9a050", deco: "plain" },     // 2 celadon, gold rim
  ];
  // a little cabbage rose: a scalloped bloom in madder with a darker swirl, two pointed leaves on a stem
  function rose(x, y, r, k) {
    const { ol, ink } = k;
    const leaf = (dx, rot) => `<path d="M0,0 C${r1(r * .5)},${r1(-r * .55)} ${r1(r * 1.4)},${r1(-r * .5)} ${r1(r * 1.9)},0 C${r1(r * 1.4)},${r1(r * .45)} ${r1(r * .5)},${r1(r * .45)} 0,0Z" fill="#6e9a52" transform="translate(${r1(x + dx)} ${r1(y + r * .55)}) rotate(${rot})"/>`;
    const bloom = [];
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * Math.PI * 2 - Math.PI / 2, a2 = (i + 1) / 6 * Math.PI * 2 - Math.PI / 2, am = (a + a2) / 2;
      if (!i) bloom.push(`M${r1(x + Math.cos(a) * r * .86)},${r1(y + Math.sin(a) * r * .86)}`);
      bloom.push(`Q${r1(x + Math.cos(am) * r * 1.22)},${r1(y + Math.sin(am) * r * 1.22)} ${r1(x + Math.cos(a2) * r * .86)},${r1(y + Math.sin(a2) * r * .86)}`);
    }
    return leaf(r * .2, 200) + leaf(-r * .2, -20) +
      `<path d="${bloom.join(" ")}Z" fill="#c98478" ${ol(.7)}/>` +
      `<path d="M${r1(x - r * .1)},${r1(y + r * .05)} C${r1(x - r * .55)},${r1(y - r * .45)} ${r1(x + r * .5)},${r1(y - r * .6)} ${r1(x + r * .45)},${r1(y + r * .05)} C${r1(x + r * .4)},${r1(y + r * .55)} ${r1(x - r * .55)},${r1(y + r * .6)} ${r1(x - r * .62)},${r1(y - r * .05)}" ${ink("#9a5a50", Math.max(.6, r * .2))}/>`;
  }
  // a willow-ish band: a dusty blue band with a pale zigzag lattice and small pagoda-roof ticks
  function willow(topD, botD, x0, x1, yT, yB, k) {
    const { ink } = k, n = 6, w = (x1 - x0) / n;
    let z = `M${x0},${r1(yT + 1.4)}`;
    for (let i = 0; i < n; i++) z += ` L${r1(x0 + w * (i + .5))},${r1(yB - 1.2)} L${r1(x0 + w * (i + 1))},${r1(yT + 1.4)}`;
    return `<path d="${topD} ${botD}Z" fill="#7d97b5"/>` + `<path d="${z}" ${ink("#c8d4e0", .8)}/>`;
  }

  A.add("teacup", {
    variants: 3, line: 1.6,
    about: "a china teacup of tea on its saucer (rose sprig, blue willow band, celadon with a gold rim)",
    source: "spot-of-tea/js/scene.js (P.cups / P.railcup china cups) and room-booknook2.js bigCup(), refined",
    draw(v, k) {
      const { ol, ink, P } = k, c = CHINA[v];
      const body = "M-15,-27 C-15,-17 -10,-9.6 -5,-8.6 H1 C6,-9.6 11,-17 11,-27 Z";
      const handle = "M10.4,-23.6 C19.4,-25.4 19.6,-12.6 7.6,-13.6";
      let s = `<ellipse cx="0" cy="-3.2" rx="19" ry="3.6" fill="${c.s}" ${ol(1.4)}/>` +
        `<ellipse cx="0" cy="-4" rx="19" ry="3.9" fill="${c.b}" ${ol(1.4)}/>` +
        `<path d="M-16.6,-4.6 C-10,-1.6 10,-1.6 16.6,-4.6" ${ink(c.trim, 1)}/>` +
        `<ellipse cx="-1" cy="-4.8" rx="9.5" ry="2" fill="${c.s}"/>` +
        // the foot ring, the handle, then the bowl
        `<path d="M-6.4,-9 L-7.2,-5.4 H3.2 L2.4,-9 Z" fill="${c.s}" ${ol(1.2)}/>` +
        `<path d="${handle}" fill="none" stroke="${P.O}" stroke-width="4.8" stroke-linecap="round"/><path d="${handle}" fill="none" stroke="${c.deco === "plain" ? c.trim : c.b}" stroke-width="2" stroke-linecap="round"/>` +
        `<path d="${body}" fill="${c.b}"/>` +
        `<path d="M11,-27 C11,-17 6,-9.6 1,-8.6 H-.6 C3.6,-10.4 7.4,-17 7.6,-25.6 Z" fill="${c.s}"/>`;
      if (c.deco === "rose") s += rose(-2.6, -17.4, 3.4, k) + rose(6.2, -19.4, 1.9, k);
      if (c.deco === "willow") s += willow("M-14.6,-21.6 C-8,-19.2 4,-19.2 10.6,-21.6", "L9.4,-15.6 C3,-13.2 -7,-13.2 -13.4,-15.6", -12.6, 8.6, -19.8, -14, k);
      if (c.deco === "plain") s += `<path d="M-6.4,-9.6 C-3,-8.6 -1,-8.6 2.4,-9.6" ${ink(c.trim, 1.2)}/>`;
      s += `<path d="M-14.6,-24.6 C-8,-22.2 4,-22.2 10.6,-24.6" ${ink(c.trim, c.deco === "plain" ? 1.8 : 1.2)}/>` +
        `<path d="M-12.6,-22.4 C-12.2,-18 -10.4,-14.2 -7.8,-11.8" ${ink(c.l, 1.5)}/>` +
        `<path d="${body}" fill="none" ${ol()}/>` +
        // the inside of the cup and the tea in it
        `<ellipse cx="-2" cy="-27" rx="13" ry="3.2" fill="${c.l}" ${ol(1.4)}/>` +
        `<ellipse cx="-2" cy="-26.5" rx="10.8" ry="2.3" fill="#a8642e"/><path d="M-8.6,-27.2 C-6,-28 -3,-28.1 -.6,-27.8" ${ink("#c98a52", 1)}/>`;
      return s;
    },
  });

  A.add("teapot", {
    variants: 3, line: 1.6,
    about: "a round china teapot with a domed lid, a curved spout and a loop handle (rose, blue willow band, celadon and gold); no face",
    source: "spot-of-tea/js/scene.js (P.pot, the little teapot), refined; matches the teacup",
    draw(v, k) {
      const { ol, ink, P } = k, c = CHINA[v];
      const body = "M-11,-24 C-16.4,-21 -16.4,-8.4 -10.4,-4.4 H12.4 C18.4,-8.4 18.4,-21 13,-24 Z";
      const handle = "M14.2,-21.4 C21.4,-22.4 21.2,-9.2 12.8,-9.8";
      let s = `<path d="${handle}" fill="none" stroke="${P.O}" stroke-width="5" stroke-linecap="round"/><path d="${handle}" fill="none" stroke="${c.deco === "plain" ? c.trim : c.b}" stroke-width="2.2" stroke-linecap="round"/>` +
        // the spout: from low on the body, curving up to an open tip
        `<path d="M-13,-6.2 C-17.8,-7.6 -18,-13 -18.4,-18.4 C-18.6,-21.4 -19.4,-23.8 -20.2,-25.8 L-16.8,-26.8 C-16.4,-24.4 -15.8,-22.2 -15.2,-20.4 C-14.4,-18 -13.6,-17.2 -12.6,-17 Z" fill="${c.b}" ${ol(1.4)}/>` +
        `<path d="M-16.4,-12 C-16.2,-15 -16.4,-18 -17.2,-21.4" ${ink(c.l, 1.1)}/><ellipse cx="-18.5" cy="-26.3" rx="1.8" ry=".9" transform="rotate(-16 -18.5 -26.3)" fill="${c.s}" ${ol(1)}/>` +
        `<path d="M-7.2,-4.8 L-8.2,0 H10.2 L9.2,-4.8 Z" fill="${c.s}" ${ol(1.3)}/>` +
        `<path d="${body}" fill="${c.b}"/>` +
        `<path d="M13,-24 C18.4,-21 18.4,-8.4 12.4,-4.4 H9.4 C14.2,-8.6 14.6,-19.6 10.6,-23.4 Z" fill="${c.s}"/>`;
      if (c.deco === "rose") s += rose(.4, -14, 4, k) + rose(9.4, -16.4, 2.1, k) + rose(-8.6, -16, 2.1, k);
      if (c.deco === "willow") s += willow("M-14.8,-17 C-7,-14.6 9,-14.6 16.8,-17", "L16,-10.2 C8,-7.8 -6,-7.8 -14,-10.2", -13, 15, -15.2, -8.4, k);
      s += `<path d="M-14.6,-20.6 C-7,-18.4 9,-18.4 16.6,-20.6" ${ink(c.trim, 1.2)}/><path d="M-11.2,-6 C-4,-4.8 6,-4.8 13.2,-6" ${ink(c.trim, 1.1)}/>` +
        `<path d="M-13,-19.6 C-14,-15 -13.2,-10.4 -11,-7.6" ${ink(c.l, 1.6)}/>` +
        `<path d="${body}" fill="none" ${ol()}/>` +
        // the shoulder, the lid and its knob
        `<ellipse cx="1" cy="-24" rx="12" ry="2.6" fill="${c.s}" ${ol(1.4)}/>` +
        `<path d="M-7.4,-24.4 C-7.4,-30.6 9.4,-30.6 9.4,-24.4 Z" fill="${c.b}" ${ol(1.4)}/>` +
        `<path d="M-5.6,-26.4 C-4.4,-28.4 -2,-29.2 .4,-29.4" ${ink(c.l, 1.2)}/><path d="M-7,-25.2 C-2,-24 4,-24 9,-25.2" ${ink(c.trim, 1)}/>` +
        `<path d="M-.8,-29.4 C-2.4,-31.6 -1.4,-34.2 1,-34.2 C3.4,-34.2 4.4,-31.6 2.8,-29.4 Z" fill="${c.deco === "willow" ? "#7d97b5" : c.trim}" ${ol(1.2)}/>`;
      return s;
    },
  });

  // ---------- the stoneware mug ----------
  const MUGS = [
    { b: "#e6d6b8", s: "#cdbb98", l: "#f3e8d0", d: "#8a5a3a", ds: "#6a4630", dl: "#a8764e", fleck: "#8a6a4a" },   // oatmeal, a brown dip
    { b: "#a3b58e", s: "#8a9c76", l: "#bccaa8", d: "#4f6a4a", ds: "#3c5438", dl: "#6a8462", fleck: "#5a6a44" },   // sage, a forest dip
    { b: "#7d97b5", s: "#66809e", l: "#98aec8", d: "#3e5272", ds: "#2f405c", dl: "#566c8e", fleck: "#3e5272" },   // dusty blue, an indigo dip
  ];
  A.add("mug", {
    variants: 3, line: 1.6,
    about: "a stoneware mug: speckled glaze, a darker dipped rim with drips, a raw clay foot and a thick handle",
    source: "the sill and bench mugs in room-cottage2.js / room-speedway2.js / room-observatory2.js, redrawn bigger and richer",
    draw(v, k) {
      const { ol, ink, P } = k, c = MUGS[v];
      const body = "M-14,-31 C-14.6,-21 -14.6,-9 -13.4,-3.4 C-13,-1.2 -11.4,0 -9,0 H5 C7.4,0 9,-1.2 9.4,-3.4 C10.6,-9 10.6,-21 10,-31 Z";
      const handle = "M9.8,-25.4 C19.2,-26.6 19.6,-8.6 9.8,-9.6";
      const dip = "M-14.2,-31 C-14.3,-27 -14.4,-24.6 -14.4,-22.6 C-12.6,-21.4 -11.2,-21.6 -10,-22.8 C-8.4,-24.2 -7,-22.4 -6.4,-19.8 C-6,-18.2 -4.4,-18.4 -4.2,-20.4 C-4,-22.6 -2.2,-23.6 .2,-22.4 C2.2,-21.4 3.4,-21.2 4.6,-22.6 C5.8,-23.8 7.4,-22.8 7.8,-21 C8.2,-19.6 9.8,-19.8 10.4,-21.6 C10.4,-24.6 10.2,-27.4 10,-31 Z";
      const flecks = [[-10.6, -16], [-7.4, -12.2], [-2.4, -15.4], [1.6, -10.4], [5.4, -15.6], [-9.4, -7.4], [-4.6, -5.6], [3, -6.2], [6.4, -9.4], [-12, -11.4], [-1.4, -18.6], [-5.6, -9.4], [.4, -13.2], [3.6, -17.6], [-11.4, -4.8], [5.6, -4.6], [-8.6, -17.2]];
      return `<path d="${handle}" fill="none" stroke="${P.O}" stroke-width="7" stroke-linecap="round"/><path d="${handle}" fill="none" stroke="${c.b}" stroke-width="4" stroke-linecap="round"/>` +
        `<path d="M12.8,-23.6 C16,-22 16.2,-13.4 13.4,-11.8" ${ink(c.s, 1.3)}/>` +
        `<path d="${body}" fill="${c.b}"/>` +
        `<path d="M10,-31 C10.6,-21 10.6,-9 9.4,-3.4 C9,-1.2 7.4,0 5,0 H3.4 C5.6,-1.6 6.6,-6 6.8,-12 C7,-20 6.8,-26 6.6,-30.4 Z" fill="${c.s}"/>` +
        flecks.map(([x, y], i) => `<path d="M${x},${y} l${i % 2 ? .5 : .3},${i % 3 ? .2 : -.3}" ${ink(c.fleck, i % 3 ? .9 : .7)} opacity=".7"/>`).join("") +
        // the dipped rim with its drips, then the raw clay foot
        `<path d="${dip}" fill="${c.d}"/><path d="M10,-30.4 C10.2,-27 10.4,-24 10.4,-21.6 C9.8,-19.8 8.4,-19.6 8,-20.8 C8.6,-24 8.4,-27.6 7.6,-30.4 Z" fill="${c.ds}"/>` +
        `<path d="M-12.6,-28.6 C-12.8,-27 -12.8,-25.4 -12.6,-24" ${ink(c.dl, 1.3)}/>` +
        `<path d="M-13.3,-3.6 C-13,-1.2 -11.4,0 -9,0 H5 C7.4,0 9,-1.2 9.3,-3.6 Z" fill="#c9a47a"/><path d="M-13.2,-3.6 H9.2" ${ink("#a8845a", .9)}/>` +
        `<path d="M-12.4,-18.6 C-12.8,-13 -12.6,-8.6 -11.8,-5.6" ${ink(c.l, 1.6)}/>` +
        `<path d="${body}" fill="none" ${ol()}/>` +
        `<ellipse cx="-2" cy="-31" rx="12" ry="3.1" fill="${c.dl}" ${ol(1.4)}/><path d="M-12,-30.6 C-8,-33 4,-33 8,-30.6 C4,-29 -8,-29 -12,-30.6 Z" fill="${c.ds}"/>`;
    },
  });

  // ---------- sunflower seeds ----------
  // one striped seed, pointed at its tip (local -y), blunt at its base; long 20, wide 9 at k = 1
  function seed(x, y, rot, k, kit) {
    const { ol, ink } = kit;
    return `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${rot}) scale(${k})">` +
      `<path d="M0,-10 C3.2,-7 4.8,-.6 4.6,4.4 C4.4,8.2 2.4,10 0,10 C-2.4,10 -4.4,8.2 -4.6,4.4 C-4.8,-.6 -3.2,-7 0,-10 Z" fill="#5f5650" ${ol(1.3 / k)}/>` +
      `<path d="M.8,-8.6 C3.2,-5.4 4.2,0 3.8,5 C3.6,7.6 2.2,9 .4,9.2 C2,7 2.6,1 .8,-8.6 Z" fill="#463f3b"/>` +
      `<path d="M-2.1,-5.6 C-2.8,-1 -2.8,4 -2.1,8 M2.1,-5.6 C2.6,-1 2.6,4 2,7.8" ${ink("#e6dac2", 1.15 / k * .9)}/>` +
      `<path d="M0,-7.4 C-.3,-2 -.3,3 0,8.6" ${ink("#b8ab96", .8 / k * .9)}/>` +
      `<path d="M-3.4,-3 C-3.8,0 -3.8,2.6 -3.5,4.4" ${ink("#7a6e66", .9 / k * .9)}/></g>`;
  }
  A.add("sunflower-seeds", {
    variants: 2, line: 1.3,
    about: "striped sunflower seeds: a small heap, or one big seed",
    source: "hamster-tubes/js/art.js (wpSeed, the striped seed of the page wallpaper), refined",
    draw(v, k) {
      if (v === 1) return `<ellipse cx="0" cy="-.6" rx="14" ry="1.8" fill="#5a3e2a" opacity=".16"/>` + seed(0, -15, 50, 1.62, k);
      // the heap, back to front
      const heap = [[-8, -17, -35, 1], [7, -18, 32, 1], [-1, -22, 85, .95], [-13, -8, 105, .95], [12, -8, 70, .95],
        [-3, -11, -15, 1], [5, -6.6, 112, .98], [-8, -5, 68, .96], [15.6, -4.2, 150, .78]];
      return `<ellipse cx="0" cy="-.4" rx="19" ry="2.2" fill="#5a3e2a" opacity=".16"/>` + heap.map(([x, y, r, s]) => seed(x, y, r, s, k)).join("");
    },
  });

  // ---------- lanterns ----------
  A.add("lantern", {
    variants: 3, line: 1.6,
    about: "lanterns: a red paper lantern with its loop and tassel, a standing hurricane oil lantern with a wire bail, a hanging brass candle lantern with its ring",
    source: "lantern-festival/js/art.js lantern() (paper), room-fair2.js / room-harbour2.js lantern() and room-conservatory.js lanternBody() (brass), refined",
    draw(v, k) {
      const { ol, ink, P } = k, B = P.brass;
      if (v === 0) {   // paper lantern: loop, cord, brass caps, a ribbed paper body, a tassel
        return `<ellipse cx="0" cy="-37.6" rx="2.1" ry="2.1" fill="none" ${ol(1.3)}/><path d="M0,-35.5 V-33.4" ${ol(1.3)}/>` +
          `<path d="M-15,-21.4 C-15,-29 -8.6,-33.2 0,-33.2 C8.6,-33.2 15,-29 15,-21.4 C15,-13.8 8.6,-9.4 0,-9.4 C-8.6,-9.4 -15,-13.8 -15,-21.4 Z" fill="#c9574a"/>` +
          `<path d="M4,-33 C11,-31.6 15,-27 15,-21.4 C15,-15.8 11,-11 4,-9.8 C8.4,-13 9.6,-17 9.6,-21.4 C9.6,-25.8 8.4,-29.8 4,-33 Z" fill="#a8463c"/>` +
          `<path d="M-4,-32.8 C-11,-31.2 -13.6,-26 -13.4,-21.4 C-13.4,-18 -12.4,-15 -10.6,-13 C-11.2,-16 -11.2,-19 -10.8,-22 C-10.2,-27 -7.8,-30.6 -4,-32.8 Z" fill="#dc7a62"/>` +
          `<path d="M-6.4,-32.6 C-11.6,-27 -11.6,-15.8 -6.4,-10 M6.4,-32.6 C11.6,-27 11.6,-15.8 6.4,-10 M0,-33 V-9.6" ${ink("#8e3c32", 1.1)}/>` +
          `<path d="M-14.2,-25.4 C-6,-23.8 6,-23.8 14.2,-25.4 M-14.2,-17.4 C-6,-19 6,-19 14.2,-17.4" ${ink("#e8a090", .9)}/>` +
          `<path d="M-15,-21.4 C-15,-29 -8.6,-33.2 0,-33.2 C8.6,-33.2 15,-29 15,-21.4 C15,-13.8 8.6,-9.4 0,-9.4 C-8.6,-9.4 -15,-13.8 -15,-21.4 Z" fill="none" ${ol()}/>` +
          `<rect x="-6.4" y="-35" width="12.8" height="3.4" rx="1" fill="${B[0]}" ${ol(1.2)}/><path d="M-5,-34.2 H2" ${ink(B[2], .9)}/>` +
          `<rect x="-5.4" y="-10.8" width="10.8" height="3.2" rx="1" fill="${B[0]}" ${ol(1.2)}/>` +
          `<path d="M0,-7.6 V-6" ${ol(1.2)}/><path d="M-1.8,-6.2 H1.8 L3.2,-.4 C1.2,.4 -1.2,.4 -3.2,-.4 Z" fill="${P.marigold}" ${ol(1.1)}/>` +
          `<path d="M-1,-4.6 L-1.6,-1 M1,-4.6 L1.6,-1 M0,-4.6 V-.6" ${ink("#b87a2a", .8)}/>`;
      }
      if (v === 1) {   // hurricane lantern: wire bail, vented cap, glass globe with a flame, guard wires, a red fount
        const red = "#b85a4a", redS = "#94463a", redL = "#cc7464";
        return `<ellipse cx="0" cy="-.6" rx="15" ry="1.8" fill="#5a3e2a" opacity=".16"/>` +
          `<path d="M-11.6,-11 C-12.6,-46 12.6,-46 11.6,-11" fill="none" stroke="${P.O}" stroke-width="2.8" stroke-linecap="round"/><path d="M-11.6,-11 C-12.6,-46 12.6,-46 11.6,-11" fill="none" stroke="${P.iron}" stroke-width="1.1" stroke-linecap="round"/>` +
          // the globe
          `<path d="M-5.4,-28.2 C-11.6,-24.4 -11.8,-14.6 -7.8,-10.6 H7.8 C11.8,-14.6 11.6,-24.4 5.4,-28.2 Z" fill="#b9d6d3" ${ol(1.4)}/>` +
          `<path d="M3.6,-27.4 C9.8,-23.4 9.8,-14.4 6.6,-11 H8 C11.4,-14.6 11.4,-23.6 5.4,-28 Z" fill="#9cc0bc"/>` +
          `<path d="M-1.6,-13 H1.6 V-15.6 H-1.6 Z" fill="${B[1]}" ${ol(.9)}/>` +
          `<path d="M0,-25 C-2.6,-22 -3,-18.6 -2.2,-17 C-1.6,-15.8 1.6,-15.8 2.2,-17 C3,-18.6 2.6,-22 0,-25 Z" fill="${P.marigold}" ${ol(.9)}/><path d="M0,-21.4 C-1,-20 -1.1,-18.4 0,-17.4 C1.1,-18.4 1,-20 0,-21.4 Z" fill="#fff3d6"/>` +
          `<path d="M-7.4,-24.6 C-8.6,-21.6 -8.6,-17.6 -7.2,-14.6" ${ink("#e8f2ee", 1.5)}/>` +
          // guard wires over the glass
          `<path d="M-6.6,-29 C-13.8,-24 -13.6,-14 -9,-9.6 M6.6,-29 C13.8,-24 13.6,-14 9,-9.6 M-2.4,-29 C-4.2,-24 -4.2,-15 -3,-10 M2.4,-29 C4.2,-24 4.2,-15 3,-10" ${ink(P.iron, 1.1)}/>` +
          // the vented cap and its little chimney
          `<path d="M-7.4,-28 L-5,-32.2 H5 L7.4,-28 Z" fill="${red}" ${ol(1.3)}/><path d="M-4.4,-31 V-29 M-1.5,-31 V-29 M1.5,-31 V-29 M4.4,-31 V-29" ${ink(redS, 1)}/>` +
          `<rect x="-2.6" y="-35.2" width="5.2" height="3.2" rx=".8" fill="${redL}" ${ol(1.2)}/>` +
          // the fount (the oil tank) and its burner collar
          `<rect x="-9" y="-11.4" width="18" height="2.4" rx="1" fill="${B[0]}" ${ol(1.2)}/>` +
          `<path d="M-12.4,-8.6 C-14,-6 -13.8,-2 -11.4,-.6 H11.4 C13.8,-2 14,-6 12.4,-8.6 Z" fill="${red}" ${ol(1.5)}/>` +
          `<path d="M12.4,-8.6 C14,-6 13.8,-2 11.4,-.6 H8.6 C10.6,-2.4 10.8,-6 9.6,-8.6 Z" fill="${redS}"/><path d="M-11.2,-6.8 C-11.6,-5 -11.2,-3.4 -10.2,-2.4" ${ink(redL, 1.3)}/>` +
          `<path d="M-12.4,-8.6 H12.4" ${ol(1.2)}/>`;
      }
      // a hanging brass candle lantern: ring, finial, pyramid roof, four glazed panes with a candle, a base tray and a drop
      return `<ellipse cx="0" cy="-37.4" rx="2.2" ry="2.2" fill="none" ${ol(1.3)}/><path d="M0,-35.2 V-33.6" ${ol(1.3)}/>` +
        `<path d="M-2,-33.8 H2 L2.6,-31.6 H-2.6 Z" fill="${B[0]}" ${ol(1)}/>` +
        `<path d="M-3,-31.8 H3 L11.6,-25.2 H-11.6 Z" fill="${B[0]}" ${ol(1.4)}/><path d="M1,-31.4 H3 L11,-25.6 H6 Z" fill="${B[1]}"/><path d="M-2.6,-30.4 L-8.4,-26" ${ink(B[2], 1)}/>` +
        `<rect x="-12.4" y="-25.6" width="24.8" height="2.6" rx="1" fill="${B[1]}" ${ol(1.3)}/>` +
        `<rect x="-10" y="-23" width="20" height="15.6" fill="#b9d6d3" ${ol(1.4)}/>` +
        `<path d="M3,-23 H10 V-7.4 H3 Z" fill="#9cc0bc"/>` +
        // the candle inside
        `<rect x="-2.6" y="-15.4" width="5.2" height="7.6" rx=".6" fill="${P.paper}" ${ol(1)}/><path d="M1.2,-15 V-8" ${ink("#d8cbb0", 1)}/>` +
        `<path d="M0,-21.6 C-2,-19.6 -2.2,-17.6 -1.4,-16.6 C-.8,-15.8 .8,-15.8 1.4,-16.6 C2.2,-17.6 2,-19.6 0,-21.6 Z" fill="${P.marigold}" ${ol(.8)}/><path d="M0,-19 C-.6,-18.2 -.6,-17.4 0,-16.8 C.6,-17.4 .6,-18.2 0,-19 Z" fill="#fff3d6"/>` +
        `<path d="M-8.4,-21.2 L-6,-18.4" ${ink("#e8f2ee", 1.4)}/>` +
        // the brass frame posts over the glass
        `<path d="M-10,-23 V-7.4 M10,-23 V-7.4 M-3.4,-23 V-15.6 M3.4,-23 V-15.6" ${ink(B[1], 1.6)}/><path d="M-10,-23 V-7.4" ${ink(B[2], .7)}/>` +
        `<path d="M-12,-7.6 H12 L10,-4.2 H-10 Z" fill="${B[0]}" ${ol(1.4)}/><path d="M6,-7.2 H11.6 L9.8,-4.6 H5 Z" fill="${B[1]}"/>` +
        `<path d="M-3,-4.2 H3 L1.4,-1.2 H-1.4 Z" fill="${B[1]}" ${ol(1.1)}/><path d="M0,-1.2 C-1.2,-1 -1.2,.6 0,.6 C1.2,.6 1.2,-1 0,-1.2 Z" fill="${B[0]}" ${ol(.9)}/>`;
    },
  });

  // ---------- books ----------
  const COVERS = {
    red: { b: "#b85a4a", s: "#94463a", l: "#cc7a68", band: "#d4a843" },
    indigo: { b: "#4f6688", s: "#3e5272", l: "#6a80a0", band: "#d4a843" },
    moss: { b: "#7d8f55", s: "#65763f", l: "#97a86c", band: "#e6cc96" },
    mustard: { b: "#d4a843", s: "#b38a30", l: "#e2c06a", band: "#8a5a3a" },
  };
  const PAGE = "#f5ecd6", PAGE_S = "#e6d8bc", PAGE_L = "#d8cbb0";
  const pt = (a) => a.map(([x, y]) => `${r1(x)},${r1(y)}`).join(" ");
  // a book lying on its side, seen from the front and a little above. (x, y): the front-bottom-left corner, L long,
  // T thick, (dx, dy) the depth going back; spine at the left end (rounded, with a headband), the head and the
  // fore-edge show their big cream page blocks between the thin cover boards
  function lying(x, y, L, T, dx, dy, c, kit, w = 1.4) {
    const { ol, ink } = kit, bt = Math.max(1.3, T * .15), R = x + L;
    // the fore-edge (the right end), in shade, with its page block
    let s = `<polygon points="${pt([[R, y], [R, y - T], [R + dx, y - T + dy], [R + dx, y + dy]])}" fill="${c.s}" ${ol(w)}/>` +
      `<polygon points="${pt([[R, y - bt], [R, y - T + bt], [R + dx - .4, y - T + bt + dy], [R + dx - .4, y - bt + dy]])}" fill="${PAGE_S}"/>`;
    for (let i = 1; i < Math.max(2, Math.round(T / 2.6)); i++) { const yy = y - bt - (T - 2 * bt) * i / Math.max(2, Math.round(T / 2.6)); s += `<path d="M${r1(R + .5)},${r1(yy + dy * .06)} L${r1(R + dx - .8)},${r1(yy + dy * .94)}" ${ink(PAGE_L, .7)}/>`; }
    // the top cover, lit, with a blind-stamped frame and a little title plate
    const tl = [x + .6, y - T], tr = [R, y - T], br = [R + dx, y - T + dy], bl = [x + .6 + dx, y - T + dy];
    const at = (u, t) => [tl[0] + (tr[0] - tl[0]) * u + dx * t, tl[1] + dy * t];
    s += `<polygon points="${pt([tl, tr, br, bl])}" fill="${c.l}" ${ol(w)}/>` +
      `<polygon points="${pt([at(.14, .2), at(.94, .2), at(.94, .8), at(.14, .8)])}" ${ink(c.b, .9)}/>` +
      `<polygon points="${pt([at(.38, .38), at(.72, .38), at(.72, .62), at(.38, .62)])}" fill="${c.band}" opacity=".9"/>` +
      `<path d="M${r1(at(.07, 0)[0])},${r1(at(.07, 0)[1])} L${r1(at(.07, 1)[0])},${r1(at(.07, 1)[1])}" ${ink(c.s, 1)}/>`;
    // the head: the rounded spine at the left, the page block between the boards
    s += `<path d="M${r1(x + 3)},${r1(y - T)} H${r1(R)} V${r1(y)} H${r1(x + 3)} C${r1(x - 1.2)},${r1(y)} ${r1(x - 1.2)},${r1(y - T)} ${r1(x + 3)},${r1(y - T)} Z" fill="${c.b}" ${ol(w)}/>` +
      `<rect x="${r1(x + 3.4)}" y="${r1(y - T + bt)}" width="${r1(L - 4.2)}" height="${r1(T - 2 * bt)}" fill="${PAGE}"/>` +
      `<path d="M${r1(x + 3.4)},${r1(y - T + bt)} V${r1(y - bt)}" ${ink(c.band, 1.1)}/>` +
      `<path d="M${r1(x + 3.4)},${r1(y - T + bt + .5)} H${r1(R - .8)}" ${ink(PAGE_S, .9)}/>`;
    const n = Math.max(1, Math.round((T - 2 * bt) / 2.6));
    for (let i = 1; i <= n; i++) s += `<path d="M${r1(x + 5.4)},${r1(y - T + bt + (T - 2 * bt) * i / (n + 1))} H${r1(R - 2)}" ${ink(PAGE_L, .7)}/>`;
    s += `<path d="M${r1(x + .6)},${r1(y - T * .78)} C${r1(x - .2)},${r1(y - T * .6)} ${r1(x - .2)},${r1(y - T * .4)} ${r1(x + .6)},${r1(y - T * .22)}" ${ink(c.l, 1)}/>`;
    return s;
  }
  // a standing book, front cover toward you, the rounded spine on the left side and the page block on top
  function standing(c, kit) {
    const { ol, ink } = kit, dx = -7, dy = -6, x0 = -7, x1 = 14, y0 = 0, y1 = -33;
    const top = (u, t) => [x0 + (x1 - x0) * u + dx * t, y1 + dy * t];
    let s = `<ellipse cx="2" cy="-.4" rx="15" ry="1.6" fill="#5a3e2a" opacity=".16"/>`;
    // the spine side (lit from the left), its raised bands following the top edge
    s += `<path d="M${x0},${y0} V${y1} L${x0 + dx},${y1 + dy} V${y0 + dy} C${x0 + dx - 1.4},${y0 + dy + 2} ${x0 - 1.4},${y0 + 1.2} ${x0},${y0} Z" fill="${c.l}" ${ol()}/>`;
    for (const yy of [-28.4, -25.6, -6, -3.2]) s += `<path d="M${x0 - .4},${yy} L${x0 + dx + .4},${r1(yy + dy)}" ${ink(c.band, 1.1)}/>`;
    s += `<polygon points="${pt([[x0 - .9, -20], [x0 + dx + .9, -20 + dy], [x0 + dx + .9, -12 + dy], [x0 - .9, -12]])}" fill="${PAGE}" opacity=".92"/>` +
      `<path d="M${x0 - 2.6},-15.4 L${x0 + dx + 2.6},${r1(-15.4 + dy * (dx + 5.2) / dx)}" ${ink("#8a6a4a", .9)}/>`;
    // the top: the boards' edges and the big cream page block between them
    s += `<polygon points="${pt([[x0, y1], [x1, y1], top(1, 1), top(0, 1)])}" fill="${c.b}" ${ol()}/>` +
      `<polygon points="${pt([top(.03, .16), top(.96, .16), top(.96, .84), top(.03, .84)])}" fill="${PAGE}"/>` +
      `<path d="M${r1(top(.2, .5)[0])},${r1(top(.2, .5)[1])} L${r1(top(.92, .5)[0])},${r1(top(.92, .5)[1])} M${r1(top(.3, .3)[0])},${r1(top(.3, .3)[1])} L${r1(top(.9, .3)[0])},${r1(top(.9, .3)[1])} M${r1(top(.3, .7)[0])},${r1(top(.3, .7)[1])} L${r1(top(.9, .7)[0])},${r1(top(.9, .7)[1])}" ${ink(PAGE_L, .7)}/>`;
    // the front cover: base colour, a shade strip at the fore-edge, a stamped frame, a title plate and a little gilt diamond
    s += `<rect x="${x0}" y="${y1}" width="${x1 - x0}" height="${y0 - y1}" fill="${c.b}" ${ol()}/>` +
      `<rect x="${x1 - 3}" y="${y1 + .8}" width="2.2" height="${y0 - y1 - 1.6}" fill="${c.s}"/>` +
      `<rect x="${x0 + 2.6}" y="${y1 + 3}" width="${x1 - x0 - 6.6}" height="${y0 - y1 - 6}" rx=".6" ${ink(c.s, 1)}/>` +
      `<rect x="${x0 + 5.6}" y="${y1 + 7.4}" width="${x1 - x0 - 12.6}" height="7.4" rx=".8" fill="${PAGE}" ${ol(.9)}/>` +
      `<path d="M${x0 + 7.6},${y1 + 10} H${x1 - 9} M${x0 + 8.6},${y1 + 12.4} H${x1 - 10}" ${ink("#8a6a4a", .9)}/>` +
      `<path d="M${(x0 + x1 - 3) / 2},${y1 + 19} l3.2,3.6 l-3.2,3.6 l-3.2,-3.6 Z" fill="${c.band}"/>` +
      `<path d="M${x0 + 1.2},${y1 + 1.6} V${y0 - 1.6}" ${ink(c.s, 1.2)}/>`;
    return s;
  }
  A.add("book", {
    variants: 3, line: 1.6,
    about: "books with real thickness: a standing book (spine, cover, page block), one lying on its side, a stack of three with a ribbon",
    source: "room-booknook2.js flatBook()/upBook2() and room-cottage2.js spineBook()/flatBook() (the strict-Picky books), redrawn in 3/4",
    draw(v, k) {
      if (v === 0) return standing(COVERS.red, k);
      if (v === 1) return `<ellipse cx="0" cy="-.4" rx="19" ry="1.8" fill="#5a3e2a" opacity=".16"/>` + lying(-18, 0, 31, 11, 5, -10, COVERS.indigo, k, 1.6);
      // the stack: varied sizes, small offsets, a ribbon from the middle book over the bottom one
      return `<ellipse cx="0" cy="-.4" rx="19" ry="1.8" fill="#5a3e2a" opacity=".16"/>` +
        lying(-18, 0, 32, 9, 4, -6, COVERS.moss, k) +
        `<path d="M3.2,-10 V-3.6 L4.6,-5 L6,-3.6 V-10 Z" fill="${k.P.poppy}" ${k.ol(.9)}/>` +
        lying(-14.4, -9, 26, 7.4, 4, -5.6, COVERS.mustard, k) +
        `<path d="M3.2,-12 V-9.4 M6,-12 V-9.4" ${k.ink(k.P.poppy, 1.2)}/>` +
        lying(-16.4, -16.4, 28, 8, 4, -6, COVERS.indigo, k);
    },
  });
})();

/* ---- group C: fern-pot, sword-fern, posy, dried-flowers, gem ---- */
(function () {
  "use strict";
  const O = "#7a4e32";
  const n2 = (v) => Math.round(v * 100) / 100;
  const pt = (p) => `${n2(p[0])},${n2(p[1])}`;
  // a leaf / leaflet pointing up from 0,0 (from room-conservatory.js leafP)
  const leafP = (l, w) => `M0,0 C${n2(w)},${n2(-l * .3)} ${n2(w)},${n2(-l * .75)} 0,${n2(-l)} C${n2(-w)},${n2(-l * .75)} ${n2(-w)},${n2(-l * .3)} 0,0Z`;
  const at = (x, y, r, body) => `<g transform="translate(${n2(x)} ${n2(y)}) rotate(${n2(r)})">${body}</g>`;
  // draw a list of shapes twice: an outline-coloured underlay (the silhouette line) and the flat fills on top,
  // so a leafy or feathery thing gets ONE clean outer outline and no outline between its own leaflets
  const silhouette = (shapes, w) => `<g fill="${O}" stroke="${O}" stroke-width="${n2(w)}" stroke-linejoin="round">${shapes.map((s) => `<path d="${s.d}" transform="${s.t}"/>`).join("")}</g>` +
    shapes.map((s) => `<path d="${s.d}" transform="${s.t}" fill="${s.f}"/>`).join("");

  // ------------------------------------------------------------------ ferns
  const G = { deep: "#4f7a45", fern: "#5d8a50", mid: "#6e9a52", light: "#97b872", rib: "#3f6338", back: "#46703e" };
  // a Boston fern frond (room-conservatory.js fernFrond, ported to box units): an arching rib along +x turned by a,
  // with PAIRED leaflets that taper to the tip; based at (x, y)
  function fernFrond(x, y, len, a, back) {
    const P0 = [0, 0], P1 = [len * .5, -len * .16], P2 = [len, len * .14];
    const bz = (t) => [(1 - t) * (1 - t) * P0[0] + 2 * (1 - t) * t * P1[0] + t * t * P2[0], (1 - t) * (1 - t) * P0[1] + 2 * (1 - t) * t * P1[1] + t * t * P2[1]];
    const tan = (t) => Math.atan2(2 * (1 - t) * (P1[1] - P0[1]) + 2 * t * (P2[1] - P1[1]), 2 * (1 - t) * (P1[0] - P0[0]) + 2 * t * (P2[0] - P1[0]));
    const n = Math.max(8, Math.round(len / 1.6)), sh = [];
    const tr = (p, r) => `translate(${n2(x)} ${n2(y)}) rotate(${n2(a)}) translate(${pt(p).replace(",", " ")}) rotate(${n2(r)})`;
    for (let i = 1; i <= n; i++) {
      const t = i / (n + 1), p = bz(t), th = tan(t) * 180 / Math.PI, l = len * .17 * (1 - t * .78) + 1.1, w = l * .28;
      sh.push({ d: leafP(l, w), t: tr(p, th + 90 + 60), f: back ? G.deep : G.fern });
      sh.push({ d: leafP(l, w), t: tr(p, th + 90 - 60), f: back ? (i % 2 ? G.fern : G.deep) : (i % 2 ? G.mid : G.light) });
    }
    const tip = bz(1);
    sh.push({ d: leafP(2, .6), t: tr(tip, tan(1) * 180 / Math.PI + 90), f: back ? G.fern : G.mid });
    const end = bz(.97);
    return silhouette(sh, .9) + `<path d="M0,0 Q${pt(P1)} ${pt(end)}" transform="translate(${n2(x)} ${n2(y)}) rotate(${n2(a)})" fill="none" stroke="${G.rib}" stroke-width=".8" stroke-linecap="round"/>`;
  }
  // a sword fern frond: long and nearly straight, with even oblong pinnae that alternate sides and taper only at the tip
  function swordFrond(x, y, len, a, back) {
    const P0 = [0, 0], P1 = [len * .55, -len * .05], P2 = [len, len * .07];
    const bz = (t) => [(1 - t) * (1 - t) * P0[0] + 2 * (1 - t) * t * P1[0] + t * t * P2[0], (1 - t) * (1 - t) * P0[1] + 2 * (1 - t) * t * P1[1] + t * t * P2[1]];
    const tan = (t) => Math.atan2(2 * (1 - t) * (P1[1] - P0[1]) + 2 * t * (P2[1] - P1[1]), 2 * (1 - t) * (P1[0] - P0[0]) + 2 * t * (P2[0] - P1[0]));
    const n = Math.round(len / 1.25), sh = [];
    const tr = (p, r) => `translate(${n2(x)} ${n2(y)}) rotate(${n2(a)}) translate(${pt(p).replace(",", " ")}) rotate(${n2(r)})`;
    for (let i = 2; i <= n; i++) {
      const t = i / (n + 1), p = bz(t), th = tan(t) * 180 / Math.PI, side = i % 2 ? 1 : -1;
      const l = 3.7 * (t > .55 ? 1 - (t - .55) / .45 * .72 : t < .14 ? .75 : 1), w = l * .23;
      sh.push({ d: leafP(l, w), t: tr(p, th + 90 + side * 62), f: back ? (side > 0 ? G.deep : G.back) : (side > 0 ? G.fern : (i % 4 < 2 ? G.mid : G.light)) });
    }
    sh.push({ d: leafP(2, .55), t: tr(bz(1), tan(1) * 180 / Math.PI + 90), f: back ? G.fern : G.mid });
    return silhouette(sh, .85) + `<path d="M0,0 Q${pt(P1)} ${pt(bz(.98))}" transform="translate(${n2(x)} ${n2(y)}) rotate(${n2(a)})" fill="none" stroke="${G.rib}" stroke-width=".8" stroke-linecap="round"/>`;
  }
  // a clay pot, foot at 0 (room-conservatory.js pot(), in box units): w wide at the top, h tall below the rim;
  // c = [body, shade, light, rim]; the rim band sits from -h-4 to -h
  function pot(w, h, c, k, glaze) {
    const t = w / 2, b = t - 2.6, body = `M${-t},${-h} L${-b},0 H${b} L${t},${-h}Z`;
    return `<ellipse cx="0" cy=".2" rx="${n2(b + 4)}" ry="1.6" fill="#5a3e2a" opacity=".16"/>` +
      `<path d="${body}" fill="${c[0]}"/>` +
      `<path d="M${n2(t - .4)},${-h} L${n2(b - .2)},0 H${n2(b - 3.6)} L${n2(t - 4.4)},${-h}Z" fill="${c[1]}"/>` +
      `<path d="M${n2(-t + 2.1)},${n2(-h + 1.6)} L${n2(-b + 1.8)},-1.8" ${k.ink(c[2], glaze ? 1.8 : 1.3)}/>` +
      (glaze ? `<path d="M${n2(-t + 1.6)},${n2(-h * .55)} H${n2(t - 2)}" stroke="${c[4]}" stroke-width="1.6"/>` : `<path d="M${n2(-t + 1.5)},${n2(-h + 2.4)} Q0,${n2(-h + 3.4)} ${n2(t - 1.5)},${n2(-h + 2.4)}" ${k.ink(c[2], .8)} opacity=".6"/>`) +
      `<path d="M${n2(-t + .8)},${n2(-h + .9)} H${n2(t - .8)}" ${k.ink(c[1], 1.3)}/>` +
      `<path d="M${n2(-b - .2)},-2.4 H${n2(b + .2)}" ${k.ink(c[1], 1)}/>` +
      `<path d="${body}" fill="none" ${k.ol(1.5)}/>` +
      `<rect x="${n2(-t - 1.6)}" y="${-h - 4}" width="${n2(w + 3.2)}" height="4.2" rx="1" fill="${c[3]}" ${k.ol(1.4)}/>` +
      `<path d="M${n2(-t - .4)},${-h - 2.9} H${n2(t + .4)}" ${k.ink(c[2], .8)}/>` +
      `<path d="M${n2(t - 2.6)},${-h - 1.1} H${n2(t + .6)}" ${k.ink(c[1], .9)}/>`;
  }
  const POTS = [
    ["#c9774f", "#a95f3c", "#dd9670", "#d58a62"],               // terracotta
    ["#4f6688", "#3f5574", "#8fa6c2", "#6a7fa0", "#7d97b5"],     // blue glaze (the conservatory's)
  ];
  HOUSE_PROPS.add("fern-pot", {
    variants: 2, line: 1.6,
    about: "a Boston fern in a clay pot: arching fronds of paired leaflets on a midrib, two spilling over the rim",
    source: "arcade/js/room-conservatory.js fernFrond() + pot() (the Fernery's Boston fern), refined; replaces COZY_ROOMS.refined.fern's leaf-blob fronds",
    draw(v, k) {
      const by = -18.6;
      let s = `<ellipse cx="0" cy="${by}" rx="8.6" ry="1.3" fill="#5a3e2a"/>`;
      // back fronds (darker), then the upright front ones
      s += [[-150, 17], [-114, 18], [-66, 18], [-30, 17]].map(([a, l]) => fernFrond(0, by, l, a, true)).join("");
      s += [[-130, 17], [-91, 19], [-52, 17]].map(([a, l]) => fernFrond(0, by + .3, l, a, false)).join("");
      s += pot(19, 14, POTS[v], k, v === 1);
      // two fronds spilling over the front of the rim
      s += fernFrond(-2.5, by + 1, 16, -172, false) + fernFrond(2.5, by + 1, 16, -8, false);
      return s;
    },
  });

  // a woven basket, foot at 0, top at -13
  function basket(k) {
    const body = "M-12,-13 L-10,0 H10 L12,-13Z", W = "#c9a26a", Sd = "#a8823a", L = "#dcbd84";
    let s = `<ellipse cx="0" cy=".2" rx="14" ry="1.6" fill="#5a3e2a" opacity=".16"/><path d="${body}" fill="${W}"/>`;
    // basket weave: rows of short stakes, each row offset by half a stake (no stripes: a woven texture)
    const rows = [-10.6, -7.4, -4.2, -1.2];
    rows.forEach((y, r) => {
      const half = 11.6 - (y + 13) * .15;
      s += `<path d="M${n2(-half)},${n2(y + 1.6)} H${n2(half)}" ${k.ink(Sd, .7)}/>`;
      for (let x = -half + (r % 2 ? 1.5 : 0); x < half - .5; x += 3) {
        s += `<path d="M${n2(x + .5)},${n2(y)} q1,-.9 2,0" ${k.ink(L, .8)}/>`;
        s += `<path d="M${n2(x + .1)},${n2(y - 1.4)} V${n2(y + 1.4)}" ${k.ink(Sd, .6)}/>`;
      }
    });
    s += `<path d="M11.6,-13 L9.7,-.3 H6.6 L8.4,-13Z" fill="${Sd}" opacity=".45"/>`;
    s += `<path d="${body}" fill="none" ${k.ol(1.5)}/>`;
    // a rolled rim, twisted like rope
    s += `<rect x="-13.4" y="-15.6" width="26.8" height="3.6" rx="1.8" fill="#b8915a" ${k.ol(1.3)}/>`;
    for (let x = -12; x < 12.5; x += 2.2) s += `<path d="M${n2(x)},-12.6 l1.4,-2.2" ${k.ink(Sd, .7)}/>`;
    s += `<path d="M-12,-14.9 H2" ${k.ink(L, .7)}/>`;
    return s;
  }
  // a tall stoneware crock with a blue band, foot at 0, top at -15
  function crock(k) {
    const body = "M-10,-14 C-11,-9 -11,-4 -9,0 H9 C11,-4 11,-9 10,-14Z";
    return `<ellipse cx="0" cy=".2" rx="12" ry="1.6" fill="#5a3e2a" opacity=".16"/><path d="${body}" fill="#e6dcc4"/>` +
      `<path d="M10,-14 C11,-9 11,-4 9,0 H5.6 C7.4,-4 7.6,-9 6.8,-14Z" fill="#cfc3a6"/>` +
      `<path d="M-10.6,-9.6 C-10.8,-8 -10.8,-6.6 -10.6,-5.4 H10.6 C10.8,-6.6 10.8,-8 10.6,-9.6Z" fill="#7d97b5"/><path d="M6.6,-9.6 H10.6 C10.8,-8 10.8,-6.6 10.6,-5.4 H6.9Z" fill="#6a8a9e"/>` +
      `<path d="M-10.4,-8.6 H10.4" ${k.ink("#a3b8cc", .6)}/>` +
      `<path d="M-7.6,-12 C-8.4,-9 -8.4,-5 -7.2,-2" ${k.ink("#f5ecd6", 1.3)}/>` +
      `<path d="${body}" fill="none" ${k.ol(1.5)}/>` +
      `<rect x="-11" y="-16.2" width="22" height="3" rx="1.2" fill="#efe4cc" ${k.ol(1.3)}/><path d="M6,-14.2 H10.4" ${k.ink("#cfc3a6", .9)}/>`;
  }
  HOUSE_PROPS.add("sword-fern", {
    variants: 2, line: 1.6,
    about: "a tall upright sword fern: long straight fronds of even, alternating pinnae, in a woven basket or a stoneware crock",
    source: "arcade/js/room-conservatory.js (the Fernery's tall ferns: treeFern/bostonFern fronds), redrawn upright",
    draw(v, k) {
      const by = v ? -15.6 : -14.6;
      let s = `<ellipse cx="0" cy="${n2(by + .2)}" rx="9.5" ry="1.3" fill="#5a3e2a"/>`;
      s += [[-106, 22.5], [-74, 22]].map(([a, l]) => swordFrond(0, by, l * (v ? .95 : 1), a, true)).join("");
      s += [[-148, 15], [-120, 20], [-91, 23.5], [-61, 20], [-32, 15]].map(([a, l], i) => swordFrond(i === 0 ? -2 : i === 4 ? 2 : 0, by, l * (v ? .95 : 1), a, false)).join("");
      return s + (v ? crock(k) : basket(k));
    },
  });

  // ------------------------------------------------------------------ flowers
  const LIGHTDIR = [-.6, -.8];
  // a five-petal flower (a wild rose / primrose): notched round petals, shaded by which way each faces, a pale eye,
  // a marigold centre ringed with stamen ticks. c = [base, shade, light, vein]
  function flower5(x, y, r, c, rot, k) {
    let s = "";
    for (let i = 0; i < 5; i++) {
      const a = rot + i * 72, rad = (a - 90) * Math.PI / 180, dot = Math.cos(rad) * LIGHTDIR[0] + Math.sin(rad) * LIGHTDIR[1];
      const f = dot > .45 ? c[2] : dot < -.35 ? c[1] : c[0];
      s += at(x, y, a, `<path d="M0,0 C${n2(-r * .62)},${n2(-r * .2)} ${n2(-r * .72)},${n2(-r * .98)} ${n2(-r * .22)},${n2(-r)} Q0,${n2(-r * .82)} ${n2(r * .22)},${n2(-r)} C${n2(r * .72)},${n2(-r * .98)} ${n2(r * .62)},${n2(-r * .2)} 0,0Z" fill="${f}" ${k.ol(.85)}/>` +
        `<path d="M0,${n2(-r * .34)} V${n2(-r * .68)}" ${k.ink(c[3], .55)}/>`);
    }
    s += `<circle cx="${n2(x)}" cy="${n2(y)}" r="${n2(r * .42)}" fill="${c[4] || "#efe0b0"}"/>`;
    for (let i = 0; i < 7; i++) { const a = i * 51.4 * Math.PI / 180; s += `<path d="M${n2(x + Math.cos(a) * r * .3)},${n2(y + Math.sin(a) * r * .3)} L${n2(x + Math.cos(a) * r * .46)},${n2(y + Math.sin(a) * r * .46)}" ${k.ink("#a8743f", .55)}/>`; }
    return s + `<circle cx="${n2(x)}" cy="${n2(y)}" r="${n2(r * .24)}" fill="#e8a33a" ${k.ol(.6)}/>`;
  }
  // a daisy: many narrow petals round a domed centre (lit upper left, shaded lower right). c = [petal, petal shade, centre, centre shade]
  function daisy(x, y, r, c, k) {
    let s = "";
    const n = 13;
    for (let i = 0; i < n; i++) {
      const a = i * 360 / n + 8, rad = (a - 90) * Math.PI / 180, dot = Math.cos(rad) * LIGHTDIR[0] + Math.sin(rad) * LIGHTDIR[1];
      s += at(x, y, a, `<path d="M0,0 C${n2(-r * .22)},${n2(-r * .3)} ${n2(-r * .2)},${n2(-r * .92)} 0,${n2(-r)} C${n2(r * .2)},${n2(-r * .92)} ${n2(r * .22)},${n2(-r * .3)} 0,0Z" fill="${dot < -.3 ? c[1] : c[0]}" ${k.ol(.7)}/>`);
    }
    const cr = r * .36;
    return s + `<circle cx="${n2(x)}" cy="${n2(y)}" r="${n2(cr)}" fill="${c[2]}" ${k.ol(.8)}/>` +
      `<path d="M${n2(x + cr * .95)},${n2(y - cr * .3)} A${n2(cr * .95)},${n2(cr * .95)} 0 0 1 ${n2(x - cr * .3)},${n2(y + cr * .95)} A${n2(cr * .7)},${n2(cr * .7)} 0 0 0 ${n2(x + cr * .95)},${n2(y - cr * .3)}Z" fill="${c[3]}"/>` +
      `<path d="M${n2(x - cr * .5)},${n2(y - cr * .2)} l${n2(cr * .25)},${n2(-cr * .25)} M${n2(x - cr * .05)},${n2(y - cr * .45)} l${n2(cr * .25)},${n2(-cr * .05)}" ${k.ink("#f0c870", .55)}/>`;
  }
  // a closed bud on its stem tip, pointing along angle a (0 = up): a petal-coloured teardrop held by two sepals
  function bud(x, y, a, c, k) {
    return at(x, y, a, `<path d="M0,.6 C-2.2,-.6 -2.2,-3.6 0,-5.4 C2.2,-3.6 2.2,-.6 0,.6Z" fill="${c[0]}" ${k.ol(.8)}/><path d="M.4,-.6 C1,-2 .9,-3.4 0,-4.6" ${k.ink(c[1], .6)}/>` +
      `<path d="M0,.8 C-1.8,0 -2.2,-1.6 -1.6,-2.6 C-1,-1.4 -.4,-.6 0,.8Z M0,.8 C1.8,0 2.2,-1.6 1.6,-2.6 C1,-1.4 .4,-.6 0,.8Z" fill="${G.mid}" ${k.ol(.6)}/>`);
  }
  const leafOn = (x, y, a, l, w, f, k) => at(x, y, a, `<path d="${leafP(l, w)}" fill="${f}" ${k.ol(.8)}/><path d="M0,-.6 V${n2(-l + 1.4)}" ${k.ink(G.rib, .5)}/>`);
  const ROSE = ["#c98478", "#ad6a60", "#dca69a", "#9a5a52"], CORN = ["#8fb8d8", "#6f98bd", "#b4d0e6", "#5a7fa3"], POPPY = ["#d9574a", "#b8443a", "#e8806f", "#9a3a32"];
  const PLUM = ["#8a5a7a", "#6e4562", "#a77898", "#5a3a50"], MARI = ["#e8a33a", "#c98a2a", "#f0bd62", "#a8743f"];
  const DAISY = ["#f5ecd6", "#ddd0b2", "#e8a33a", "#c98a2a"], MUST = ["#e0b452", "#c49a3a", "#74482d", "#5a3a22"];
  const POSIES = [
    { a: ROSE, b: DAISY, c: MARI, bud: PLUM, rib: ["#7d97b5", "#5f7a9c"] },
    { a: CORN, b: DAISY, c: CORN, bud: ROSE, rib: ["#c98478", "#a8665c"] },
    { a: POPPY, b: MUST, c: PLUM, bud: MARI, rib: ["#7d8f55", "#5f7040"] },
  ];
  HOUSE_PROPS.add("posy", {
    variants: 3, line: 1.6,
    about: "a little posy in a glass jar tied with a ribbon bow: five-petal flowers, a daisy, a bud and leaves, all on real stems",
    source: "new; replaces the plain-circle posies (room-conservatory.js setting 'posy') and seeds from the 5-petal daisy() of room-booknook2.js / room-station2.js",
    draw(v, k) {
      const p = POSIES[v];
      // stems from inside the jar to each head
      const heads = [[-8, -26.5], [6.5, -30.5], [-.5, -35], [12, -22.5], [-13, -19.5]];
      let s = heads.map(([x, y], i) => `<path d="M${n2(i % 2 ? 1.6 : -1.6)},-3 C${n2(x * .15)},-14 ${n2(x * .7)},${n2(y + 8)} ${n2(x)},${n2(y)}" ${k.ink(i % 2 ? G.fern : G.deep, 1)}/>`).join("");
      s += leafOn(-3.6, -17.5, -52, 7, 2.4, G.mid, k) + leafOn(3.2, -19, 48, 7.5, 2.4, G.fern, k) + leafOn(-6.4, -21.8, -20, 5.2, 1.8, G.light, k) + leafOn(8.6, -21, 64, 5.2, 1.8, G.mid, k);
      s += bud(-13, -19.5, -48, p.bud, k) + bud(12, -22.5, 40, p.bud, k);
      s += flower5(-.5, -34.6, 4.6, p.c, 14, k);
      s += daisy(6.5, -30.5, 6, p.b, k);
      s += flower5(-8, -26.5, 5.6, p.a, -8, k);
      // the jar: clear glass over the stems, with water in the lower part
      const jar = "M-7,-13.4 L-7,-2.2 Q-7,0 -4.8,0 H4.8 Q7,0 7,-2.2 L7,-13.4Z";
      s += `<ellipse cx="0" cy=".2" rx="9" ry="1.5" fill="#5a3e2a" opacity=".16"/>`;
      s += `<path d="${jar}" fill="#b9d6d3" fill-opacity=".55"/><path d="M-6.4,-8.6 H6.4 V-2.2 Q6.4,-.6 4.8,-.6 H-4.8 Q-6.4,-.6 -6.4,-2.2Z" fill="#9cc2c0" fill-opacity=".6"/>`;
      s += `<path d="M-6.4,-8.6 H6.4" ${k.ink("#e8f2ee", .7)}/><path d="M-5,-11.6 V-2.6" ${k.ink("#e8f2ee", 1.3)}/><path d="M4.4,-1.2 H5.4" ${k.ink("#e8f2ee", .8)}/>`;
      s += `<path d="${jar}" fill="none" ${k.ol(1.4)}/><rect x="-7.8" y="-15.6" width="15.6" height="2.6" rx="1" fill="#cfe3e6" ${k.ol(1.2)}/>`;
      // a ribbon round the neck with a bow and two tails
      s += `<path d="M-7,-12.8 H7 V-11 H-7Z" fill="${p.rib[0]}" ${k.ol(.9)}/>`;
      s += `<path d="M0,-11.6 C-1.4,-9 -2.6,-7 -3.8,-5.6 L-2.2,-5.8 L-1.6,-4.6 C-.8,-6.6 -.2,-9 0,-11.6Z M0,-11.6 C1.2,-9 2,-7.4 3,-6 L1.4,-6.1 L.8,-5 C.4,-7 .1,-9 0,-11.6Z" fill="${p.rib[0]}" ${k.ol(.8)}/>`;
      s += `<path d="M0,-11.8 C-2.4,-14.6 -5.4,-14.2 -5.2,-12 C-5,-10.2 -2.4,-10.6 0,-11.8Z M0,-11.8 C2.4,-14.6 5.4,-14.2 5.2,-12 C5,-10.2 2.4,-10.6 0,-11.8Z" fill="${p.rib[0]}" ${k.ol(.9)}/>`;
      s += `<path d="M-1.4,-12.4 C-2.6,-13 -3.8,-12.8 -4,-12.2 M1.4,-12.4 C2.6,-13 3.8,-12.8 4,-12.2" ${k.ink(p.rib[1], .6)}/>`;
      s += `<rect x="-1.1" y="-12.8" width="2.2" height="2" rx=".8" fill="${p.rib[1]}" ${k.ol(.7)}/>`;
      return s;
    },
  });

  // ------------------------------------------------------------------ dried flowers
  const DRY = { stem: "#9a9a6a", stem2: "#b5a06a", lav: ["#9a88b0", "#7e6c98"], wheat: ["#dcbb72", "#c4a263", "#a8823a"],
    tail: ["#efe4cc", "#d9cbaa"], twine: "#c4a263" };
  // each dried stem: from its base (bx, by) to its tip (tx, ty); the head is drawn along that line, whichever way it points
  function dstem(bx, by, tx, ty, c, k) { const mx = (bx + tx) / 2 + (ty - by) * .04, my = (by + ty) / 2; return `<path d="M${n2(bx)},${n2(by)} Q${n2(mx)},${n2(my)} ${n2(tx)},${n2(ty)}" ${k.ink(c, .9)}/>`; }
  const ang = (bx, by, tx, ty) => Math.atan2(tx - bx, -(ty - by)) * 180 / Math.PI;  // 0 = pointing up
  function lavender(bx, by, tx, ty, k) {
    const a = ang(bx, by, tx, ty), sh = [];
    for (let i = 0; i < 7; i++) {
      const y = -i * 1.25, s = 1 - i * .07;
      sh.push({ d: leafP(2.4 * s, 1 * s), t: `translate(${n2(tx)} ${n2(ty)}) rotate(${n2(a)}) translate(0 ${n2(y)}) rotate(-34)`, f: DRY.lav[i % 2] });
      sh.push({ d: leafP(2.4 * s, 1 * s), t: `translate(${n2(tx)} ${n2(ty)}) rotate(${n2(a)}) translate(0 ${n2(y)}) rotate(34)`, f: DRY.lav[(i + 1) % 2] });
    }
    sh.push({ d: leafP(2, .9), t: `translate(${n2(tx)} ${n2(ty)}) rotate(${n2(a)}) translate(0 -8.4)`, f: DRY.lav[0] });
    return dstem(bx, by, tx, ty, DRY.stem, k) + silhouette(sh, 1);
  }
  function wheat(bx, by, tx, ty, k) {
    const a = ang(bx, by, tx, ty), sh = [];
    let awns = "";
    for (let i = 0; i < 6; i++) {
      const y = -i * 1.5, s = 1 - i * .06;
      for (const side of [-1, 1]) {
        sh.push({ d: leafP(3.2 * s, 1.35 * s), t: `translate(${n2(tx)} ${n2(ty)}) rotate(${n2(a)}) translate(${n2(side * .3)} ${n2(y)}) rotate(${side * 24})`, f: side < 0 ? DRY.wheat[0] : DRY.wheat[1] });
        awns += `<path d="M${n2(side * 1.6)},${n2(y - 2.6)} L${n2(side * 3.4)},${n2(y - 7.4)}" ${k.ink(DRY.wheat[2], .45)}/>`;
      }
    }
    sh.push({ d: leafP(3, 1.2), t: `translate(${n2(tx)} ${n2(ty)}) rotate(${n2(a)}) translate(0 -8.6)`, f: DRY.wheat[0] });
    return dstem(bx, by, tx, ty, DRY.stem2, k) + `<g transform="translate(${n2(tx)} ${n2(ty)}) rotate(${n2(a)})">${awns}<path d="M0,-9.5 L0,-13.5" ${k.ink(DRY.wheat[2], .45)}/></g>` + silhouette(sh, 1);
  }
  // a bunny tail: a soft, fluffy, egg-shaped head with a wavy edge (never a plain circle), a shaded side and tuft ticks
  function bunny(bx, by, tx, ty, k) {
    const a = ang(bx, by, tx, ty);
    // a soft scalloped edge: points on an egg shape, each joined by a curve bowed a little outward
    const N = 12, E = (t, k2) => [Math.sin(t) * 2.3 * k2, -3.9 - Math.cos(t) * 3.9 * k2 * (Math.cos(t) > 0 ? 1 : .92)];
    let d = "M" + pt(E(0, 1));
    for (let i = 1; i <= N; i++) { const t0 = (i - 1) / N * Math.PI * 2, t1 = i / N * Math.PI * 2; d += " Q" + pt(E((t0 + t1) / 2, 1.2)) + " " + pt(E(t1, 1)); }
    return dstem(bx, by, tx, ty, DRY.stem2, k) + `<g transform="translate(${n2(tx)} ${n2(ty)}) rotate(${n2(a)})"><path d="${d}Z" fill="${DRY.tail[0]}" ${k.ol(.8)}/>` +
      `<path d="M1.9,-5.6 C2.4,-3.4 1.8,-1.2 0,-.4 C1,-2 1.2,-3.8 1.9,-5.6Z" fill="${DRY.tail[1]}"/>` +
      `<path d="M-1,-5.4 l-.6,-.9 M.2,-3.6 l.5,-.9 M-.8,-2 l-.6,-.6 M.9,-6.2 l.4,-.8" ${k.ink(DRY.tail[1], .5)}/></g>`;
  }
  // a dried rosebud: a closed, faded bud held by its sepals, with a dry leaf on the stem
  function rosebud(bx, by, tx, ty, c, k) {
    const a = ang(bx, by, tx, ty), mx = (bx + tx) / 2, my = (by + ty) / 2;
    return dstem(bx, by, tx, ty, DRY.stem, k) + at(mx, my, a + (tx < bx ? -50 : 50), `<path d="${leafP(3.6, 1.3)}" fill="#a3a070" ${k.ol(.7)}/>`) +
      at(tx, ty, a, `<path d="M0,.4 C-2.4,-.4 -2.6,-3.6 -.6,-5.6 C.4,-4.8 1.4,-5.4 1.6,-5 C2.8,-3.2 2.2,-.4 0,.4Z" fill="${c[0]}" ${k.ol(.8)}/>` +
        `<path d="M-.6,-5.2 C-.2,-3.4 .6,-2.2 1.6,-1.6 M-1.4,-1.6 C-.8,-2.4 -.6,-3.4 -.8,-4.4" ${k.ink(c[1], .6)}/>` +
        `<path d="M0,.8 C-1.9,0 -2.3,-1.4 -1.9,-2.6 C-1.1,-1.4 -.5,-.6 0,.8Z M0,.8 C1.9,0 2.3,-1.4 1.9,-2.6 C1.1,-1.4 .5,-.6 0,.8Z" fill="#8a9a6a" ${k.ol(.6)}/>`);
  }
  // the bundle: every stem leaves the tie point (ox, oy); dir 1 = heads up (in a jug), -1 = heads down (hung to dry)
  function bundle(ox, oy, dir, k) {
    const Y = (y) => oy - dir * y;
    const sx = dir < 0 ? .85 : .86, sy = dir < 0 ? 1.45 : 1;
    const tip = (x, y) => [ox + x * sx, Y(y * sy)];
    const st = (x, y) => [ox + x * .12, Y(2)];
    const items = [
      ["wheat", -9.2, 9.4], ["bunny", -11.4, 5], ["lav", -4.4, 11], ["bud", -7.6, 7], ["wheat", 9.4, 9.2],
      ["lav", 3.6, 11.2], ["bunny", 11.6, 5.8], ["bud", 7, 8], ["lav", -.4, 9],
    ];
    let s = "";
    for (const [kind, x, y] of items) {
      const [bx, by] = st(x, y), [tx, ty] = tip(x, y);
      s += kind === "wheat" ? wheat(bx, by, tx, ty, k) : kind === "lav" ? lavender(bx, by, tx, ty, k) : kind === "bunny" ? bunny(bx, by, tx, ty, k) : rosebud(bx, by, tx, ty, x < 0 ? ["#b98282", "#9a6466"] : ["#c9a07a", "#a8805e"], k);
    }
    // stems gathered below the tie, a twine wrap with a little bow
    s += [-2, -1, 0, 1, 2].map((i) => `<path d="M${n2(ox + i * .5)},${n2(Y(2))} L${n2(ox + i * .9)},${n2(Y(-3.2))}" ${k.ink(i % 2 ? DRY.stem : DRY.stem2, .9)}/>`).join("");
    s += `<path d="M${n2(ox - 2.2)},${n2(Y(1.6))} H${n2(ox + 2.2)} V${n2(Y(-.2))} H${n2(ox - 2.2)}Z" fill="${DRY.twine}" ${k.ol(.8)}/><path d="M${n2(ox - 2)},${n2(Y(.7))} H${n2(ox + 2)}" ${k.ink("#a8823a", .5)}/>`;
    s += `<path d="M${n2(ox + 1.6)},${n2(Y(.8))} c1.8,${n2(dir * 1.6)} 3.4,${n2(dir * .6)} 2.6,${n2(-dir * .8)} c-.6,${n2(-dir * .9)} -2,${n2(-dir * .2)} -2.6,${n2(dir * .8)} M${n2(ox + 1.6)},${n2(Y(.6))} l2.2,${n2(-dir * 2.6)}" fill="none" stroke="${DRY.twine}" stroke-width=".9" stroke-linecap="round"/>`;
    return s;
  }
  const JUGS = [
    ["#e6dcc4", "#cfc3a6", "#f5ecd6", "#a3af8b"],  // linen glaze with a sage band
    ["#d9b878", "#c4a263", "#e6cc96", "#8a5a3a"],  // ochre with a walnut band
  ];
  function jug(c, k) {
    const body = "M-6.2,-15 C-6.4,-13 -9.6,-11.6 -9.6,-7 C-9.6,-3 -8,-.8 -6.4,0 H6.4 C8,-.8 9.6,-3 9.6,-7 C9.6,-11.6 6.4,-13 6.2,-15Z";
    return `<ellipse cx="0" cy=".2" rx="11" ry="1.6" fill="#5a3e2a" opacity=".16"/>` +
      // the handle, attached at the shoulder and the belly
      `<path d="M7.6,-12.6 C13.6,-13.4 14,-5.6 8.8,-4.2" fill="none" stroke="${O}" stroke-width="3.6" stroke-linecap="round"/><path d="M7.6,-12.6 C13.6,-13.4 14,-5.6 8.8,-4.2" fill="none" stroke="${c[1]}" stroke-width="1.6" stroke-linecap="round"/>` +
      `<path d="${body}" fill="${c[0]}"/><path d="M6.2,-15 C6.4,-13 9.6,-11.6 9.6,-7 C9.6,-3 8,-.8 6.4,0 H3.4 C5.4,-1.6 6.6,-4 6.6,-7 C6.6,-11 4.4,-13 4,-15Z" fill="${c[1]}"/>` +
      `<path d="M-9.3,-8.6 C-3,-7.6 3,-7.6 9.3,-8.6 M-9.4,-6.4 C-3,-5.4 3,-5.4 9.4,-6.4" ${k.ink(c[3], 1.1)}/>` +
      `<path d="M-6.8,-11.4 C-7.8,-9.4 -8,-6 -6.6,-3" ${k.ink(c[2], 1.3)}/>` +
      `<path d="${body}" fill="none" ${k.ol(1.5)}/>` +
      // the lip with a pinched spout on the left
      `<path d="M-6.8,-16.6 L-9,-17.8 L-7.6,-15.2 C-3,-14.4 3,-14.4 7,-15.2 L7,-16.6 C3,-17.4 -3,-17.4 -6.8,-16.6Z" fill="${c[2]}" ${k.ol(1.2)}/>`;
  }
  HOUSE_PROPS.add("dried-flowers", {
    variants: 3, line: 1.6,
    about: "a bundle of dried flowers tied with twine: lavender, wheat, bunny tails and faded rosebuds, in a little jug (0, 1) or hung upside down to dry (2)",
    source: "new; replaces the plain-circle dried bundles of room-cottage2.js (garland 'dried', line ~363)",
    draw(v, k) {
      if (v === 2) {
        // hung to dry: a twine loop at the top for a hook or peg, the heads hanging down
        return `<path d="M0,-33.4 C-2.6,-36.4 -2,-39.6 0,-39.6 C2,-39.6 2.6,-36.4 0,-33.4" fill="none" stroke="${O}" stroke-width="2.2" stroke-linecap="round"/><path d="M0,-33.4 C-2.6,-36.4 -2,-39.6 0,-39.6 C2,-39.6 2.6,-36.4 0,-33.4" fill="none" stroke="${DRY.twine}" stroke-width="1" stroke-linecap="round"/>` +
          bundle(0, -31.4, -1, k);
      }
      return bundle(0, -18.4, 1, k) + jug(JUGS[v], k);
    },
  });

  // ------------------------------------------------------------------ gems
  // 2026-12-27 (Jaime: "we've gone back to an older version of the gems"): the gem is now the game's CURRENT art,
  // Sparkle Swap's "Brilliant" set (CUTS.v21 + JEWEL2 in sparkle-swap/js/gems.js): the same cuts and colours the
  // Gem buddies wear, without the faces. Its shapes, diamondCut and simpleCut are ported here as is, in that file's
  // 40-unit top-down box, then moved into the prop box. Variants follow the game's KINDS order (variant n = gem n).
  const GP = (pts) => "M" + pts.map((p) => p[0].toFixed(2) + " " + p[1].toFixed(2)).join(" L") + " Z";
  function ring(cx, cy, rx, ry, n, rot) { const pts = []; for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (rot || 0) + (i / n) * Math.PI * 2; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); } return pts; }
  const LIGHT = [-0.6, -0.8];
  const cen = (pts) => [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length];
  function lit(pts, c) { const [mx, my] = cen(pts), dx = mx - c[0], dy = my - c[1], d = Math.hypot(dx, dy) || 1; return (dx * LIGHT[0] + dy * LIGHT[1]) / d; }
  const poly = (pts, fill) => `<path d="${GP(pts)}" fill="${fill}" stroke="${fill}" stroke-width="0.35" stroke-linejoin="round"/>`;
  const seams = (list, t) => `<g fill="none" stroke="${t[3]}" stroke-width="0.55" stroke-linejoin="round" opacity="0.5">${list.map((q) => `<path d="${GP(q)}"/>`).join("")}</g>`;
  const scaleAbout = (pts, c, k, dy) => pts.map(([x, y]) => [c[0] + (x - c[0]) * k, c[1] + (y - c[1]) * k + (dy || 0)]);
  const SH = {
    diamond: { pts: [[11, 6], [29, 6], [37.5, 15], [20, 36.5], [2.5, 15]], c: [20, 17], sp: [13, 10.5] },
    square12: { pts: [[4.5, 4.5], [35.5, 4.5], [35.5, 35.5], [4.5, 35.5]], path: "M11 4.5 H29 Q35.5 4.5 35.5 11 V29 Q35.5 35.5 29 35.5 H11 Q4.5 35.5 4.5 29 V11 Q4.5 4.5 11 4.5 Z", c: [20, 20], sp: [12, 12] },
    octagon8: { pts: ring(20, 20, 17.8, 17.8, 8, Math.PI / 8), c: [20, 20], sp: [12.5, 12.5] },
    rhombus4: { pts: [[20, 2.5], [34.5, 20], [20, 37.5], [5.5, 20]], c: [20, 20], sp: [16.5, 13] },
    trillion3: { pts: [[20, 4], [37, 34], [3, 34]], c: [20, 24], sp: [17.5, 22] },
    round16: { pts: ring(20, 20, 16.8, 16.8, 10, 0), path: "M20 3.2 A16.8 16.8 0 1 1 19.99 3.2 Z", c: [20, 20], sp: [13, 12.5] },
    hexagon6: { pts: [[11, 5], [29, 5], [37, 20], [29, 35], [11, 35], [3, 20]], c: [20, 20], sp: [12.5, 12.5] },
  };
  const gmix = (hex, to, k) => {
    const a = parseInt(hex.slice(1), 16), b = parseInt(to.slice(1), 16);
    const ch = (sh) => Math.round(((a >> sh) & 255) * (1 - k) + ((b >> sh) & 255) * k);
    return "#" + ((1 << 24) | (ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).slice(1);
  };
  // the classic diamond: a crown of five planes above the girdle line, a pavilion of four below it
  function diamondCut(s, t) {
    const [TL, TR, R, Pt, L] = s.pts, TM = [20, 6], A = [11.5, 15], B = [28.5, 15], M = [20, 15];
    const planes = [[[TL, L, A], 1], [[TL, A, TM], 0], [[TM, A, B], 0], [[TM, B, TR], 1], [[TR, B, R], 2], [[L, A, Pt], 2], [[A, M, Pt], 1], [[M, B, Pt], 3], [[B, R, Pt], 4]];
    let f = "";
    for (const [q, i] of planes) f += poly(q, t[i]);
    f += poly([[17, 8.5], [23, 8.5], [24.6, 13.4], [15.4, 13.4]], t[0]);
    return f + seams(planes.map((x) => x[0]).concat([[L, R]]), t);
  }
  // the simple cut: a lit side, a shaded side and a big flat table with one seam round it
  function simpleCut(s, t, table) {
    const Gp = s.pts, n = Gp.length, c = s.c;
    let f = "";
    for (let i = 0; i < n; i++) { const tri = [c, Gp[i], Gp[(i + 1) % n]], v = lit(tri, c); if (v > 0.25) f += poly(tri, t[1]); else if (v < -0.3) f += poly(tri, t[3]); }
    const T = scaleAbout(Gp, c, table, -0.4);
    f += poly(T, gmix(t[0], t[1], 0.55));
    return f + seams([T], t);
  }
  // [name, shape, cut ("d" diamond / "p" simple), the game's five tones: lightest (table) to darkest]
  // (the clear gem keeps the game's pure-white table and sparkle, or its sparkle vanishes)
  const GEMS = [
    ["ruby", "square12", "p", ["#ffdfe2", "#ff9ead", "#f2566c", "#c8324b", "#93203a"]],
    ["topaz", "rhombus4", "p", ["#fff7cf", "#ffe689", "#ffca38", "#e09f16", "#ae740d"]],
    ["emerald", "octagon8", "p", ["#d7f8e4", "#8fe6b4", "#3ec383", "#209560", "#136a44"]],
    ["sapphire diamond", "diamond", "d", ["#e6f3ff", "#a8d6ff", "#5aaaf6", "#2d78d4", "#1d539e"]],
    ["amethyst", "trillion3", "p", ["#f0e2ff", "#caa8f6", "#9d67e1", "#7342b8", "#52288b"]],
    ["clear crystal", "round16", "p", ["#ffffff", "#f4f2fc", "#dddbef", "#b8b4d6", "#8f8ab5"]],
    ["amber", "hexagon6", "p", ["#ffe9d1", "#ffc488", "#ff9a42", "#da6f15", "#a64f0c"]],
  ];
  function sparkle(x, y, r, fill) { const q = r * 0.28; return `<path d="M${x} ${y - r} Q${x + q} ${y - q} ${x + r} ${y} Q${x + q} ${y + q} ${x} ${y + r} Q${x - q} ${y + q} ${x - r} ${y} Q${x - q} ${y - q} ${x} ${y - r} Z" fill="${fill}"/>`; }
  let clipN = 0;   // each drawing gets its own clip id, so a page can hold many gems
  HOUSE_PROPS.add("gem", {
    variants: 7, line: 1.6,
    about: "a cut gem seen from above, exactly as Sparkle Swap draws it (its Brilliant set, no faces): ruby square, topaz rhombus, emerald octagon, sapphire diamond, amethyst trillion, clear round, amber hexagon",
    source: "sparkle-swap/js/gems.js SETS.v21 (cutGem with CUTS.v21 + JEWEL2: diamondCut and simpleCut), the faceless twin of the game's Gem buddies",
    draw(v, k) {
      const [, shape, cut, t] = GEMS[v], s = SH[shape], outline = s.path || GP(s.pts), id = "hpgem" + (++clipN);
      const facets = cut === "d" ? diamondCut(s, t) : simpleCut(s, t, shape === "trillion3" ? 0.44 : shape === "rhombus4" ? 0.48 : 0.52);
      return `<g transform="translate(-20 -39.6)"><defs><clipPath id="${id}"><path d="${outline}"/></clipPath></defs><path d="${outline}" fill="${t[2]}"/>` +
        `<g clip-path="url(#${id})">${facets}</g><path d="${outline}" fill="none" ${k.ol()}/>${sparkle(s.sp[0], s.sp[1], 3.4, v === 5 ? "#ffffff" : "#fffaf0")}</g>`;
    },
  });
})();

/* ---------- group E: winter (snowman) ----------
 * The snowman (Jaime, 2026-12-27: "snowmen are another one of those items we need to add to our house drawings").
 * Three packed snowballs, never pure white, each shaded on its lower right; twig arms with a little forked hand, a real
 * arm's length (about one and a half times the middle ball's radius), raised a little, the left one higher, as if he
 * waves; a knitted scarf with a hanging tail; a carrot nose; coal eyes and buttons and rosy house cheeks.
 * The arms are shared too, for games that build their snowman up ball by ball in a win show:
 *   HOUSE_PROPS.snowmanArms(cx, cy, r, { line, side, edge, lift, reach, root })  -> SVG of the twig arms for a middle
 *   ball of radius r at (cx, cy), in that drawing's own units. line: its outline width; side: "left" | "right" (default
 *   both); edge: true when they are drawn ON TOP of the ball (they start at its outline instead of tucked behind it);
 *   lift: [left, right] degrees above level (default [32, 16]); reach: arm length in middle-ball radii (default 1.45,
 *   or [left, right]);
 *   root: where on the ball they come out, degrees above its middle (default 14, or [left, right]). Where snowmen stand
 *   close together with score tokens at their right (Teeny Golf's ski lodge), one arm waves up and the other rests down. */
(function () {
  "use strict";
  const H = window.HOUSE_PROPS, O = H.P.O;
  const f2 = (n) => Math.round(n * 100) / 100;
  const SNOW = "#fbf9f4", SNOWS = "#d6e2ee", COAL = "#4a4038", CHEEK = "#f2aaa4", CARROT = ["#ec8a3c", "#c96a28"];
  const WOOD = "#8a5a3a";
  const LOOKS = [   // 0: a red scarf and a black top hat; 1: a blue knitted scarf and bobble hat
    { scarf: ["#d9574a", "#b4443a"], hat: "top" },
    { scarf: ["#7d9cc4", "#5f7ea6"], hat: "bobble" },
  ];

  // one arm: a twig from the ball's side, out and up (lift: degrees above level), bowed a little, with a forked hand
  function arm(cx, cy, r, s, lift, edge, reach, root) {
    const a0 = root * Math.PI / 180, start = edge ? r * 0.98 : r * 0.75;
    const x0 = cx + s * Math.cos(a0) * start, y0 = cy - Math.sin(a0) * start;
    const a = lift * Math.PI / 180, L = r * reach, dx = s * Math.cos(a), dy = -Math.sin(a), bow = r * 0.07;
    const at = (k) => [x0 + dx * L * k, y0 + dy * L * k - Math.sin(k * Math.PI) * bow];
    const [x1, y1] = at(1), mx = x0 + dx * L * 0.5, my = y0 + dy * L * 0.5 - bow * 2;
    const twig = (p, ang, len) => { const b = (lift + ang) * Math.PI / 180; return ` M${f2(p[0])},${f2(p[1])} L${f2(p[0] + s * Math.cos(b) * len)},${f2(p[1] - Math.sin(b) * len)}`; };
    return `M${f2(x0)},${f2(y0)} Q${f2(mx)},${f2(my)} ${f2(x1)},${f2(y1)}` + twig(at(0.74), 48, r * 0.36) + twig(at(0.8), -38, r * 0.3);
  }
  function snowmanArms(cx, cy, r, o = {}) {
    const line = o.line || 1.3, t = Math.max(r * 0.1, line * 0.55);
    const [ll, lr] = o.lift || [32, 16], rc = o.reach || 1.45, [rl, rr] = Array.isArray(rc) ? rc : [rc, rc];
    const rt = o.root == null ? 14 : o.root, [ql, qr] = Array.isArray(rt) ? rt : [rt, rt];
    const d = [o.side !== "right" ? arm(cx, cy, r, -1, ll, o.edge, rl, ql) : "", o.side !== "left" ? arm(cx, cy, r, 1, lr, o.edge, rr, qr) : ""].join(" ");
    return `<path d="${d}" fill="none" stroke="${O}" stroke-width="${f2(t + line * 0.9)}" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="${d}" fill="none" stroke="${WOOD}" stroke-width="${f2(t)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  H.snowmanArms = snowmanArms;

  // a packed snowball: a slightly wide ellipse with a flat pale-blue shade on its lower right
  function ball(cx, cy, rx, ry, k) {
    const p = (deg) => { const t = deg * Math.PI / 180; return [cx + rx * Math.cos(t), cy + ry * Math.sin(t)]; };
    const [ax, ay] = p(-38), [bx, by] = p(150);
    const shade = `M${f2(ax)},${f2(ay)} A${f2(rx)},${f2(ry)} 0 0 1 ${f2(bx)},${f2(by)} A${f2(rx * 1.18)},${f2(ry * 1.3)} 0 0 0 ${f2(ax)},${f2(ay)}Z`;
    return `<ellipse cx="${f2(cx)}" cy="${f2(cy)}" rx="${f2(rx)}" ry="${f2(ry)}" fill="${SNOW}"/><path d="${shade}" fill="${SNOWS}"/>` +
      `<ellipse cx="${f2(cx)}" cy="${f2(cy)}" rx="${f2(rx)}" ry="${f2(ry)}" fill="none" ${k.ol()}/>`;
  }
  function snowman(v, k) {
    const L = LOOKS[v], [sc, sd] = L.scarf, w = k.line;
    const B = [0, -8.6, 9.3, 8.6], M = [0, -19.7, 7, 6.6], Hd = [0, -29.9, 6.1, 5.9];
    let s = `<ellipse cx="0.8" cy="-0.4" rx="11.8" ry="1.6" fill="${SNOWS}"/>`;   // a little drift of snow under him
    s += snowmanArms(M[0], M[1], M[2], { line: w });
    s += ball(...B, k) + ball(...M, k);
    s += [[-0.3, -19.4, .8], [-0.2, -16.2, .8], [-0.1, -10.4, .9]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${COAL}"/>`).join("");
    s += ball(...Hd, k);
    // the face: coal eyes, rosy cheeks, a long carrot nose (pointing a little to his left, our right)
    s += `<ellipse cx="-2.3" cy="-31.3" rx="0.78" ry="1" fill="${COAL}"/><ellipse cx="2.1" cy="-31.3" rx="0.78" ry="1" fill="${COAL}"/>` +
      `<ellipse cx="-4.2" cy="-27.5" rx="1.1" ry="0.68" fill="${CHEEK}"/><ellipse cx="4.2" cy="-27.5" rx="1.1" ry="0.68" fill="${CHEEK}"/>` +
      `<path d="M-0.4,-30.4 C1.6,-30.2 4.2,-29.9 6.6,-29.5 C4.2,-29.1 1.6,-28.8 -0.4,-28.6 C-0.9,-29.2 -0.9,-29.8 -0.4,-30.4Z" fill="${CARROT[0]}" ${k.ol(w * 0.5)}/>` +
      `<path d="M1.7,-30.1 l.15,.75 M3.5,-29.8 l.12,.5" ${k.ink(CARROT[1], .35)}/>` +
      // a coal-dot smile under the carrot (Jaime's track review, 2026-12-27: he had no mouth)
      [[-2.5, -27.0], [-1.3, -26.45], [0.05, -26.25], [1.4, -26.45], [2.6, -27.0]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".42" fill="${COAL}"/>`).join("");
    // the scarf round his neck, its tail hanging down his front with a little fringe
    s += `<path d="M2,-24.8 L5.4,-17.8 L2.9,-16.9 L0.3,-24Z" fill="${sc}" ${k.ol(w * 0.7)}/>` +
      `<path d="M1.4,-21.5 l1.6,-.6" ${k.ink(sd, .45)}/><path d="M3.1,-17 l-.2,1.1 M4.2,-17.4 l0,1.1 M5.2,-17.8 l.15,1" ${k.ink(sd, .5)}/>` +
      `<path d="M-5.6,-25.8 Q0,-23 5.6,-25.8 L5.5,-23.5 Q0,-20.7 -5.5,-23.5Z" fill="${sc}" ${k.ol(w * 0.7)}/>` +
      `<path d="M-2.8,-24.3 l.1,1.2 M0,-23.9 v1.2 M2.8,-24.3 l-.1,1.2" ${k.ink(sd, .45)}/>`;
    // the hat, tipped a little
    if (L.hat === "top") {
      s += `<g transform="rotate(-7 0 -35.4)"><rect x="-4" y="-40.6" width="8" height="5.6" rx=".6" fill="#4a4a48" ${k.ol(w * 0.7)}/>` +
        `<rect x="-3.6" y="-38.3" width="7.2" height="1.9" fill="${sc}"/>` +
        `<ellipse cx="0" cy="-35.3" rx="6.8" ry="1.3" fill="#4a4a48" ${k.ol(w * 0.7)}/><path d="M-2.6,-39.7 v2.2" ${k.ink("#66665f", .6)}/></g>`;
    } else {
      s += `<g transform="rotate(-6 0 -35)"><path d="M-5.6,-34.6 C-5.8,-40.6 5.8,-40.6 5.6,-34.6Z" fill="${sc}" ${k.ol(w * 0.7)}/>` +
        `<path d="M-2.6,-38.6 v3.2 M0,-39.2 v3.8 M2.6,-38.6 v3.2" ${k.ink(sd, .45)}/>` +
        `<rect x="-6.3" y="-36" width="12.6" height="2.4" rx="1.2" fill="#f4e6cf" ${k.ol(w * 0.6)}/>` +
        `<circle cx="0" cy="-40.3" r="1.7" fill="#f4e6cf" ${k.ol(w * 0.6)}/></g>`;
    }
    return s;
  }
  H.add("snowman", {
    variants: 2, line: 1.3,
    about: "a snowman: three packed snowballs, twig arms with forked hands, a knitted scarf, a carrot nose, coal eyes and buttons, rosy cheeks (2: red scarf and top hat, blue scarf and bobble hat)",
    source: "new (2026-12-27), after the Book Nook's snowy-window snowman (arcade/js/room-booknook2.js)",
    draw(v, k) { return snowman(v, k); },
  });
})();

/* ---------- group A: autumn (scarecrow) ----------
 * The scarecrow (Jaime, 2026-12-27: "can we also have a scarecrow for fall"). Friendly, never creepy: a round smiley
 * face with the house eyes (tall ovals, each with a sparkle), rosy cheeks and a simple smile (no stitched mouth, no
 * hollow eyes, no crows); a straw hat with a red band, straw peeking out under it; a blue shirt with a marigold patch,
 * arms out on its crossbar with straw tufts at the cuffs and the hem; a red kerchief; standing on a wooden post. */
(function () {
  "use strict";
  const H = window.HOUSE_PROPS;
  const STRAW = ["#e8c46a", "#c99a3e"], FACE = "#f6dfb4", EYE = "#4a3a30", CHEEK = "#f2aaa4";
  const LOOKS = [{ shirt: ["#8fb8d8", "#76a0c4"], patch: "#e8a33a", band: "#d9574a" }, { shirt: ["#9cc08a", "#82a872"], patch: "#d9574a", band: "#8a5a7a" }];
  H.add("scarecrow", {
    variants: 2, line: 1.3,
    about: "a friendly scarecrow on a wooden post: round smiley face with sparkly eyes and rosy cheeks, a straw hat, a patched shirt with straw at the cuffs (2: blue shirt, green shirt)",
    source: "new (2026-12-27), for the town's autumn Windmill Garden",
    draw(v, k) {
      const L = LOOKS[v], w = k.line, ol = k.ol, ink = k.ink, [sh, sd] = L.shirt;
      const tuft = (x, y, s) => `<path transform="translate(${x} ${y}) scale(${s} 1)" d="M0,-2 L-3.4,-2.8 L-2.5,-1.1 L-4,-0.2 L-2.4,0.4 L-3.2,2 L0,1.6Z" fill="${STRAW[0]}" ${ol(w * 0.7)}/>`;
      let s = `<ellipse cx="0" cy="0" rx="7.5" ry="1.3" fill="#9a8a50" opacity=".4"/>`;
      s += `<rect x="-1.6" y="-15" width="3.2" height="15" rx=".6" fill="#8a5a3a" ${ol()}/><path d="M-.2,-13 v11" ${ink("#74482d", .6)}/>`;
      // straw at the hem, under the shirt
      s += `<path d="M-6.2,-13.4 L-5.6,-9.8 L-4,-11.8 L-2.6,-9.4 L-1,-11.6 L.6,-9.3 L2.2,-11.6 L3.8,-9.6 L5.2,-11.8 L6.3,-9.9 L6.4,-13.4Z" fill="${STRAW[0]}" ${ol(w * 0.7)}/>`;
      // straw at the cuffs, then the sleeves and the shirt
      s += tuft(-15.4, -20.6, 1) + tuft(15.4, -20.6, -1);
      s += `<path d="M-5.8,-24.2 L-15.6,-22.6 L-15.6,-18.6 L-6.4,-18.8Z M5.8,-24.2 L15.6,-22.6 L15.6,-18.6 L6.4,-18.8Z" fill="${sh}" ${ol()}/>`;
      s += `<path d="M-12.6,-22.9 v3.9 M12.6,-22.9 v3.9" ${ink(sd, .7)}/>`;
      s += `<path d="M-6.6,-24.4 L6.6,-24.4 L7.4,-13.2 Q0,-11.8 -7.4,-13.2Z" fill="${sh}" ${ol()}/>`;
      s += `<path d="M4.6,-23.6 L6.6,-23.6 L7.2,-13.6 Q5.6,-13.1 4.4,-13Z" fill="${sd}"/><path d="M0,-21.6 V-13.6" ${ink(sd, .6)}/>`;
      s += `<g transform="rotate(8 -3.2 -17)"><rect x="-5" y="-18.8" width="3.6" height="3.6" rx=".4" fill="${L.patch}" ${ol(w * 0.6)}/></g>`;
      s += `<path d="M-4.4,-18.2 l.6,.5 M-4.6,-15.8 l.6,-.5 M-1.6,-18 l-.6,.5" ${ink("#5a3e2a", .4)}/>`;
      // the kerchief and the head
      s += `<path d="M-3.8,-24.8 L3.8,-24.8 L0,-21.2Z" fill="${L.band}" ${ol(w * 0.7)}/>`;
      s += tuft(-5.8, -32.4, .8) + tuft(5.8, -32.4, -.8);
      s += `<circle cx="0" cy="-30.4" r="6.4" fill="${FACE}" ${ol()}/>`;
      s += [-2.3, 2.3].map((x) => `<ellipse cx="${x}" cy="-30.4" rx=".9" ry="1.3" fill="${EYE}"/><circle cx="${x + .3}" cy="-30.9" r=".38" fill="#fffaf0"/>`).join("");
      s += `<ellipse cx="-4.1" cy="-28.4" rx="1.1" ry=".7" fill="${CHEEK}"/><ellipse cx="4.1" cy="-28.4" rx="1.1" ry=".7" fill="${CHEEK}"/>`;
      s += `<path d="M-1.3,-28.1 Q0,-26.8 1.3,-28.1" ${ink(EYE, .55)}/>`;
      // the straw hat, tipped a little, with its band
      s += `<g transform="rotate(-6 0 -35)"><ellipse cx="0" cy="-35.2" rx="10" ry="2" fill="${STRAW[0]}" ${ol()}/>` +
        `<path d="M-4.8,-35.6 Q-4.6,-40.8 0,-40.9 Q4.6,-40.8 4.8,-35.6Z" fill="${STRAW[0]}" ${ol()}/>` +
        `<path d="M-4.85,-37.4 Q0,-38.2 4.85,-37.4 L4.85,-35.7 Q0,-36.4 -4.85,-35.7Z" fill="${L.band}"/>` +
        `<path d="M-8,-34.6 l1,.4 M-6,-34 l.8,.4 M6.6,-34.4 l.9,-.3 M8.4,-35 l.8,-.3 M2.2,-40 l.5,.9" ${ink(STRAW[1], .5)}/></g>`;
      return s;
    },
  });
})();

/* ---------- group L: the lunch table (tea bowl, drink glass, squeeze bottle, balloon, onggi, steamer, cactus,
 * herb bowl, bread basket, oil bottle, cake stand) ----------
 * Drawn for Snug Lunch's table settings (2026-12-29): a few small things on the table round each kind of lunch, so the
 * Italian lunch sits by a bread basket and the dim sum by a steamer. Side view, standing on the base point like every
 * prop; flat fills, light from the upper left, no faces, no labels with words or brands, never pure white. */
(function () {
  "use strict";
  const H = window.HOUSE_PROPS, O = H.P.O;
  const r1 = (n) => Math.round(n * 100) / 100;
  const floor = (rx) => `<ellipse cx="0" cy="-.3" rx="${rx}" ry="1.5" fill="#5a3e2a" opacity=".14"/>`;
  // a five-petal blossom of five round dots round a centre (for painted china and the cactus flower)
  const blossom = (x, y, r, c, mid) => [0, 72, 144, 216, 288].map((a) => { const t = (a - 90) * Math.PI / 180; return `<circle cx="${r1(x + Math.cos(t) * r)}" cy="${r1(y + Math.sin(t) * r)}" r="${r1(r * .72)}" fill="${c}"/>`; }).join("") + `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r * .55)}" fill="${mid}"/>`;

  // ---------- the tea bowl: a squat handleless bowl of tea ----------
  const BOWLS = [
    { b: "#a9c9b4", s: "#8db29a", l: "#c4dccb", tea: "#b8c36a", teaL: "#cfd88a", deco: "wave", dc: "#6f9a80" },        // celadon, green tea
    { b: "#e0c29a", s: "#c9a47a", l: "#efd8b8", tea: "#d68f2e", teaL: "#eab05a", deco: "band", dc: "#a8764e" },        // pale clay, honey-amber barley tea
    { b: "#f2ead8", s: "#dcd0b6", l: "#fbf5e8", tea: "#e8cf80", teaL: "#f2dfa0", deco: "plum", dc: "#7d97b5" },        // cream porcelain, pale jasmine tea
  ];
  H.add("tea-bowl", {
    variants: 3, line: 1.6,
    about: "a squat handleless tea bowl, wider than tall, on a little foot ring (celadon with green tea, pale clay with honey-amber barley tea, cream porcelain with a blue blossom and pale jasmine tea)",
    source: "new (2026-12-29), for Snug Lunch's tables; glazes from the house mug and teacup",
    draw(v, k) {
      const { ol, ink } = k, c = BOWLS[v];
      const body = "M-13,-17 C-13,-9.4 -9.4,-3.6 -5,-2.8 H5 C9.4,-3.6 13,-9.4 13,-17 Z";
      let s = floor(12) + `<path d="M-5,-3.2 L-5.6,0 H5.6 L5,-3.2 Z" fill="${c.s}" ${ol(1.2)}/>` + `<path d="${body}" fill="${c.b}"/>` +
        `<path d="M13,-17 C13,-9.4 9.4,-3.6 5,-2.8 H2.8 C6.8,-4.4 9.6,-9.4 9.8,-17 Z" fill="${c.s}"/>`;
      if (c.deco === "wave") s += `<path d="M-11.4,-11.6 C-9,-13.8 -7,-9.6 -4.4,-11.6 C-2,-13.6 0,-9.6 2.6,-11.6 C5,-13.6 7,-9.6 9.6,-11.6 C10.4,-12.2 11,-12.2 11.6,-11.8" ${ink(c.dc, 1.2)}/>`;
      if (c.deco === "band") s += `<path d="M-12.8,-14.2 C-6,-12.6 6,-12.6 12.8,-14.2" ${ink(c.dc, 1.4)}/>`;
      if (c.deco === "plum") s += blossom(-4, -9.6, 1.9, c.dc, "#e8b33a") + blossom(2.6, -7.6, 1.2, c.dc, "#e8b33a");
      s += `<path d="M-10.6,-13.6 C-10.2,-10 -8.6,-7 -6.4,-5.4" ${ink(c.l, 1.5)}/>` +
        `<path d="${body}" fill="none" ${ol()}/>` +
        `<ellipse cx="0" cy="-17" rx="13" ry="3" fill="${c.l}" ${ol(1.4)}/>` +
        `<ellipse cx="0" cy="-16.7" rx="10.8" ry="2.1" fill="${c.tea}"/><path d="M-7,-17.2 C-4.6,-18 -2,-18.1 .4,-17.9" ${ink(c.teaL, 1)}/>`;
      return s;
    },
  });

  // ---------- the drink glass: a tumbler with a drink in it ----------
  const GLASS = { b: "#dfeceb", s: "#c6dad9", l: "#f1f7f5", base: "#d2e3e2" };
  const DRINKS = [
    { name: "orange juice", c: "#f2a83a", s: "#dc8f28", l: "#f8c46a", top: -24, garnish: "orange" },
    { name: "lemonade", c: "#f4e08a", s: "#e2c96a", l: "#f9eeb0", top: -23, ice: true, straw: "#e9846f", garnish: "lemon" },
    { name: "watermelon cooler", c: "#f2938c", s: "#e07870", l: "#f8b4ae", top: -23, ice: true, straw: "#8fd3bd", garnish: "melon" },
    { name: "strawberry milkshake", c: "#f6c8c8", s: "#e8aeb0", l: "#fbdcda", top: -28, straw: "#8fd3bd", garnish: "cream" },
    { name: "iced coffee with condensed milk", c: "#6e4630", s: "#5a3826", l: "#8a5a3a", top: -22, ice: true, milk: "#f1e2c2", spoon: true },
  ];
  // the glass's inner wall at height y: it narrows from 10.4 at the rim (-30) to 8 at the foot (-1.6)
  const gx = (y, inset) => r1(10.4 - (y + 30) / 28.4 * 2.4 - inset);
  H.add("drink-glass", {
    variants: 5, line: 1.6,
    about: "a glass tumbler with a drink: orange juice with an orange slice, lemonade with ice and a lemon, a pink watermelon cooler with ice and a watermelon wedge, a strawberry milkshake with cream and a cherry, an iced coffee over condensed milk with a long spoon",
    source: "new (2026-12-29), for Snug Lunch's tables",
    draw(v, k) {
      const { ol, ink } = k, d = DRINKS[v];
      const glass = "M-10.4,-30 L-8,-1.6 C-7.9,-.6 -7.2,0 -6.2,0 H6.2 C7.2,0 7.9,-.6 8,-1.6 L10.4,-30 Z";
      const top = d.top, bot = -3.4;
      const liquid = (y0, y1, f) => `<path d="M${-gx(y0, 1.2)},${y0} L${-gx(y1, 1.2)},${y1} H${gx(y1, 1.2)} L${gx(y0, 1.2)},${y0} Z" fill="${f}"/>`;
      let s = floor(10.5);
      // the straw or spoon stands in the drink, behind the glass's front
      if (d.straw) s += `<path d="M1.6,-6 L5,-33.6 Q5.4,-36 7.6,-36.6 L11.6,-37.6" fill="none" stroke="${O}" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M1.6,-6 L5,-33.6 Q5.4,-36 7.6,-36.6 L11.6,-37.6" fill="none" stroke="${d.straw}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>`;
      if (d.spoon) s += `<path d="M2.4,-6 L6.6,-37" fill="none" stroke="${O}" stroke-width="3" stroke-linecap="round"/><path d="M2.4,-6 L6.6,-37" fill="none" stroke="#c9c4cc" stroke-width="1.4" stroke-linecap="round"/>`;
      s += `<path d="${glass}" fill="${GLASS.b}"/>`;
      if (d.milk) s += liquid(top, -9, d.c) + liquid(-9, bot, d.milk) + `<path d="M${-gx(-9, 1.2)},-9 H${gx(-9, 1.2)}" ${ink(d.s, .8)}/>`;
      else s += liquid(top, bot, d.c);
      s += `<path d="M${gx(top, 4)},${top} L${gx(bot, 3.6)},${bot} H${gx(bot, 1.2)} L${gx(top, 1.2)},${top} Z" fill="${d.milk ? d.s : d.s}" opacity="${d.milk ? .55 : 1}"/>`;
      // ice cubes bobbing at the top
      if (d.ice) s += [[-4.4, top - .4, -14], [2, top + .6, 10], [-1, top + 4.6, 24]].map(([x, y, r], i) => `<rect x="${r1(x - 2.8)}" y="${r1(y - 2.8)}" width="5.6" height="5.6" rx="1.4" transform="rotate(${r} ${x} ${y})" fill="#eef5f3" opacity="${i === 2 ? .75 : 1}" ${ol(.8)}/>`).join("");
      s += `<ellipse cx="0" cy="${top}" rx="${gx(top, 1.2)}" ry="1.5" fill="${d.l}"/>`;
      if (d.ice) s += [[-4.4, top - .4, -14], [2, top + .6, 10]].map(([x, y, r]) => `<rect x="${r1(x - 2.8)}" y="${r1(y - 2.8)}" width="5.6" height="5.6" rx="1.4" transform="rotate(${r} ${x} ${y})" fill="#eef5f3" ${ol(.8)}/>`).join("");
      // the glass's thick foot, its shine and its outline, then the rim
      s += `<path d="M-7.85,-3.2 L-8,-1.6 C-7.9,-.6 -7.2,0 -6.2,0 H6.2 C7.2,0 7.9,-.6 8,-1.6 L7.85,-3.2 Z" fill="${GLASS.base}"/><path d="M-7.6,-3.3 H7.6" ${ink(GLASS.s, .9)}/>` +
        `<path d="M-8.4,-26.4 L-6.6,-6.4" ${ink(GLASS.l, 1.6)}/><path d="M-5.6,-26.6 L-5.2,-21.6" ${ink(GLASS.l, 1)}/>` +
        `<path d="${glass}" fill="none" ${ol()}/><ellipse cx="0" cy="-30" rx="10.4" ry="2.1" fill="none" ${ol(1.2)}/>`;
      if (d.garnish === "orange" || d.garnish === "lemon" || d.garnish === "lime") {
        const g = { orange: ["#f2a83a", "#f8cf88", "#dc8f28"], lemon: ["#f2d45a", "#f8e8a0", "#d9b83a"], lime: ["#8cbc52", "#d6e8a8", "#6e9a3e"] }[d.garnish];
        // a slice cut to the middle, sat over the rim
        s += `<g transform="translate(-8.6 -29.4) rotate(-18)"><path d="M-5.6,0 A5.6,5.6 0 0 1 5.6,0 Z" fill="${g[0]}" ${ol(1.1)}/><path d="M-4.2,-.1 A4.2,4.2 0 0 1 4.2,-.1 Z" fill="${g[1]}"/>` +
          `<path d="M0,-.2 L0,-3.8 M0,-.2 L-2.8,-2.6 M0,-.2 L2.8,-2.6" ${ink(g[2], .6)}/></g>`;
      }
      if (d.garnish === "melon") {
        // a little watermelon wedge over the rim: green rind, pale band, pink flesh, three seeds
        s += `<g transform="translate(-8.4 -29.6) rotate(-14)"><path d="M-6,0 A6,6 0 0 0 6,0 Z" transform="scale(1 -1)" fill="#6e9a3e" ${ol(1.1)}/>` +
          `<path d="M-4.9,-.1 A4.9,4.9 0 0 1 4.9,-.1 Z" fill="#e8f0c8"/><path d="M-4.1,-.1 A4.1,4.1 0 0 1 4.1,-.1 Z" fill="#f2786e"/>` +
          `<ellipse cx="-1.8" cy="-1.6" rx=".45" ry=".7" fill="#4a3a30"/><ellipse cx=".4" cy="-2.6" rx=".45" ry=".7" fill="#4a3a30"/><ellipse cx="2.2" cy="-1.3" rx=".45" ry=".7" fill="#4a3a30"/></g>`;
      }
      if (d.garnish === "cream") {
        s += `<path d="M-9.4,-29.6 C-10.4,-33.6 -6.6,-36 -4,-35 C-3,-38.4 2.6,-38.8 3.8,-35.4 C6.8,-36.4 10.6,-33.8 9.4,-29.6 C3,-28.2 -3,-28.2 -9.4,-29.6 Z" fill="#fbf1e1" ${ol(1.3)}/>` +
          `<path d="M-6.8,-31.6 C-5.6,-32.8 -4,-33 -2.6,-32.6 M1,-33.6 C2.4,-34.4 4,-34 5,-33" ${ink("#ead8be", 1)}/>` +
          `<path d="M.2,-38 C.6,-40 1.8,-40.6 3,-40.8" fill="none" stroke="#6e8a3e" stroke-width="1" stroke-linecap="round"/><circle cx="0" cy="-37.6" r="2.4" fill="#c8323c" ${ol(1)}/><path d="M-1.2,-38.4 C-.9,-39 -.4,-39.2 0,-39.2" ${ink("#e87a80", .7)}/>`;
      }
      return s;
    },
  });

  // ---------- the squeeze bottle: a plain diner sauce bottle ----------
  const SQUEEZE = [["#d9574a", "#b8443a", "#e8806f", "#c04a3e"], ["#e8b33a", "#c99a2a", "#f2cc6a", "#d6a22e"]];
  H.add("squeeze-bottle", {
    variants: 2, line: 1.6,
    about: "a plain diner squeeze bottle with a pointed nozzle cap (tomato red, mustard yellow); no label words",
    source: "new (2026-12-29), for Snug Lunch's comfort-food table",
    draw(v, k) {
      const { ol, ink } = k, [b, s2, l, cap] = SQUEEZE[v];
      const body = "M-6.8,-23.6 C-6.8,-26.4 -5,-27.6 -3.4,-27.6 H3.4 C5,-27.6 6.8,-26.4 6.8,-23.6 V-2.6 C6.8,-1 5.6,0 4,0 H-4 C-5.6,0 -6.8,-1 -6.8,-2.6 Z";
      return floor(7.6) + `<path d="${body}" fill="${b}"/><path d="M6.8,-23.6 V-2.6 C6.8,-1 5.6,0 4,0 H2.6 C3.8,-.6 4.4,-1.8 4.4,-3.6 V-23 C4.4,-25 3.8,-26.6 2.6,-27.6 H3.4 C5,-27.6 6.8,-26.4 6.8,-23.6 Z" fill="${s2}"/>` +
        `<path d="M-4.8,-22.6 V-6" ${ink(l, 1.6)}/><path d="M-6.4,-3.4 H6.4" ${ink(s2, .9)}/>` +
        `<path d="${body}" fill="none" ${ol()}/>` +
        // a cream oval label with a little drop on it (no words)
        `<ellipse cx="0" cy="-13.4" rx="4.6" ry="5.4" fill="#f4e6cf" ${ol(1.1)}/><path d="M0,-17 C1.6,-14.8 2.4,-13.6 2.4,-12.4 C2.4,-11 1.3,-10.2 0,-10.2 C-1.3,-10.2 -2.4,-11 -2.4,-12.4 C-2.4,-13.6 -1.6,-14.8 0,-17 Z" fill="${b}"/>` +
        `<rect x="-4.6" y="-30.8" width="9.2" height="3.6" rx="1" fill="${cap}" ${ol(1.3)}/><path d="M-3,-28.6 H3" ${ink(l, .8)}/>` +
        `<path d="M-2.8,-30.8 L-.7,-37.6 H.7 L2.8,-30.8 Z" fill="${cap}" ${ol(1.3)}/><path d="M-1.4,-31.6 L-.4,-35.4" ${ink(l, .8)}/>`;
    },
  });

  // ---------- the balloon: a fair balloon tied to a little weight ----------
  const BALLOONS = [["#e9846f", "#d0664f", "#f4a892"], ["#8fb8d8", "#6f98bd", "#b4d0e6"], ["#e8b33a", "#cc962a", "#f2cc6a"]];
  H.add("balloon", {
    variants: 3, line: 1.6,
    about: "a round party balloon with a knot, its string tied to a little cloth sandbag on the table (coral, sky blue, marigold)",
    source: "new (2026-12-29), for Snug Lunch's fair-food table",
    draw(v, k) {
      const { ol, ink } = k, [b, s2, l] = BALLOONS[v];
      const shape = "M0,-40 C5.6,-40 9.2,-35.4 9.2,-30.2 C9.2,-24.8 4.8,-20.6 0,-19.8 C-4.8,-20.6 -9.2,-24.8 -9.2,-30.2 C-9.2,-35.4 -5.6,-40 0,-40 Z";
      return floor(5) + `<path d="M0,-18.4 C-1.8,-15 1.8,-11.6 0,-8.2 C-1.2,-6.2 .4,-5.4 0,-4.4" fill="none" stroke="${O}" stroke-width=".9" stroke-linecap="round"/>` +
        `<path d="M-4,-.9 C-4.4,-3 -3,-4.4 -1.2,-4.8 L-1.6,-5.8 H1.6 L1.2,-4.8 C3,-4.4 4.4,-3 4,-.9 C3.8,-.2 3.2,0 2.4,0 H-2.4 C-3.2,0 -3.8,-.2 -4,-.9 Z" fill="#b9855a" ${ol(1.1)}/>` +
        `<path d="M-1.6,-4.9 H1.6" stroke="${b}" stroke-width="1.3" stroke-linecap="round"/><path d="M-2.6,-3.2 C-3,-2.4 -3,-1.6 -2.8,-1" ${ink("#d0a378", .8)}/>` +
        `<path d="${shape}" fill="${b}"/><path d="M9.2,-30.2 C9.2,-24.8 4.8,-20.6 0,-19.8 C3,-21.6 5.8,-25 6.2,-29.6 C6.6,-33.8 5,-37.4 2.6,-39.6 C6.6,-38.6 9.2,-34.8 9.2,-30.2 Z" fill="${s2}"/>` +
        `<path d="M-5.8,-31.6 C-5.6,-34.4 -4,-36.6 -1.8,-37.4" ${ink(l, 1.8)}/>` +
        `<path d="${shape}" fill="none" ${ol()}/><path d="M-1.6,-18.2 L0,-20.2 L1.6,-18.2 Z" fill="${b}" ${ol(1.1)}/>`;
    },
  });

  // ---------- the onggi: a Korean earthenware crock with its lid ----------
  H.add("onggi", {
    variants: 1, line: 1.6,
    about: "a round brown earthenware crock (onggi) with a thick rolled rim, a wide lid and a finger-swiped wave band round its shoulder",
    source: "new (2026-12-29), for Snug Lunch's Korean BBQ table",
    draw(v, k) {
      const { ol, ink } = k, b = "#8a5a3a", s2 = "#6e4630", l = "#a8764e";
      const body = "M-8.6,-25.2 C-14.4,-23.8 -16.4,-18 -15.6,-12.6 C-15,-7.2 -11.4,-2.2 -7.6,-.6 C-7,-.2 -6.4,0 -5.6,0 H5.6 C6.4,0 7,-.2 7.6,-.6 C11.4,-2.2 15,-7.2 15.6,-12.6 C16.4,-18 14.4,-23.8 8.6,-25.2 Z";
      let wave = "M-14.4,-18.4";
      for (let i = 0; i < 8; i++) { const x0 = -14.4 + i * 3.6; wave += ` Q${r1(x0 + 1.8)},${i % 2 ? -16.4 : -20.4} ${r1(x0 + 3.6)},-18.4`; }
      return floor(14) + `<path d="${body}" fill="${b}"/>` +
        `<path d="M8.6,-25.2 C14.4,-23.8 16.4,-18 15.6,-12.6 C15,-7.2 11.4,-2.2 7.6,-.6 C7,-.2 6.4,0 5.6,0 H3.6 C8.4,-2.6 12,-7.6 12.4,-13 C12.8,-18 11.2,-22.6 7.4,-25 Z" fill="${s2}"/>` +
        `<path d="M-12.8,-14 C-13.2,-10.6 -12.4,-7.4 -10.8,-5" ${ink(l, 1.8)}/>` +
        `<path d="${wave}" ${ink("#c8a07a", 1)}/>` +
        `<path d="${body}" fill="none" ${ol()}/>` +
        `<rect x="-10" y="-28.4" width="20" height="3.8" rx="1.9" fill="${l}" ${ol(1.3)}/><path d="M-8,-27.4 H5" ${ink("#c08e62", .8)}/>` +
        `<path d="M-12.4,-27.8 C-12.4,-32.6 12.4,-32.6 12.4,-27.8 Z" fill="${b}" ${ol(1.3)}/><path d="M-8.4,-29.4 C-5.4,-31 -1.8,-31.2 1.4,-31.2" ${ink(l, 1.1)}/>` +
        `<ellipse cx="0" cy="-31.6" rx="3.6" ry="1.6" fill="${s2}" ${ol(1.1)}/>`;
    },
  });

  // ---------- the bamboo steamer: two baskets and a lid ----------
  H.add("steamer", {
    variants: 1, line: 1.6,
    about: "a stack of two round bamboo steamer baskets with a domed woven lid, bound with cane at each rim",
    source: "new (2026-12-29), for Snug Lunch's dim sum table; colours from the steamer-tray box",
    draw(v, k) {
      const { ol, ink } = k, b = "#e3c08a", s2 = "#c99a5e", l = "#f0d6a6", band = "#b9874e";
      const tier = (y0, y1) => `<path d="M-16,${y0} V${y1 - 2} C-16,${y1 - .8} -15,${y1} -13.6,${y1} H13.6 C15,${y1} 16,${y1 - .8} 16,${y1 - 2} V${y0} Z" fill="${b}" ${ol()}/>` +
        `<path d="M12,${y0 + .6} V${y1 - .4} M13.6,${y0 + .6} V${y1 - .6}" ${ink(s2, 1.2)}/><path d="M-13.6,${y0 + 2} V${y1 - 2}" ${ink(l, 1.4)}/>` +
        `<rect x="-16.6" y="${y0 - .2}" width="33.2" height="2.8" rx="1.2" fill="${band}" ${ol(1.1)}/>` +
        [-9, -1, 7].map((x) => `<path d="M${x},${y0 + .4} v1.8" ${ink("#8a6a3e", .8)}/>`).join("");
      return floor(16) + tier(-9.6, 0) + tier(-19.2, -9.6) +
        `<path d="M-15.4,-19.2 C-15.4,-25.4 -8.4,-27.8 0,-27.8 C8.4,-27.8 15.4,-25.4 15.4,-19.2 Z" fill="${b}" ${ol()}/>` +
        `<path d="M-10,-20 C-8.6,-23.4 -5,-25.4 -1,-25.8 M10.6,-20 C9.6,-23 7.6,-24.6 5,-25.4" ${ink(s2, .9)}/><path d="M-12.6,-21.4 C-11.6,-23.6 -9.6,-25 -7,-25.8" ${ink(l, 1.2)}/>` +
        `<rect x="-16" y="-20.4" width="32" height="2.6" rx="1.2" fill="${band}" ${ol(1.1)}/>` +
        `<path d="M-3.4,-27.6 C-3.4,-30 3.4,-30 3.4,-27.6 Z" fill="${band}" ${ol(1.1)}/>`;
    },
  });

  // ---------- the cactus: a little potted cactus in flower ----------
  H.add("cactus", {
    variants: 1, line: 1.6,
    about: "a little column cactus with two arms and a coral flower, in a terracotta pot",
    source: "new (2026-12-29), for Snug Lunch's taco table",
    draw(v, k) {
      const { ol, ink } = k, g = "#6e9a52", gd = "#4f7a45", gl = "#97b872", [t, td, tl] = H.P.terracotta;
      const cactus = "M-4,-15 V-30.4 C-4,-35.6 4,-35.6 4,-30.4 V-15 Z";
      const armL = "M-3.8,-20.6 H-6.6 C-8.4,-20.6 -9.6,-21.8 -9.6,-23.6 V-27.4 C-9.6,-29.6 -6.6,-29.6 -6.6,-27.4 V-23.8 H-3.8 Z";
      const armR = "M3.8,-23.4 H6.4 C8.2,-23.4 9.4,-24.6 9.4,-26.4 V-29 C9.4,-31.2 6.4,-31.2 6.4,-29 V-26.6 H3.8 Z";
      return floor(9.5) + `<path d="${armL}" fill="${g}" ${ol(1.3)}/><path d="${armR}" fill="${g}" ${ol(1.3)}/>` +
        `<path d="${cactus}" fill="${g}"/><path d="M1.6,-15 V-31 C1.6,-33 .8,-34 0,-34.4 C2.6,-34.4 4,-32.8 4,-30.4 V-15 Z" fill="${gd}"/><path d="M-2.2,-17 V-30.6" ${ink(gl, 1.2)}/>` +
        `<path d="${cactus}" fill="none" ${ol()}/>` +
        [[-1.4, -27], [1.2, -23], [-1.2, -19.4], [1.4, -30.6], [-7.8, -25.8], [7.8, -27.4]].map(([x, y]) => `<path d="M${x},${y} l.6,-.6" ${ink("#efe4cc", .7)}/>`).join("") +
        blossom(0, -35.4, 1.8, "#e9846f", "#f2cc6a") +
        `<path d="M-8.6,-15 L-6.8,-1.2 C-6.6,-.4 -6,0 -5.2,0 H5.2 C6,0 6.6,-.4 6.8,-1.2 L8.6,-15 Z" fill="${t}" ${ol()}/>` +
        `<path d="M5.6,-14.4 L4.4,-1 H5.2 C6,0 6.6,-.4 6.8,-1.2 L8.4,-14.4 Z" fill="${td}"/>` +
        `<rect x="-10" y="-18" width="20" height="3.8" rx="1" fill="${tl}" ${ol(1.3)}/><path d="M-8.4,-16.6 H4" ${ink("#eab090", .9)}/>`;
    },
  });

  // ---------- the herb bowl: a bowl of fresh herbs with a lime wedge ----------
  H.add("herb-bowl", {
    variants: 1, line: 1.6,
    about: "a blue-rimmed bowl heaped with fresh herb sprigs (basil, mint and long leaves) and a lime wedge",
    source: "new (2026-12-29), for Snug Lunch's Vietnamese table",
    draw(v, k) {
      const { ol, ink } = k;
      const leaf = (x, y, a, l, w, f, rib) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M0,0 C${-w},${r1(-l * .3)} ${r1(-w * .8)},${r1(-l * .8)} 0,${-l} C${r1(w * .8)},${r1(-l * .8)} ${w},${r1(-l * .3)} 0,0 Z" fill="${f}" ${ol(.9)}/><path d="M0,-.6 V${r1(-l + 1.4)}" ${ink(rib, .6)}/></g>`;
      const G1 = "#6e9a52", G2 = "#4f7a45", G3 = "#97b872", RIB = "#3d6b33";
      let s = floor(15);
      // the herbs, back to front
      s += leaf(-7, -11, -40, 12, 3.4, G2, "#2f5a2a") + leaf(6, -11, 38, 12.6, 3.4, G2, "#2f5a2a") + leaf(0, -11, -4, 16, 3.2, G1, RIB) +
        leaf(-3, -11, -22, 13, 4.6, G3, G1) + leaf(3.4, -11, 18, 13.4, 4.4, G1, RIB) + leaf(-10, -11, -62, 9, 3.6, G3, G1) + leaf(10, -11, 64, 9, 3.4, G1, RIB);
      // the lime wedge tucked in at the right
      s += `<g transform="translate(9 -13) rotate(28)"><path d="M-5,0 A5,5 0 0 1 5,0 Z" fill="#8cbc52" ${ol(1.1)}/><path d="M-3.8,-.1 A3.8,3.8 0 0 1 3.8,-.1 Z" fill="#d6e8a8"/><path d="M0,-.2 V-3.2 M0,-.2 L-2.4,-2.2 M0,-.2 L2.4,-2.2" ${ink("#6e9a3e", .55)}/></g>`;
      // the bowl and its foot
      s += `<path d="M-5.4,-1.6 L-6,0 H6 L5.4,-1.6 Z" fill="#dcd0b6" ${ol(1.2)}/>` +
        `<path d="M-15.6,-12.6 C-14.8,-5.4 -8.4,-1.4 0,-1.4 C8.4,-1.4 14.8,-5.4 15.6,-12.6 Z" fill="#f2ead8" ${ol()}/>` +
        `<path d="M15.4,-12 C14.6,-5.6 8.4,-1.6 0,-1.6 C6,-2.6 10.8,-6.4 11.8,-12 Z" fill="#dcd0b6"/>` +
        `<path d="M-15.2,-11 C-8,-8.6 8,-8.6 15.2,-11" ${ink("#7d97b5", 1.6)}/>` +
        `<path d="M-12.6,-9.4 C-11.4,-6.4 -9,-4.4 -6,-3.4" ${ink("#fbf5e8", 1.3)}/>` +
        `<path d="M-15.6,-12.6 C-8,-14 8,-14 15.6,-12.6" fill="none" ${ol(1.2)}/>`;
      return s;
    },
  });

  // ---------- the bread basket: a baguette and a roll on a linen napkin ----------
  H.add("bread-basket", {
    variants: 1, line: 1.6,
    about: "a low woven basket lined with a plain linen napkin, holding a baguette and a round roll",
    source: "new (2026-12-29), for Snug Lunch's Italian table; the weave after sword-fern's basket",
    draw(v, k) {
      const { ol, ink } = k, w = "#d9a868", wd = "#b9874e", wl = "#ecc890", crust = "#d99a52", crustD = "#b8783a", crustL = "#eab874";
      let s = floor(16);
      // the baguette leaning back, then the roll in front of it
      s += `<g transform="translate(2 -18) rotate(-24)"><rect x="-15" y="-4" width="30" height="8" rx="4" fill="${crust}" ${ol()}/><path d="M-12,2.4 H12" ${ink(crustD, 1)}/>` +
        [-9, -3, 3, 9].map((x) => `<path d="M${x - 1.6},-1.6 L${x + 1.4},1" ${ink(crustL, 1.4)}/>`).join("") + `</g>`;
      s += `<path d="M-13,-13 C-13,-19.6 -9.4,-22 -5.4,-22 C-1.4,-22 2.2,-19.6 2.2,-13 Z" fill="${crust}" ${ol()}/><path d="M-1,-13.4 C-.2,-17 -1.4,-19.8 -3.4,-21.2 C.4,-20.6 2.2,-17.6 2.2,-13.4 Z" fill="${crustD}"/>` +
        `<path d="M-9.4,-19.2 C-8.2,-17.6 -6.4,-17.4 -4.8,-18.6 M-6.2,-21.6 C-5.6,-20 -4.4,-19.2 -3,-19.4" ${ink(crustL, 1)}/>`;
      // the napkin's corners over the rim
      s += `<path d="M-16.6,-13 L-19.4,-6.4 L-12.4,-12.4 Z M16.6,-13 L19.6,-5.6 L12,-12.4 Z" fill="#efe4cc" ${ol(1.2)}/>`;
      s += `<path d="M-15.8,-12.6 L-13,-1.6 C-12.7,-.5 -12,0 -11,0 H11 C12,0 12.7,-.5 13,-1.6 L15.8,-12.6 Z" fill="${w}" ${ol()}/>` +
        `<path d="M10.4,-12.4 L9,-.2 H11 C12,0 12.7,-.5 13,-1.6 L15.6,-12.4 Z" fill="${wd}"/>` +
        [-4.4, -8].map((y) => `<path d="M${-15 + (12.6 + y) * .25},${y} H${15 - (12.6 + y) * .25}" ${ink(wd, .8)}/>`).join("") +
        [-10, -6, -2, 2, 6].map((x, i) => [[-12, -8.4], [-8, -4.6], [-4.2, -.8]].map(([y0, y1], j) => `<path d="M${r1(x + (i + j) % 2 * 2 + .4)},${y0 + .6} L${r1(x + (i + j) % 2 * 2 + .8)},${y1 - .4}" ${ink(wl, .9)}/>`).join("")).join("") +
        `<rect x="-17" y="-15" width="34" height="3.4" rx="1.7" fill="${wl}" ${ol(1.3)}/><path d="M-14,-13.3 H12" ${ink(w, .8)}/>`;
      return s;
    },
  });

  // ---------- the oil bottle: olive oil with a cork and a sprig label ----------
  H.add("oil-bottle", {
    variants: 1, line: 1.6,
    about: "a clear glass bottle of golden olive oil with a cork and a plain cream label with two olives and a leaf (no words)",
    source: "new (2026-12-29), for Snug Lunch's Italian table",
    draw(v, k) {
      const { ol, ink } = k;
      const bottle = "M-6.4,-19.6 C-6.4,-22.6 -2.8,-24 -2.4,-26.4 V-32 H2.4 V-26.4 C2.8,-24 6.4,-22.6 6.4,-19.6 V-2 C6.4,-.8 5.6,0 4.4,0 H-4.4 C-5.6,0 -6.4,-.8 -6.4,-2 Z";
      return floor(7.5) + `<path d="${bottle}" fill="#e6eee4"/>` +
        `<path d="M-5.8,-18.6 C-5.8,-20.4 -4.6,-21.4 -3.6,-22 H3.6 C4.6,-21.4 5.8,-20.4 5.8,-18.6 V-2.2 C5.8,-1.2 5.2,-.6 4.2,-.6 H-4.2 C-5.2,-.6 -5.8,-1.2 -5.8,-2.2 Z" fill="#e8c24a"/>` +
        `<path d="M5.8,-18.6 V-2.2 C5.8,-1.2 5.2,-.6 4.2,-.6 H2.4 C3.4,-1.4 3.8,-2.6 3.8,-4 V-18 C3.8,-19.6 3.2,-21.2 2.4,-22 H3.6 C4.6,-21.4 5.8,-20.4 5.8,-18.6 Z" fill="#cfa632"/>` +
        `<ellipse cx="0" cy="-21.9" rx="3.6" ry=".8" fill="#f2d670"/>` +
        `<path d="M-4.6,-18 V-4" ${ink("#f6e3a0", 1.3)}/><path d="M-1,-31 V-25.6" ${ink("#f4f8f2", 1)}/>` +
        `<path d="${bottle}" fill="none" ${ol()}/>` +
        `<rect x="-5" y="-15.4" width="10" height="9" rx="1.4" fill="#f4e6cf" ${ol(1.1)}/>` +
        // two olives and a leaf on the label
        `<path d="M-.2,-12.4 C1,-14.4 3,-14.8 3.8,-14.2 C3,-12.8 1.4,-12.2 -.2,-12.4 Z" fill="#7d8f55"/>` +
        `<ellipse cx="-1.6" cy="-9.8" rx="1.9" ry="2.3" fill="#5a6a3a"/><ellipse cx="1.8" cy="-9.4" rx="1.7" ry="2.1" fill="#7d8f45"/><path d="M-2.4,-10.8 l.5,-.5" ${ink("#8a9a5a", .6)}/>` +
        `<rect x="-2.2" y="-35.6" width="4.4" height="4.4" rx="1" fill="#c9a47a" ${ol(1.1)}/><path d="M-1,-34.6 V-32.4" ${ink("#ddbe96", .8)}/>`;
    },
  });

  // ---------- the salsa bowl: a terracotta bowl of tomato salsa with a tortilla chip ----------
  H.add("salsa-bowl", {
    variants: 1, line: 1.6,
    about: "a low terracotta bowl of chunky tomato salsa with a tortilla chip dipped in it",
    source: "new (2026-12-29), for Snug Lunch's taco table",
    draw(v, k) {
      const { ol, ink } = k, [t, td, tl] = H.P.terracotta;
      const chip = (x, r) => `<g transform="translate(${x} -12) rotate(${r})"><path d="M-5.4,1 Q-1,-6 1.4,-10.4 Q3.6,-4 5.4,1 Z" fill="#eec46a" ${ol(1.2)}/><path d="M1.2,-6 L2.6,0" ${ink("#d9a648", .9)}/><circle cx="-1" cy="-3" r=".5" fill="#d9a648"/></g>`;
      return floor(14) + chip(4, 28) +
        `<ellipse cx="0" cy="-12.4" rx="12.6" ry="2.8" fill="#d9573c" ${ol(1.3)}/>` +
        `<circle cx="-6" cy="-12.6" r="1.1" fill="#b8402c"/><circle cx="-1.4" cy="-11.6" r="1" fill="#f2e6c8"/><circle cx="3" cy="-12.8" r="1.1" fill="#8cbc52"/><circle cx="7" cy="-12" r="1" fill="#b8402c"/><circle cx="1" cy="-13.6" r=".9" fill="#e9846f"/>` +
        `<path d="M-14,-12.6 C-13.4,-5.4 -8,-2.2 0,-2.2 C8,-2.2 13.4,-5.4 14,-12.6 C9,-10.6 -9,-10.6 -14,-12.6 Z" fill="${t}" ${ol()}/>` +
        `<path d="M13.8,-12.4 C13.2,-5.6 8,-2.4 0,-2.4 C5.6,-3.4 9.6,-6.6 10.6,-11.6 Z" fill="${td}"/><path d="M-11.4,-9.6 C-10.4,-6.8 -8,-4.8 -5.4,-4" ${ink(tl, 1.3)}/>` +
        `<path d="M-5,-2.6 L-5.6,0 H5.6 L5,-2.6 Z" fill="${td}" ${ol(1.2)}/>`;
    },
  });

  // ---------- the cake stand: a footed stand with a little frosted cake ----------
  H.add("cake-stand", {
    variants: 1, line: 1.6,
    about: "a mint footed cake stand holding a little round layer cake in pink frosting with cream drips and a strawberry",
    source: "new (2026-12-29), for Snug Lunch's dessert table; mint from the bakery-box rim, the strawberry is the house strawberry",
    draw(v, k) {
      const { ol, ink } = k, m = "#a8dcc8", md = "#7fbfa9", ml = "#c4e8da";
      let s = floor(9);
      // the stand: a foot, a stem and the plate
      s += `<path d="M-8,0 C-8,-2.6 -4.4,-3.6 -2.2,-4 V-10.6 H2.2 V-4 C4.4,-3.6 8,-2.6 8,0 Z" fill="${m}" ${ol()}/><path d="M1,-10.4 V-4.2 C3.6,-3.6 6,-2.6 6.6,-1" ${ink(md, 1)}/>` +
        `<path d="M-18,-12.6 C-18,-10.8 -10,-9.8 0,-9.8 C10,-9.8 18,-10.8 18,-12.6 C18,-13.6 -18,-13.6 -18,-12.6 Z" fill="${m}" ${ol()}/>` +
        `<path d="M-17.4,-12.2 C-10,-11.2 10,-11.2 17.4,-12.2" ${ink(ml, 1)}/>`;
      // the cake: pink sides, a cream top dripping over, a strawberry on top
      s += `<path d="M-11,-26.6 V-13.6 H11 V-26.6 Z" fill="#f6c8c8" ${ol()}/><path d="M7.6,-26.4 V-13.8 H10.8 V-26.4 Z" fill="#e8aeb0"/>` +
        `<path d="M-11,-20 H11" ${ink("#fbf1e1", 1.4)}/><path d="M-9.6,-24 V-16" ${ink("#fbdcda", 1.3)}/>` +
        `<path d="M-11.4,-26.6 C-11.4,-29.6 11.4,-29.6 11.4,-26.6 V-24.4 C10.6,-22.8 9.6,-22.8 9.2,-24.2 C8.6,-25.6 7.6,-25.2 7.2,-23.4 C6.8,-21.6 5.4,-21.6 5,-23.6 C4.6,-25 3.4,-25 3,-24 C2.4,-22.6 1.2,-22.8 .8,-24.2 C.4,-25.4 -1,-25.4 -1.4,-23.8 C-1.8,-22 -3.4,-22 -3.8,-23.8 C-4.2,-25.2 -5.4,-25.2 -5.8,-24.2 C-6.4,-22.8 -7.6,-22.8 -8,-24.2 C-8.4,-25.4 -9.6,-25.4 -10.2,-24 C-10.6,-23.2 -11.2,-23.4 -11.4,-24.4 Z" fill="#fbf1e1" ${ol(1.2)}/>` +
        `<path d="M-6.4,-27.8 C-3,-28.6 1,-28.6 4.4,-28.2" ${ink("#fffaf0", 1)}/>` +
        H.svg("strawberry", { x: 0, y: -27, size: 12 });
      return s;
    },
  });
})();

/* ======================= the room, kitchen and night-patch props (2026-12-31) =======================
 * Jaime: new scenes start from our best drawings, not plain first drafts. Each prop below is copied and adapted
 * from the best existing drawing in the repo (the comment and `source` name the file and function); every one has a
 * day colouring and a night one ({ night: true }) matching the spooky version where one exists, and named colours in
 * pal that a game can override with { palette }. The games keep their own copies until they are touched anyway. */

/* ---------- group F: furniture (book-row, book-lying, bookcase, grandfather-clock, wall-clock, fireplace, candle, window) ----------
 * The best furniture drawings from the rooms and the manor (2026-12-31, Jaime: "no more goofy-looking books, clocks, rugs
 * and armchairs"), copied from their sources and fitted into the prop box. Each takes { night: true } for the Lantern Manor
 * colouring (lantern-festival/js/manor.js), and palette keys to recolour. The outline stays the house #7a4e32 by night too
 * (a game with its own night outline swaps it, like galaxies' prop()).
 * Big pieces are drawn in their source coordinates and scaled into the box; S(w) keeps the outline at house weight
 * (a source width of 2.2 becomes about 1.6 box units) whatever the scale. */
(function () {
  "use strict";
  const H = window.HOUSE_PROPS, O = H.P.O;
  const f = (n) => Math.round(n * 100) / 100;
  // the outline at a source width w, drawn at scale sc: 2.2 -> ~1.57 box units, 1 -> ~0.85, 0.6 -> ~0.6
  const Sk = (sc) => (w = 2) => `stroke="${O}" stroke-width="${f((0.25 + 0.6 * w) / sc)}" stroke-linejoin="round" stroke-linecap="round"`;
  const at = (sc, tx, ty, inner) => `<g transform="scale(${f(sc)}) translate(${f(-tx)} ${f(-ty)})">${inner}</g>`;

  // the book colours: [cover, its shaded edge] (day: the Book Nook's; night: the manor's BK)
  const BK_DAY = [["#b85a4a", "#9a4a3c"], ["#4f6688", "#3f5470"], ["#d4a843", "#b88f35"], ["#7d8f55", "#65763f"], ["#8a5a7a", "#734866"], ["#b8643e", "#9a5232"], ["#7fa3a0", "#5f8380"]];
  const BK_NIGHT = [["#9e4a3c", "#7e3a30"], ["#3e5272", "#33445e"], ["#b88f35", "#94722a"], ["#6a7a46", "#56643a"], ["#74486a", "#5e3a56"], ["#b8643e", "#9a5232"], ["#4f6e6b", "#405a58"]];
  const BOOKS = { day: { band: "#d4a843", band2: "#efe4cc", label: "#efe4cc", mark: "#a8865a", page: "#efe4cc", pageL: "#c9b99a", pageD: "#d8ccb0", light: "#f2e6cc" },
    night: { band: "#e0bd72", band2: "#d8cdb4", label: "#d8cdb4", mark: "#5a3e2a", page: "#d8cdb4", pageL: "#b0a68e", pageD: "#c4b89c", light: "#c4b89c" } };

  // a book standing up (room-booknook2.js upBook2 / manor.js spine): a spine with a rounded head cap, raised bands, a title
  // label with lettering marks (or a gilt diamond), a light edge and a shaded edge. x the left edge, base its foot.
  function upBook(x, base, w, h, col, c, kind, S) {
    const t = base - h, [cv, cs] = col;
    let s = `<path d="M${f(x)},${base} V${f(t + 1.6)} Q${f(x + w / 2)},${f(t - 1)} ${f(x + w)},${f(t + 1.6)} V${base}Z" fill="${cv}" ${S(1.3)}/>`;
    s += `<path d="M${f(x + w - 1.7)},${f(t + 1.5)} H${f(x + w - 0.55)} V${base - 0.55} H${f(x + w - 1.7)}Z" fill="${cs}"/>`;
    s += `<path d="M${f(x + 0.6)},${f(t + 3.6)} H${f(x + w - 0.6)} M${f(x + 0.6)},${f(t + 5.4)} H${f(x + w - 0.6)} M${f(x + 0.6)},${base - 3} H${f(x + w - 0.6)}" stroke="${c.band}" stroke-width=".8"/>`;
    if (kind === 1) s += `<path d="M${f(x + w / 2)},${f(t + h * 0.4)} l${f(w * 0.28)},${f(h * 0.08)} l${f(-w * 0.28)},${f(h * 0.08)} l${f(-w * 0.28)},${f(-h * 0.08)}Z" fill="${c.band}"/><circle cx="${f(x + w / 2)}" cy="${f(t + h * 0.48)}" r=".6" fill="${cv}"/>`;
    else if (kind === 0) s += `<path d="M${f(x + 1.3)},${f(t + h * 0.34)} H${f(x + w - 1.9)} V${f(t + h * 0.34 + Math.min(6, h * 0.24))} H${f(x + 1.3)}Z" fill="${c.label}"/>` +
      `<path d="M${f(x + 2.1)},${f(t + h * 0.34 + 1.7)} H${f(x + w - 2.7)} M${f(x + 2.1)},${f(t + h * 0.34 + 3.4)} H${f(x + w - 3.3)}" stroke="${c.mark}" stroke-width=".6"/>`;
    return s;
  }
  // a book lying flat (room-booknook2.js flatBook): spine on the left with two bands, the cream page block between the boards
  function flatBook(x, y, w, h, col, c, S) {
    const t = Math.max(1.4, h * 0.16), sp = Math.min(7, Math.max(4.6, w * 0.16)), [cv, cs] = col;
    let b = `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="1.4" fill="${cv}" ${S(1.3)}/>` +
      `<rect x="${f(x + sp)}" y="${f(y + t)}" width="${f(w - sp - 1.2)}" height="${f(h - t * 2)}" fill="${c.page}"/>` +
      `<path d="M${f(x + sp)},${f(y + t + 0.5)} H${f(x + w - 1.2)}" stroke="${c.pageD}" stroke-width=".8"/>`;
    const n = Math.max(1, Math.round((h - t * 2) / 2.6));
    for (let i = 1; i <= n; i++) b += `<path d="M${f(x + sp + 1.6)},${f(y + t + (h - t * 2) * i / (n + 1))} H${f(x + w - 2.4)}" stroke="${c.pageL}" stroke-width=".5"/>`;
    b += `<path d="M${f(x + sp)},${f(y + t)} V${f(y + h - t)}" stroke="${cs}" stroke-width=".9"/>` +
      `<path d="M${f(x + 1.7)},${f(y + 1.1)} V${f(y + h - 1.1)} M${f(x + sp - 1.7)},${f(y + 1.1)} V${f(y + h - 1.1)}" stroke="${c.band}" stroke-width=".85"/>`;
    return b;
  }

  // ---------- book-row: room-booknook2.js upBook2 + lantern-festival/js/manor.js spine (a row of standing books) ----------
  H.add("book-row", {
    variants: 2, line: 1.3, pal: BOOKS,
    about: "a row of standing books with banded spines, title labels and gilt diamonds, the last one leaning (2 arrangements)",
    source: "arcade/js/room-booknook2.js upBook2 (the shelf books) + lantern-festival/js/manor.js spine (night colours)",
    draw(v, k) {
      const c = k.c, BK = k.night ? BK_NIGHT : BK_DAY, S = Sk(1);
      const rows = [
        [[-17, 6.4, 30, 0, 0], [-10.6, 7, 34, 1, 1], [-3.6, 5.6, 27, 2, 2], [2, 7, 32, 3, 0]],
        [[-17, 7, 33, 6, 1], [-10, 5.6, 26, 5, 0], [-4.4, 6.6, 36, 1, 0], [2.2, 6, 29, 4, 1]],
      ][v];
      let s = `<ellipse cx="0" cy="-.3" rx="18" ry="1.5" fill="#5a3e2a" opacity=".14"/>`;
      for (const [x, w, h, b, kind] of rows) s += upBook(x, 0, w, h, BK[b], c, kind, S);
      // the last book leans on its neighbour, its foot corner on the shelf
      const lb = v ? [9.2, 6.6, 30, 3, 0] : [9, 6.2, 28, 4, 1];
      s += `<g transform="rotate(${v ? 16 : 18} ${lb[0]} 0)">${upBook(lb[0], 0, lb[1], lb[2], BK[lb[3]], c, lb[4], S)}</g>`;
      return s;
    },
  });

  // ---------- book-lying: room-booknook2.js flatBook (books lying flat, spines to the front) ----------
  H.add("book-lying", {
    variants: 3, line: 1.3, pal: BOOKS,
    about: "books lying flat, spines to the front with two bands each and the cream page block between the boards (1, 2 or 3 books; the top one has a ribbon)",
    source: "arcade/js/room-booknook2.js flatBook (and the stack() ribbon) + lantern-festival/js/manor.js flat (night colours)",
    draw(v, k) {
      const c = k.c, BK = k.night ? BK_NIGHT : BK_DAY, S = Sk(1);
      const books = [[[-17, 34, 10, 0]], [[-17, 34, 9, 1], [-14, 29, 8, 5]], [[-17, 34, 9, 3], [-15, 31, 7.4, 0], [-12.6, 26, 8.4, 1]]][v];
      let s = `<ellipse cx="0" cy="-.3" rx="18" ry="1.5" fill="#5a3e2a" opacity=".14"/>`, y = 0;
      books.forEach(([x, w, h, b], i) => {
        y -= h;
        s += flatBook(x, y, w, h, BK[b], c, S);
        if (i === books.length - 1) { const bx = x + w - 7; s += `<path d="M${f(bx)},${f(y + h)} C${f(bx + .7)},${f(y + h + 3)} ${f(bx - 1)},${f(y + h + 4.4)} ${f(bx)},${f(y + h + 6.4)} L${f(bx + 1.4)},${f(y + h + 5)} L${f(bx + 2.4)},${f(y + h + 6.8)} C${f(bx + 1.8)},${f(y + h + 4)} ${f(bx + 2.4)},${f(y + h + 2)} ${f(bx + 2)},${f(y + h)}Z" fill="${k.night ? "#a8503a" : "#b85a4a"}" ${S(.9)}/>`; }
      });
      return s;
    },
  });

  // ---------- bookcase: lantern-festival/js/manor.js bookcase (crown, scalloped frieze, rosette, hourglass, globe) with
  // the room-booknook2.js shelf2 colours by day ----------
  H.add("bookcase", {
    variants: 1, line: 1.6,
    pal: {
      day: { case: "#8a5a3a", caseL: "#9e6c48", back: "#5a3a26", shelf: "#9e6c48", shelfL: "#c48e58", carve: "#c48e58", carveD: "#74482d", glass: "#a9bfd2", sea: "#7d97b5", land: "#7d8f55", brass: "#c9a050", brassL: "#e0bd72", brassD: "#a8823a", sand: "#e0b860", ink: "#7a4e32" },
      night: { case: "#5c3626", caseL: "#7a4a32", back: "#3a2218", shelf: "#7a4a32", shelfL: "#965e40", carve: "#a0663f", carveD: "#7e4c2c", glass: "#3f6472", sea: "#3f6472", land: "#6a7a46", brass: "#c9a050", brassL: "#e0bd72", brassD: "#a8823a", sand: "#f0a85a", ink: "#3a2a2a" },
    },
    about: "a carved bookcase: a crown with a scalloped frieze and a rosette, three shelves of banded books (some leaning, some lying), a brass hourglass, a little globe and the house book stack",
    source: "lantern-festival/js/manor.js bookcase (shape) + arcade/js/room-booknook2.js shelf2 (the walnut crown's day colours)",
    draw(v, k) {
      const c = k.c, sc = 40 / 116.6, S = Sk(sc), BK = k.night ? BK_NIGHT : BK_DAY, bc = BOOKS[k.night ? "night" : "day"];
      const sp = (x, base, w, h, b, kind) => upBook(x, base, w, h, BK[b], bc, kind, S);
      let o = `<ellipse cx="351" cy="112" rx="40" ry="3.4" fill="#5a3e2a" opacity=".14"/>`;
      o += `<path d="M316 112 V8 H386 V112 Z" fill="${c.case}" ${S(2.2)}/><path d="M322 13 H380 V104 H322 Z" fill="${c.back}"/>`;
      o += `<path d="M318.6 14 C319.6 40 317.8 70 318.8 104 M383.4 18 C382.4 46 384 76 383.2 102" fill="none" stroke="${c.caseL}" stroke-width="1" stroke-linecap="round"/>`;
      // shelf 1 (base 40): books, one leaning, a brass hourglass
      for (const [x, w, h, b, kd] of [[323, 6, 18, 0, 0], [329, 7, 20, 2, 1], [336, 5, 16, 1, 2], [341, 7, 19, 3, 0], [348, 6, 17, 4, 1]]) o += sp(x, 40, w, h, b, kd);
      o += `<g transform="rotate(-16 359 40)">${sp(359, 40, 6, 18, 6, 0)}</g>`;
      o += `<path d="M368 40 H379 V38 H368 Z M368 24 H379 V26 H368 Z" fill="${c.brass}" ${S(1)}/><path d="M370 26 Q370 31 373.5 32 Q370 33 370 38 H377 Q377 33 373.5 32 Q377 31 377 26 Z" fill="${c.glass}" ${S(1)}/>`;
      o += `<path d="M371.2 37.4 Q373.5 33.6 375.8 37.4 Z M372 27.6 H375 Q374.4 29.6 373.5 30.4 Q372.6 29.6 372 27.6 Z" fill="${c.sand}"/><path d="M373.5 31.6 V36" stroke="${c.sand}" stroke-width="0.5"/>`;
      // shelf 2 (base 72): books, one leaning, two lying flat, the globe on its brass stand
      for (const [x, w, h, b, kd] of [[323, 7, 22, 1, 0], [330, 6, 24, 5, 1], [336, 6, 19, 3, 2], [342, 7, 23, 0, 0]]) o += sp(x, 72, w, h, b, kd);
      o += `<g transform="rotate(-14 352 72)">${sp(352, 72, 6, 21, 4, 1)}</g>`;
      o += flatBook(357, 68, 20, 4, BK[2], bc, S) + flatBook(358.4, 64, 17, 4, BK[1], bc, S);
      o += `<path d="M363 64 H373 L371 62 H365 Z" fill="${c.brass}" ${S(0.9)}/><path d="M368 62 V60" stroke="${c.brassD}" stroke-width="1.6"/>`;
      o += `<circle cx="368" cy="54.6" r="5" fill="${c.sea}" ${S(1.1)}/><path d="M365 52 Q367 50.4 368.6 52 Q370 54 368 55.4 Q366.4 56 365.4 54.6 Z M369.6 57 Q371.6 56 372 58" fill="${c.land}"/>`;
      o += `<path d="M362 54.6 A6.2 6.2 0 0 0 374.2 54.6" fill="none" stroke="${c.brass}" stroke-width="1.2"/>`;
      // shelf 3 (base 104): tall books, one leaning, the house book stack
      for (const [x, w, h, b, kd] of [[323, 7, 24, 0, 1], [330, 6, 26, 6, 0], [336, 7, 22, 2, 2]]) o += sp(x, 104, w, h, b, kd);
      o += `<g transform="rotate(-18 346 104)">${sp(346, 104, 6, 22, 3, 0)}</g>`;
      o += H.svg("book", { x: 364, y: 104, size: 32, variant: 2 });
      // the shelves, the plinth, the crown with its scalloped frieze and rosette
      for (const y of [40, 72]) o += `<path d="M321 ${y} H381 V${y + 4} H321 Z" fill="${c.shelf}" ${S(1.4)}/>`;
      o += `<path d="M314 104 H388 V112 H314 Z" fill="${c.shelf}" ${S(1.8)}/><path d="M317 106.6 H385" stroke="${c.shelfL}" stroke-width="1"/>`;
      let hem = "M322 13 H380 V16";
      for (let i = 6; i > 0; i--) hem += ` Q${f(322 + (i - 0.5) * 58 / 6)} 21.4 ${f(322 + (i - 1) * 58 / 6)} 16`;
      o += `<path d="${hem} Z" fill="${c.case}" ${S(1.2)}/>`;
      for (let i = 0; i < 6; i++) o += `<path d="M${f(322 + (i + 0.22) * 58 / 6)} 16.6 Q${f(322 + (i + 0.5) * 58 / 6)} 13.8 ${f(322 + (i + 0.78) * 58 / 6)} 16.6" fill="none" stroke="${c.carve}" stroke-width="0.9" stroke-linecap="round"/>`;
      o += `<path d="M312 2 H390 V8.4 H312 Z" fill="${c.shelf}" ${S(1.8)}/><path d="M315 4.8 H387" stroke="${c.shelfL}" stroke-width="1"/><path d="M314 8.4 H388 V10.6 H314 Z" fill="${c.carveD}" ${S(1.2)}/>`;
      o += `<path d="M343 2 Q345 -3.4 351 -4.2 Q357 -3.4 359 2 Z" fill="${c.shelf}" ${S(1.4)}/><circle cx="351" cy="-0.6" r="2.2" fill="${c.carve}" ${S(1)}/><circle cx="351" cy="-0.6" r="0.8" fill="${c.case}"/>`;
      return at(sc, 351, 112, o);
    },
  });

  // ---------- grandfather-clock: spot-of-tea/js/scene.js clockArt (the five shop designs, CLOCKS) with the
  // lantern-festival/js/manor.js gClock night colours ----------
  const CLOCKS = [
    { name: "walnut moon-dial", c: "#b9794a", c2: "#8f5a36", t: "#dba673", n: ["#7a4a32", "#5c3626", "#a0663f"], top: "moon", inlay: "fan" },
    { name: "green lacquer", c: "#3f7758", c2: "#2f5a45", t: "#e0b040", n: ["#2f5a45", "#1f4031", "#c9a050"], top: "cornice", inlay: "sprig" },
    { name: "burgundy with brass finials", c: "#ae4650", c2: "#8f3540", t: "#e0b040", n: ["#7a3e4a", "#5e2e38", "#c9a050"], top: "finials", inlay: "diamond" },
    { name: "slim ivory and gold", c: "#efdcae", c2: "#d6bd85", t: "#e0b040", n: ["#a89a7e", "#8a7c62", "#c9a050"], top: "point", inlay: "diamond", slim: true },
    { name: "scroll-top sun and moon", c: "#8f5a36", c2: "#754829", t: "#dba673", n: ["#5c3626", "#4a2a1e", "#7a4a32"], top: "scroll", inlay: "star" },
  ];
  H.add("grandfather-clock", {
    variants: 5, line: 1.5,
    pal: {
      day: { gold: "#e0b040", gold2: "#b98528", cream: "#fbf3e2", glass: "#f8f0dc", sky: "#2f4479", shadow: "#cdab7c" },
      night: { gold: "#c9a050", gold2: "#a8823a", cream: "#f2e6cc", glass: "#16262d", sky: "#2c4a63", shadow: "#162a31" },
    },
    about: "a grandfather clock: bracket feet, a plinth with marquetry, the trunk's glass door with two brass weights and the pendulum, the hood with a brass dial plate (5: walnut moon-dial, green lacquer, burgundy with finials, slim ivory, scroll-top sun and moon)",
    source: "spot-of-tea/js/scene.js clockArt (CLOCKS, P.gclock); night colours from lantern-festival/js/manor.js gClock",
    draw(v, k) {
      const D = CLOCKS[v], P = k.c, sc = 40 / 168;
      // a finer outline than the other big pieces: the clock is slim, and the house weight swallowed its trunk
      const S = (w = 2) => `stroke="${O}" stroke-width="${f((0.12 + 0.42 * w) / sc)}" stroke-linejoin="round" stroke-linecap="round"`;
      const [c, c2, t] = k.night ? D.n : [D.c, D.c2, D.t];
      const GOLD = P.gold, GOLD2 = P.gold2, CREAM = P.cream, GL = P.glass, SKY = P.sky, INK = O;
      const hw = D.slim ? 11 : 13, bw = D.slim ? 15 : 17, hd = D.slim ? 16 : 18;
      const R = (x, y, w, h, fl, rx = 2, sw = 2) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fl}" ${S(sw)}/>`;
      const arch = D.top === "moon" || D.top === "scroll", pr = D.slim ? 11.8 : 13.2, fy = arch ? -126 : -131.5, dr = pr - 1.5, hands = [[0, -10.6], [6.4, 3.7]];
      const ball = (x, y, r = 2.5) => `<path d="M${x},${y + r + 2.4} V${y + r - 0.5}" ${S(2.4)}/><circle cx="${x}" cy="${y}" r="${r}" fill="${GOLD}" ${S(1.3)}/>`;
      const tube = (d, col, core = 2.6) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${f(core + 2 * (0.12 + 0.42 * 1.6) / sc)}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="${core}" stroke-linecap="round" stroke-linejoin="round"/>`;
      const sparkle = (x, y, r, col, w = 1.6) => `<path d="M${x},${y - r} Q${x + r * 0.2},${y - r * 0.2} ${x + r},${y} Q${x + r * 0.2},${y + r * 0.2} ${x},${y + r} Q${x - r * 0.2},${y + r * 0.2} ${x - r},${y} Q${x - r * 0.2},${y - r * 0.2} ${x},${y - r} Z" fill="${col}" ${S(w)}/>`;
      let top = "";
      if (D.top === "moon") top = ball(-hd + 2.5, -158) + ball(hd - 2.5, -158) + `<path d="M${-hd},-153 C${-hd},-167 ${hd},-167 ${hd},-153 Z" fill="${c}" ${S(2)}/><path d="M-9,-155.4 Q0,-162.6 9,-155.4" fill="none" stroke="${t}" stroke-width="1.5" stroke-linecap="round"/><circle cx="0" cy="-156.2" r="1.5" fill="${GOLD}" ${S(1)}/>`;
      else if (D.top === "cornice") top = ball(-13, -164.2, 2.2) + ball(13, -164.2, 2.2) + R(-16, -164.5, 32, 6, c, 2) + R(-20, -160, 40, 7, t, 2.5) + `<path d="M-15,-156.5 H15" stroke="${c2}" stroke-width="1.4" stroke-linecap="round"/><path d="M-11,-161.6 H11" stroke="${GOLD}" stroke-width="1.2" stroke-linecap="round"/>`;
      else if (D.top === "finials") top = `<path d="M-19,-153 L-4,-162 V-153 Z M19,-153 L4,-162 V-153 Z" fill="${c}" ${S(2)}/><path d="M-14.5,-154.8 L-6,-159.8 M14.5,-154.8 L6,-159.8" stroke="${GOLD}" stroke-width="1.2" stroke-linecap="round"/>` + ball(-15.5, -158.6) + ball(15.5, -158.6) + ball(0, -161.4, 2.8);
      else if (D.top === "point") top = ball(-hd + 2, -157.6, 2.2) + ball(hd - 2, -157.6, 2.2) + `<path d="M${-hd - 1},-153 L0,-165 L${hd + 1},-153 Z" fill="${c}" ${S(2)}/><path d="M0,-155 L-8.5,-155.2 M0,-155 L-5.4,-158.6 M0,-155 V-161 M0,-155 L5.4,-158.6 M0,-155 L8.5,-155.2" stroke="${GOLD}" stroke-width="1.2" stroke-linecap="round"/><circle cx="0" cy="-155" r="1.6" fill="${GOLD}" ${S(0.9)}/>`;
      else top = tube("M-18,-153 C-18,-162 -8,-164 -5.4,-158.6", c) + tube("M18,-153 C18,-162 8,-164 5.4,-158.6", c) +
        `<circle cx="-5.2" cy="-157.6" r="2.3" fill="${GOLD}" ${S(1.3)}/><circle cx="5.2" cy="-157.6" r="2.3" fill="${GOLD}" ${S(1.3)}/>` + ball(0, -161.6, 2.6);
      // the painted arch over the dial: a navy night with a gold moon and stars, or the sun and the moon together
      const lun = !arch ? "" : `<path d="M${-pr + 2.6},${fy - pr + 0.5} C${-pr + 2.6},${fy - pr - 11.5} ${pr - 2.6},${fy - pr - 11.5} ${pr - 2.6},${fy - pr + 0.5} Z" fill="${SKY}" ${S(1.4)}/>` +
        (D.top === "scroll" ? `<circle cx="-4.4" cy="${fy - pr - 3.6}" r="2.5" fill="${GOLD}"/><path d="M-4.4,${fy - pr - 7.4} v.1 M-8.1,${fy - pr - 3.6} h.1 M-7,${fy - pr - 6.3} h.1 M-1.8,${fy - pr - 6.3} h.1" stroke="${GOLD}" stroke-width="1.2" stroke-linecap="round"/><circle cx="4.6" cy="${fy - pr - 3.8}" r="2.4" fill="${CREAM}"/><circle cx="5.9" cy="${fy - pr - 4.6}" r="2" fill="${SKY}"/>`
          : `<circle cx="0" cy="${fy - pr - 3.8}" r="2.7" fill="${GOLD}"/><circle cx="1.5" cy="${fy - pr - 4.7}" r="2.2" fill="${SKY}"/><path d="M-6.4,${fy - pr - 2.6} h.1 M6,${fy - pr - 3.4} h.1 M4.2,${fy - pr - 6.4} h.1" stroke="${CREAM}" stroke-width="1.2" stroke-linecap="round"/>`);
      const inlay = D.inlay === "fan" ? `<path d="M-7,-12.6 A7,7 0 0 1 7,-12.6 Z" fill="${t}" ${S(1.1)}/><path d="M0,-12.6 V-19 M0,-12.6 L-4.6,-17.4 M0,-12.6 L4.6,-17.4" ${S(0.9)}/>`
        : D.inlay === "sprig" ? `<path d="M-7,-12 C-3,-13 2,-15 6.5,-20.5" fill="none" stroke="${GOLD}" stroke-width="1.3" stroke-linecap="round"/><circle cx="-2.6" cy="-17" r="1.7" fill="${GOLD}"/><circle cx="3.4" cy="-14" r="1.7" fill="${GOLD}"/><circle cx="6.6" cy="-20.6" r="1.6" fill="${GOLD}"/><circle cx="-6" cy="-14.6" r="1.1" fill="${GOLD}"/>`
        : D.inlay === "star" ? sparkle(0, -16.4, 5, GOLD, 1.1)
        : `<path d="M-6,-16.4 L0,-21.2 L6,-16.4 L0,-11.6 Z" fill="${GOLD}" ${S(1.1)}/><circle cx="0" cy="-16.4" r="1.2" fill="${c}"/>`;
      const wx = D.slim ? 4.3 : 5.6, weight = (x, y) => `<path d="M${x},-97 V${y - 9}" stroke="${GOLD2}" stroke-width="0.9" stroke-dasharray="1.4 1.2"/><rect x="${x - 1.8}" y="${y - 9}" width="3.6" height="9" rx="1.3" fill="${GOLD}" ${S(1.1)}/>`;
      const o = `<ellipse cx="0" cy="1" rx="19.8" ry="2.6" fill="${P.shadow}"/>` +
        R(-bw - 1, -4.5, 8, 4.5, c2, 1.5, 1.7) + R(bw - 7, -4.5, 8, 4.5, c2, 1.5, 1.7) + R(-bw - 2, -8, bw * 2 + 4, 4.5, t, 2, 1.7) +
        R(-bw, -27, bw * 2, 20, c) + `<rect x="${-bw + 3.4}" y="-24" width="${bw * 2 - 6.8}" height="14" rx="1.5" fill="none" stroke="${c2}" stroke-width="1.2"/>` + inlay +
        R(-hw, -104, hw * 2, 76, c) +
        `<rect x="${-hw + 3.6}" y="-99.5" width="${hw * 2 - 7.2}" height="66" rx="${arch ? hw - 3.6 : 2.4}" fill="${GL}" ${S(1.7)}/>` +
        weight(-wx, -66) + weight(wx, -74) +
        `<g transform="translate(0 -96)"><path d="M0,0 V40" stroke="${GOLD2}" stroke-width="1.5" stroke-linecap="round"/><circle cx="0" cy="43" r="5" fill="${GOLD}" ${S(1.5)}/><circle cx="0" cy="43" r="2.5" fill="none" stroke="${GOLD2}" stroke-width="1"/></g>` +
        `<circle cx="${hw - 1.9}" cy="-66" r="0.9" fill="${GOLD}"/>` +
        R(-bw - 1.5, -31.5, bw * 2 + 3, 5, t, 2, 1.7) +
        `<path d="M${-hw},-104.5 h${-(hd - hw)} q0,7 ${hd - hw},8 Z M${hw},-104.5 h${hd - hw} q0,7 ${-(hd - hw)},8 Z" fill="${c2}" ${S(1.5)}/>` +
        R(-hd - 1.5, -110.5, hd * 2 + 3, 5.5, t, 2, 1.8) +
        top + R(-hd, -154, hd * 2, 45, c) +
        `<path d="M${-hd + 2.3},-150.5 V-113.5 M${hd - 2.3},-150.5 V-113.5" stroke="${t}" stroke-width="1.4" stroke-linecap="round"/>` + lun +
        R(-pr, fy - pr, pr * 2, pr * 2, GOLD, 1.6, 1.6) +
        [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => `<circle cx="${a * (pr - 2.1)}" cy="${fy + b * (pr - 2.1)}" r="0.9" fill="${GOLD2}"/>`).join("") +
        `<circle cx="0" cy="${fy}" r="${dr}" fill="${CREAM}" ${S(1.1)}/><circle cx="0" cy="${fy}" r="${f(dr * 0.56)}" fill="none" stroke="${GOLD}" stroke-width="0.9"/>` +
        Array.from({ length: 12 }, (_, i) => i % 3 ? `<circle cx="0" cy="${-dr + 1.9}" r="0.5" fill="${INK}" transform="translate(0 ${fy}) rotate(${i * 30})"/>` : `<path d="M0,${-dr + 1.2} v2" transform="translate(0 ${fy}) rotate(${i * 30})" stroke="${INK}" stroke-width="1.2" stroke-linecap="round"/>`).join("") +
        `<g transform="translate(0 ${fy}) scale(${f(dr / 13.6)})"><path d="M0,0 L${hands[0][0]},${f(hands[0][1] * 0.84)}" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/><path d="M0,0 L${hands[1][0]},${hands[1][1]}" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/><circle cx="${f(hands[1][0] * 0.74)}" cy="${f(hands[1][1] * 0.74)}" r="1.7" fill="${INK}"/><circle r="1.9" fill="${GOLD}" ${S(1)}/></g>`;
      return `<g transform="scale(${f(sc)})">${o}</g>`;
    },
  });

  // ---------- wall-clock: arcade/js/room-cottage2.js draw (the little wall clock under the shelf) ----------
  H.add("wall-clock", {
    variants: 2, line: 1.6,
    pal: {
      day: { face: "#f5ecd6", tick: "#8a7a68", hands: "#7a4e32", nail: "#c9a050", shadow: "#3a2a1a" },
      night: { face: "#f2e6cc", tick: "#6c5a4a", hands: "#3a2a2a", nail: "#c9a050", shadow: "#0e1a1f" },
    },
    about: "a little round wall clock: a wooden rim, a cream face with four tick marks and two hands, hung on a brass nail (2: walnut, honey oak)",
    source: "arcade/js/room-cottage2.js draw (the little wall clock under the shelf)",
    draw(v, k) {
      const c = k.c, wood = k.night ? ["#5c3626", "#7a4a32"][v] : ["#8a5a3a", "#c48e58"][v], sc = 1.3, S = Sk(sc);
      const o = `<path d="M296,248 L296,244" stroke="${O}" stroke-width="1.2"/><circle cx="296" cy="243.4" r="1.4" fill="${c.nail}" ${S(.8)}/>` +
        `<circle cx="296" cy="262" r="14" fill="${c.shadow}" opacity=".12" transform="translate(1.6 2.2)"/><circle cx="296" cy="262" r="14" fill="${wood}" ${S(1.6)}/><circle cx="296" cy="262" r="10.5" fill="${c.face}"/>` +
        `<path d="M296,253 V255 M296,269 V271 M287,262 H289 M303,262 H305" stroke="${c.tick}" stroke-width="1.4"/><path d="M296,262 V256 M296,262 L301,265" stroke="${c.hands}" stroke-width="1.6" stroke-linecap="round"/><circle cx="296" cy="262" r="1" fill="${c.hands}"/>`;
      return at(sc, 296, 277.4, o);
    },
  });

  // ---------- fireplace: lantern-festival/js/manor.js fireplace (carved marble mantel, arch of stones, a grate of embers)
  // with the manor's mantelCandle on each end; the sleeping ghost and its cushion are left in the manor ----------
  const mantelCandle = (x, y, kk, c, S) => `<g transform="translate(${x} ${y}) scale(${kk})">` +
    `<path d="M-7 0 H7 L4 -4 H-4 Z" fill="${c.brass}" ${S(1.4)}/><path d="M-2.4 -4 H2.4 V-14 H-2.4 Z" fill="${c.brass}" ${S(1.4)}/>` +
    `<path d="M-6 -14 H6 L4 -17 H-4 Z" fill="${c.brassL}" ${S(1.4)}/><path d="M-3.2 -17 V-31 Q0 -32.4 3.2 -31 V-17 Z" fill="${c.wax}" ${S(1.4)}/>` +
    `<path d="M0.8 -30 V-18 H2.6 V-30 Z" fill="${c.waxS}"/><path d="M0 -31.6 V-33.4" stroke="${O}" stroke-width="1.1"/>` +
    `<path d="M0 -42 C-4 -38 -4 -34 0 -33.4 C4 -34 4 -38 0 -42 Z" fill="${c.flame}" ${S(1.4)}/><path d="M0 -39 C-1.6 -37 -1.4 -35 0 -34.4 C1.4 -35 1.6 -37 0 -39 Z" fill="${c.flameIn}"/></g>`;
  const FLAME = { brass: "#c9a050", brassL: "#e0bd72", brassD: "#a8823a", wax: "#f2e6cc", waxS: "#ddcfb0", flame: "#f0a04a", flameIn: "#ffe9a8" };
  H.add("fireplace", {
    variants: 1, line: 1.6,
    pal: {
      day: Object.assign({ marble: "#e2d6bc", marbleL: "#efe6d0", marbleD: "#c4b294", vein: "#d4c6a8", soot: "#4a3a30", fireback: "#5a4436", warm: "#7a4a32", coal: "#4a302a", ember: "#c8603e", emberL: "#e8884a", iron: "#4a4a48", ironL: "#6a6a66" }, FLAME),
      night: Object.assign({ marble: "#8a989c", marbleL: "#a3b0b3", marbleD: "#6c7a80", vein: "#b4c0c2", soot: "#1a1414", fireback: "#241b19", warm: "#3a2420", coal: "#4a302a", ember: "#c8603e", emberL: "#e8884a", iron: "#3c3c3e", ironL: "#55575a" }, FLAME),
    },
    about: "a carved marble fireplace: a mantel shelf with dentils, scroll corbels and a carved shell, panelled jambs, an arch of stones with a keystone, a low fire of embers in an iron basket grate, a lit candlestick at each end (cream stone by day, the manor's grey marble by night)",
    source: "lantern-festival/js/manor.js fireplace + mantelCandle",
    draw(v, k) {
      const M = k.c, C = M, sc = 40 / 142, S = Sk(sc);
      let o = `<path d="M174 112 V38 H294 V112 Z" fill="${M.marble}" ${S(2.2)}/>`;
      o += `<path d="M178 62 Q184 70 180 80 Q178 90 184 100 M288 58 Q284 68 289 78 M200 44 Q210 46 214 42 M254 45 Q262 42 268 46" fill="none" stroke="${M.vein}" stroke-width="0.8" stroke-linecap="round"/>`;
      o += `<path d="M195 112 V80 A39 24 0 0 1 273 80 V112 Z" fill="${M.marbleL}" ${S(1.6)}/>`;
      for (const a of [20, 45, 70, 110, 135, 160]) { const r = (a * Math.PI) / 180, cc = Math.cos(r), s2 = Math.sin(r); o += `<path d="M${f(234 - 34 * cc)} ${f(80 - 19 * s2)} L${f(234 - 39 * cc)} ${f(80 - 24 * s2)}" stroke="${M.marbleD}" stroke-width="1"/>`; }
      o += `<path d="M195 92 H200 M268 92 H273" stroke="${M.marbleD}" stroke-width="1"/>`;
      o += `<path d="M200 112 V80 A34 19 0 0 1 268 80 V112 Z" fill="${M.soot}" ${S(1.8)}/>`;
      o += `<path d="M208 112 V86 A26 13 0 0 1 260 86 V112 Z" fill="${M.fireback}"/>`;
      o += `<path d="M228.6 54.4 H239.4 L238 63.4 H230 Z" fill="${M.marbleL}" ${S(1.4)}/><path d="M232 57 H236" stroke="${M.marbleD}" stroke-width="0.9" stroke-linecap="round"/>`;
      // the fire, centred in the firebox (the manor's sat left of centre to leave room for the ghost)
      let fire = `<path d="M206 106 Q208 92 222 90 Q236 92 238 106 Z" fill="${M.warm}"/>`;
      fire += `<path d="M211 102 Q216 97 222 99 Q228 96 234 102 Z" fill="${M.ember}" ${S(1.1)}/>`;
      fire += `<path d="M213 101 Q215 86 219.4 92 Q221 82 224.6 92 Q229 87 231.4 101 Z" fill="${C.flame}" ${S(1.2)}/><path d="M217.4 101 Q218.4 93 220.6 96 Q222 90 224 96 Q226 93 227.4 101 Z" fill="${C.flameIn}"/>`;
      fire += `<circle cx="215" cy="102" r="2.6" fill="${M.coal}" ${S(0.9)}/><circle cx="222" cy="103" r="3" fill="${M.coal}" ${S(0.9)}/><circle cx="229.6" cy="102" r="2.6" fill="${M.coal}" ${S(0.9)}/><path d="M220.6 102 Q222 101 223.4 102.4 M214 101.4 Q215 100.8 216 101.6" fill="none" stroke="${M.emberL}" stroke-width="0.9" stroke-linecap="round"/>`;
      fire += `<circle cx="217" cy="82" r="0.8" fill="${M.emberL}"/><circle cx="227" cy="78" r="0.7" fill="${C.flameIn}"/>`;
      fire += `<path d="M207.6 103.6 H236.4 M208.6 107.6 H235.4" stroke="${O}" stroke-width="3"/><path d="M207.6 103.6 H236.4 M208.6 107.6 H235.4" stroke="${M.ironL}" stroke-width="1.4"/>`;
      fire += `<path d="M207.4 100 V112 M236.6 100 V112 M222 103.6 V107.6 M215 103.6 V107.6 M229 103.6 V107.6" stroke="${O}" stroke-width="2.6" stroke-linecap="round"/><path d="M207.4 100.6 V111 M236.6 100.6 V111" stroke="${M.iron}" stroke-width="1.2"/>`;
      fire += `<circle cx="207.4" cy="99" r="1.8" fill="${C.brass}" ${S(0.9)}/><circle cx="236.6" cy="99" r="1.8" fill="${C.brass}" ${S(0.9)}/>`;
      o += `<g transform="translate(12 0)">${fire}</g>`;
      for (const x of [176, 274]) {
        o += `<path d="M${x} 52 H${x + 18} V107 H${x} Z" fill="${M.marble}" ${S(1.4)}/><path d="M${x + 3.4} 57 H${x + 14.6} V102 H${x + 3.4} Z" fill="${M.marbleL}" stroke="${M.marbleD}" stroke-width="1"/>`;
        o += `<path d="M${x + 9} 62 L${x + 12} 66 L${x + 9} 70 L${x + 6} 66 Z" fill="${M.marble}" ${S(0.9)}/>`;
        o += `<rect x="${x - 1.6}" y="48.6" width="21.2" height="4" rx="1" fill="${M.marbleL}" ${S(1.3)}/><rect x="${x - 1.6}" y="106" width="21.2" height="6" rx="1" fill="${M.marbleL}" ${S(1.3)}/>`;
      }
      o += `<path d="M198 40.6 H270 V47 H198 Z" fill="none" stroke="${M.marbleD}" stroke-width="1"/>`;
      o += `<path d="M227 47.4 A7 6 0 0 1 241 47.4 Z" fill="${M.marbleL}" ${S(1.1)}/><path d="M234 47.4 V42.2 M234 47.4 L230.2 43.6 M234 47.4 L237.8 43.6 M234 47.4 L228.4 46 M234 47.4 L239.6 46" stroke="${M.marbleD}" stroke-width="0.7"/>`;
      for (const x of [177, 283]) o += `<path d="M${x} 38 H${x + 8} V41 Q${x + 8} 48.6 ${x + 4} 48.6 Q${x} 48.6 ${x} 45 Z" fill="${M.marbleL}" ${S(1.2)}/><circle cx="${x + 4}" cy="44.6" r="1.8" fill="none" stroke="${M.marbleD}" stroke-width="0.9"/>`;
      o += `<path d="M168 31 H300 V38 H168 Z" fill="${M.marble}" ${S(1.6)}/>`;
      for (let x = 171; x < 298; x += 5.4) o += `<rect x="${f(x)}" y="33.2" width="2.8" height="2.8" fill="${M.marbleD}"/>`;
      o += `<path d="M164 25 H304 V31 H164 Z" fill="${M.marbleL}" ${S(2)}/><path d="M166 27 H302" stroke="${M.vein}" stroke-width="0.9"/>`;
      o += `<path d="M166 112 H302 V117 H166 Z" fill="${M.marbleD}" ${S(1.8)}/><path d="M168 113.6 H300" stroke="${M.marble}" stroke-width="0.9"/>`;
      o += mantelCandle(182, 25, 0.62, M, (w) => S(w * 0.62)) + mantelCandle(286, 25, 0.62, M, (w) => S(w * 0.62));
      return at(sc, 234, 117, o);
    },
  });

  // ---------- candle: lantern-festival/js/manor.js candle (the brass chamberstick, lit) and mantelCandle (the tall
  // candlestick) ----------
  H.add("candle", {
    variants: 2, line: 1.4,
    pal: { day: Object.assign({ halo: "#f0a04a" }, FLAME), night: Object.assign({ halo: "#f0a04a" }, FLAME) },
    about: "a lit candle (2: a brass chamberstick with a ring handle and a wax drip, a tall brass candlestick); by night a soft flat pool of light behind the flame",
    source: "lantern-festival/js/manor.js candle (state 'lit') and mantelCandle",
    draw(v, k) {
      const C = k.c;
      if (v === 1) {
        const sc = 0.86, S = Sk(sc);
        return (k.night ? `<circle cx="0" cy="-32" r="9" fill="${C.halo}" opacity=".3"/>` : "") + `<ellipse cx="0" cy="-.3" rx="8" ry="1.4" fill="#5a3e2a" opacity=".14"/>` + `<g transform="scale(${sc})">${mantelCandle(0, 0, 1, C, S)}</g>`;
      }
      const sc = 0.9, S = Sk(sc);
      let s = k.night ? `<circle cx="0" cy="-31" r="10" fill="${C.halo}" opacity=".3"/>` : "";
      s += `<ellipse cx="0" cy="-.3" rx="14" ry="1.5" fill="#5a3e2a" opacity=".14"/><g transform="scale(${sc})">`;
      s += `<path d="M10 -3.5 C17 -4.5 19.5 -9 16.5 -12.2 C14 -14.6 10.4 -12.6 11.6 -9.6" fill="none" stroke="${O}" stroke-width="${f(3.6 / sc)}" stroke-linecap="round"/>`;
      s += `<path d="M10 -3.5 C17 -4.5 19.5 -9 16.5 -12.2 C14 -14.6 10.4 -12.6 11.6 -9.6" fill="none" stroke="${C.brass}" stroke-width="${f(1.7 / sc)}" stroke-linecap="round"/>`;
      s += `<path d="M-15 -4 Q-15 0 0 0 Q15 0 15 -4 Q15 -5.6 12 -5.6 H-12 Q-15 -5.6 -15 -4 Z" fill="${C.brass}" ${S(1.8)}/>`;
      s += `<path d="M-11 -3.4 Q0 -1.6 11 -3.4" fill="none" stroke="${C.brassD}" stroke-width="1.2" stroke-linecap="round"/>`;
      s += `<path d="M-5.6 -5.6 L-4.6 -10 H4.6 L5.6 -5.6 Z" fill="${C.brassL}" ${S(1.5)}/>`;
      s += `<path d="M-4.4 -10 V-26 Q0 -27.6 4.4 -26 V-10 Z" fill="${C.wax}" ${S(1.6)}/>`;
      s += `<path d="M1.6 -25.6 V-11 H3.6 V-25.8 Z" fill="${C.waxS}"/>`;
      s += `<path d="M-4.4 -24.8 Q-2.4 -25.4 -2.4 -23 V-19.4 Q-2.4 -18 -3.4 -18 Q-4.4 -18 -4.4 -19.4" fill="${C.wax}" ${S(1)}/>`;
      s += `<path d="M0 -26.8 V-29" stroke="${O}" stroke-width="1.3" stroke-linecap="round"/>`;
      s += `<path d="M0 -40 C-4.6 -36.5 -4.4 -29.4 0 -28.6 C4.4 -29.4 4.6 -36.5 0 -40 Z" fill="${C.flame}" ${S(1.2)}/>`;
      s += `<path d="M0 -35.4 C-2 -33.6 -1.8 -30.4 0 -30 C1.8 -30.4 2 -33.6 0 -35.4 Z" fill="${C.flameIn}"/>`;
      return s + "</g>";
    },
  });

  // ---------- window: arcade/js/room-booknook2.js draw (the arched window alcove, linen curtains on a brass rod with rings
  // and tie-backs, the sill); night: lantern-festival/js/manor.js moonWindow (moon, stars, a night cloud, plum curtains) ----------
  H.add("window", {
    variants: 1, line: 1.6,
    pal: {
      day: { frame: "#c48e58", reveal: "#a8743f", revealL: "#d8a874", sky: "#bcd6dc", skyD: "#a9c8d0", far: "#97b872", near: "#6e9a52", cloud: "#f5ecd6",
        cloth: "#e6dcc4", clothD: "#d6c9ac", fold: "#c9b48c", tie: "#b8643e", tieL: "#d4a843", sill: "#d8a874", sillD: "#a8743f", brass: "#c9a050", moon: "#f2e6cc", moonD: "#ddcfb0" },
      night: { frame: "#5c3626", reveal: "#7a4a32", revealL: "#965e40", sky: "#2c4a63", skyD: "#3a5a75", far: "#24405a", near: "#1f3640", cloud: "#3a5a75",
        cloth: "#7a3e4a", clothD: "#6a3440", fold: "#5e2e38", tie: "#f0a85a", tieL: "#c4843e", sill: "#7a4a32", sillD: "#5c3626", brass: "#c9a050", moon: "#f2e6cc", moonD: "#ddcfb0" },
    },
    about: "an arched window with a deep reveal and mullions, curtains on a brass rod with rings, gathered with tie-backs and tassels, and a sill; a cloudy day sky over green hills, or by night a moon, stars and plum curtains",
    source: "arcade/js/room-booknook2.js draw (window alcove, curtains on a rod, tie-backs, sill); night after lantern-festival/js/manor.js moonWindow",
    draw(v, k) {
      const c = k.c, sc = 40 / 246, S = Sk(sc), glass = "M40,262 V128 C40,96 66,78 93,78 C120,78 146,96 146,128 V262Z";
      let s = `<path d="M22,280 V122 C22,80 56,58 93,58 C130,58 164,80 164,122 V280Z" fill="${c.frame}" ${S(2.2)}/>` +
        `<path d="M30,276 V124 C30,88 60,68 93,68 C126,68 156,88 156,124 V276Z" fill="${c.reveal}"/><path d="M30,276 V124 C30,88 60,68 93,68 L93,78 C66,78 40,96 40,128 V262Z" fill="${c.revealL}"/>`;
      // the view, kept inside the glass: sky, then a cloud and hills by day, the moon, stars and a cloud by night
      s += `<path d="${glass}" fill="${c.sky}"/>`;
      const inView = (x, y) => (x > 44 && x < 142 && y > 96 + Math.abs(x - 93) * 0.6);
      if (k.night) {
        s += `<path d="M40,128 C40,96 66,78 93,78 C120,78 146,96 146,128 Z" fill="${c.skyD}"/>`;
        for (const [x, y, r] of [[62, 120, 2.6], [128, 150, 2], [56, 176, 1.6], [76, 100, 1.6], [134, 118, 1.8]]) if (inView(x, y)) s += `<path d="M${x} ${y - r * 2} L${x + r * 0.5} ${y - r * 0.5} L${x + r * 2} ${y} L${x + r * 0.5} ${y + r * 0.5} L${x} ${y + r * 2} L${x - r * 0.5} ${y + r * 0.5} L${x - r * 2} ${y} L${x - r * 0.5} ${y - r * 0.5} Z" fill="${c.moon}"/>`;
        s += `<circle cx="118" cy="134" r="13" fill="${c.moon}" ${S(1.6)}/><circle cx="113" cy="130" r="2.6" fill="${c.moonD}"/><circle cx="122" cy="139" r="2" fill="${c.moonD}"/><circle cx="116.6" cy="141" r="1.2" fill="${c.moonD}"/>`;
        s += `<path d="M48,198 Q48,188 60,188 Q65,178 76,183 Q88,183 86,198 Z" fill="${c.cloud}"/>`;
      } else {
        s += `<path d="M50,140 c0,-8 10,-10 14,-5 c3,-8 16,-6 16,2 c6,0 7,8 1,8 h-28 c-6,0 -7,-5 -3,-5z" fill="${c.cloud}" ${S(1.6)}/>`;
        s += `<path d="M104,118 c0,-6 8,-7 11,-4 c2,-6 12,-5 12,1 c5,0 5,6 1,6 h-21 c-4,0 -5,-3 -3,-3z" fill="${c.cloud}" ${S(1.4)}/>`;
      }
      s += `<path d="M40,232 Q66,212 94,222 Q120,210 146,220 V262 H40Z" fill="${c.far}"/><path d="M40,248 Q70,236 100,244 Q126,236 146,242 V262 H40Z" fill="${c.near}"/>`;
      s += `<path d="M93,78 V262 M40,166 H146" stroke="${O}" stroke-width="${f(5 + 2 * (0.25 + 0.6 * 1.2) / sc)}"/><path d="M93,78 V262 M40,166 H146" stroke="${c.frame}" stroke-width="5"/>`;
      s += `<path d="${glass}" fill="none" ${S(1.8)}/>`;
      // the sill
      s += `<rect x="16" y="276" width="154" height="9" rx="2" fill="${c.sill}" ${S(1.8)}/><rect x="16" y="285" width="154" height="5" fill="${c.sillD}" ${S(1.2)}/>`;
      // the curtains: each panel hangs from its rings, is cinched in at the tie-back, then falls loose to the sill
      s += [1, -1].map((d) => { const X = (x) => d > 0 ? x : 186 - x;
        return `<path d="M${X(6)},53 H${X(38)} C${X(38)},100 ${X(30)},160 ${X(22)},188 C${X(30)},220 ${X(40)},254 ${X(44)},288 H${X(6)}Z" fill="${c.cloth}" ${S(1.8)}/>` +
          `<path d="M${X(14)},56 C${X(14)},110 ${X(12)},160 ${X(12)},188 C${X(14)},222 ${X(18)},254 ${X(18)},286 M${X(22)},56 C${X(22)},110 ${X(17)},160 ${X(16)},188 C${X(22)},222 ${X(26)},254 ${X(28)},286 M${X(30)},56 C${X(30)},110 ${X(22)},160 ${X(20)},188 C${X(28)},222 ${X(34)},254 ${X(37)},286" fill="none" stroke="${c.fold}" stroke-width="2.4"/>` +
          `<path d="M${X(22)},188 C${X(30)},220 ${X(40)},254 ${X(44)},288 H${X(36)} C${X(32)},254 ${X(26)},220 ${X(21)},190Z" fill="${c.clothD}"/>`; }).join("");
      // the tie-backs: a band round the cinch, a brass knob on the wall, a tassel
      s += [1, -1].map((d) => { const X = (x) => d > 0 ? x : 186 - x;
        return `<path d="M${X(4)},186 C${X(8)},194 ${X(20)},195 ${X(24)},186 C${X(20)},182 ${X(8)},182 ${X(4)},186Z" fill="${c.tie}" ${S(1.5)}/><path d="M${X(8)},187 C${X(12)},190 ${X(18)},190 ${X(21)},187" fill="none" stroke="${c.tieL}" stroke-width="1.6"/>` +
          `<circle cx="${X(4)}" cy="186" r="3.6" fill="${c.brass}" ${S(1.2)}/><path d="M${X(23)},188 V198" stroke="${c.tie}" stroke-width="2"/><path d="M${X(20.6)},197 H${X(25.4)} L${X(26.4)},208 H${X(19.6)}Z" fill="${c.tie}" ${S(1.1)}/><path d="M${X(21)},200 H${X(25)}" stroke="${c.tieL}" stroke-width="1.4"/>`; }).join("");
      // the brass rod with ball ends and rings
      s += `<path d="M10,50 H176" stroke="${O}" stroke-width="${f(2.6 + 2 * (0.25 + 0.6 * 1.3) / sc)}" stroke-linecap="round"/><path d="M10,50 H176" stroke="${c.brass}" stroke-width="2.6" stroke-linecap="round"/>` +
        `<circle cx="8" cy="50" r="5" fill="${c.brass}" ${S(1.3)}/><circle cx="178" cy="50" r="5" fill="${c.brass}" ${S(1.3)}/>` +
        [16, 26, 36, 150, 160, 170].map((x) => `<circle cx="${x}" cy="51" r="3.6" fill="none" stroke="${O}" stroke-width="${f(1.4 + 2 * (0.25 + 0.6 * 0.9) / sc)}"/><circle cx="${x}" cy="51" r="3.6" fill="none" stroke="${c.brass}" stroke-width="1.4"/>`).join("");
      return at(sc, 93, 290, s);
    },
  });
})();

/* ---------- group R: room furniture (armchair, sofa, braid-rug, star-rug, manor-rug, floor-lamp, side-table, pot-plant, trailing-vine) ----------
 * Copied from the Book Nook (arcade/js/room-booknook2.js), the rooms kit (arcade/js/rooms.js) and the Lantern Festival
 * manor (lantern-festival/js/manor.js), each scaled into the 40 x 40 box. The source path data is kept; the outline
 * widths are scaled back up so they match the other props at 40 px. Day colours are the room versions; night colours
 * are the manor's spooky recolours (plum velvet, walnut, teal and candlelit gold). Upholstery reads the `cloth` key, so
 * a room can recolour it: HOUSE_PROPS.svg("armchair", { palette: { cloth: "#4f6688", clothL: "#5f769a" } }). */
(function () {
  "use strict";
  const H = window.HOUSE_PROPS, O = H.P.O;
  const r1 = (n) => Math.round(n * 100) / 100;
  // the outline at w box units inside a group scaled by s (so it shows w wide at the prop's size)
  const OL = (w, s) => `stroke="${O}" stroke-width="${r1(w / s)}" stroke-linejoin="round" stroke-linecap="round"`;
  const at = (s, tx, ty, inner) => `<g transform="scale(${s}) translate(${tx} ${ty})">${inner}</g>`;

  // ---------- armchair + sofa: arcade/js/room-booknook2.js draw(), the `chair` slot (night: manor.js armchair) ----------
  // Drawn in the Book Nook's own units (centre CX 222, floor FL 410, legs down to FL + 24). E widens the seat and back
  // for the sofa: the back gets a straight top between its two curved shoulders, the arms and legs move out by E.
  const CHAIR = {
    day: { cloth: "#b8643e", clothD: "#9e5232", clothL: "#c87a54", gleam: "#e0a080", leg: "#74482d" },   // Rust Velvet
    night: { cloth: "#7a3e4a", clothD: "#5e2e38", clothL: "#8e4c58", gleam: "#a0606a", leg: "#5c3626" },  // the manor's plum velvet
  };
  function chairArt(c, E, s) {
    const CX = 222, FL = 410, L = OL(1.4, s), Ls = OL(1.1, s);
    const xl = CX - E, xr = CX + E;
    const legs = E ? [CX - E - 66, CX - E - 52, CX, CX + E + 52, CX + E + 66] : [CX - 66, CX - 52, CX + 52, CX + 66];
    let o = `<ellipse cx="${CX}" cy="${FL + 25}" rx="${88 + E}" ry="7" fill="#5a3e2a" opacity=".16"/>`;
    o += legs.map((lx) => `<path d="M${lx - 4},${FL + 6} H${lx + 4} L${lx + 3},${FL + 24} H${lx - 3}Z" fill="${c.leg}" ${Ls}/>`).join("");
    // the curved high back, its shade side and the inner seam
    o += `<path d="M${xl - 62},360 C${xl - 68},300 ${xl - 56},270 ${xl},268 H${xr} C${xr + 56},270 ${xr + 68},300 ${xr + 62},360Z" fill="${c.cloth}" ${L}/>`;
    o += `<path d="M${xr + 10},270 C${xr + 56},272 ${xr + 68},300 ${xr + 62},360 H${xr + 30} C${xr + 34},320 ${xr + 30},290 ${xr + 10},270Z" fill="${c.clothD}"/>`;
    o += `<path d="M${xl - 48},356 C${xl - 52},312 ${xl - 42},290 ${xl},288 H${xr} C${xr + 42},290 ${xr + 52},312 ${xr + 48},356" fill="none" stroke="${c.clothD}" stroke-width="${r1(.9 / s)}"/>`;
    // the tufting buttons (manor.js armchair), spread along a sofa's longer back
    const btn = E ? [[-24 - E, 306], [-E / 2, 302], [E / 2, 302], [24 + E, 306], [-12 - E, 330], [-E / 4 - 4, 330], [E / 4 + 4, 330], [12 + E, 330]]
      : [[-24, 306], [0, 300], [24, 306], [-12, 330], [12, 330]];
    o += btn.map(([bx, by]) => `<circle cx="${CX + bx}" cy="${by}" r="3.6" fill="${c.clothD}"/>`).join("");
    // the seat base, then the cushion (two side by side on the sofa)
    o += `<path d="M${xl - 72},${FL + 8} V376 C${xl - 72},362 ${xl - 62},356 ${xl - 50},356 H${xr + 50} C${xr + 62},356 ${xr + 72},362 ${xr + 72},376 V${FL + 8}Z" fill="${c.cloth}" ${L}/>`;
    const cush = (a, b) => `<path d="M${a},380 C${a},368 ${a + 8},364 ${a + 18},364 H${b - 18} C${b - 8},364 ${b},368 ${b},380Z" fill="${c.clothL}" ${Ls}/>`;
    o += E ? cush(xl - 52, CX - 1) + cush(CX + 1, xr + 52) : cush(CX - 52, CX + 52);
    // the rolled arms with their round caps, a shade on the right arm and a soft gleam on the left
    o += `<path d="M${xl - 86},${FL + 6} V350 C${xl - 86},332 ${xl - 56},332 ${xl - 56},350 V${FL + 6}Z" fill="${c.cloth}" ${L}/><path d="M${xr + 56},${FL + 6} V350 C${xr + 56},332 ${xr + 86},332 ${xr + 86},350 V${FL + 6}Z" fill="${c.cloth}" ${L}/>`;
    o += `<path d="M${xr + 56},350 C${xr + 56},336 ${xr + 72},334 ${xr + 80},340 V${FL + 6} H${xr + 56}Z" fill="${c.clothD}"/><path d="M${xl - 84},350 C${xl - 84},338 ${xl - 76},334 ${xl - 70},336" fill="none" stroke="${c.gleam}" stroke-width="${r1(.7 / s)}" stroke-linecap="round"/>`;
    o += `<ellipse cx="${xl - 71}" cy="346" rx="15" ry="7" fill="${c.clothL}" ${Ls}/><ellipse cx="${xr + 71}" cy="346" rx="15" ry="7" fill="${c.clothL}" ${Ls}/>`;
    o += `<path d="M${xl - 52},396 H${xr + 52}" stroke="${c.clothD}" stroke-width="${r1(.8 / s)}"/>`;
    return at(s, -CX, -(FL + 25), o);
  }
  H.add("armchair", {
    variants: 1, pal: CHAIR,
    about: "the Book Nook reading chair: a curved high buttoned back, a seat cushion, rolled arms with round caps, four tapered legs (rust velvet; night: the manor's plum velvet)",
    source: "arcade/js/room-booknook2.js draw() (the chair slot); night colours from lantern-festival/js/manor.js armchair()",
    draw(v, k) { return chairArt(k.c, 0, .22); },
  });
  H.add("sofa", {
    variants: 1, pal: CHAIR,
    about: "a sofa: the Book Nook armchair widened (a long buttoned back, two seat cushions, the same rolled arms and tapered legs)",
    source: "arcade/js/room-booknook2.js draw() (the chair slot), widened; night colours from lantern-festival/js/manor.js armchair()",
    draw(v, k) { return chairArt(k.c, 64, .132); },
  });

  // ---------- braid-rug: arcade/js/rooms.js braidRug() (the refined kit's braided oval) ----------
  H.add("braid-rug", {
    variants: 1,
    pal: {
      day: { a: "#9aa6a0", aD: "#7c8984", b: "#c9a77a", bD: "#a8875c", c: "#b07060", cD: "#8f5446" },     // RP.rugs.braid
      night: { a: "#2c5a6a", aD: "#22404b", b: "#a8823a", bD: "#8a6a30", c: "#7a3e4a", cD: "#5e2e38" },   // manor teal, gold, plum
    },
    about: "an oval braided rag rug: nine coiled rounds of three colours, each with its braid dashes (sage, wheat, brick; night: teal, gold, plum)",
    source: "arcade/js/rooms.js braidRug()",
    draw(v, k) {
      const c = k.c, cols = [[c.a, c.aD], [c.b, c.bD], [c.c, c.cD]], n = 9, rx = 19, ry = 7, cy = -7.6, M = 1.7;
      const seq = [0, 0, 1, 2, 2, 1, 0, 2, 1, 0, 1];
      let s = `<ellipse cx="0" cy="${r1(cy + ry * .25)}" rx="${r1(rx * .98)}" ry="${r1(ry * .9)}" fill="#5a3e2a" opacity=".14"/>`;
      for (let i = 0; i < n; i++) {
        const q = 1 - i / n, [f, d] = cols[seq[i % seq.length]], a = rx * q, b = ry * q, w = rx / n;
        s += `<ellipse cx="0" cy="${cy}" rx="${r1(a)}" ry="${r1(b)}" fill="${f}"${i === 0 ? ` ${k.ol(1.3)}` : ""}/>` +
          `<ellipse cx="0" cy="${cy}" rx="${r1(a - w / 2)}" ry="${r1(Math.max(.4, b - w / 2 * ry / rx))}" fill="none" stroke="${d}" stroke-width="${r1(w * .55)}" stroke-dasharray="${r1(w * .3 * M)} ${r1(w * .36 * M)}" opacity=".8"/>` +
          `<ellipse cx="0" cy="${cy}" rx="${r1(a - w)}" ry="${r1(Math.max(.3, b - w * ry / rx))}" fill="none" stroke="#3a2a1a" stroke-width=".3" opacity=".18"/>`;
      }
      return s + `<ellipse cx="0" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" ${k.ol(1.3)}/>`;
    },
  });

  // ---------- star-rug: arcade/js/room-booknook2.js starRug() (the Starry Night rug) ----------
  // Already a night rug, so it has one colouring; its colours are in pal.day for a room to recolour.
  H.add("star-rug", {
    variants: 1,
    pal: { day: { b: "#3f4c6a", g: "#b8924e", f: "#2b3756", m: "#d8b45a", e: "#e8dcb8", fr: "#e0d2b0" } },
    about: "the Starry Night rug in perspective: a deep blue field of gold and cream stars, a dotted constellation, a crescent moon, a twinkle border and fringed ends",
    source: "arcade/js/room-booknook2.js starRug()",
    draw(v, k) {
      const c = k.c, wf = 300, wn = 340, h = 110, depth = 170, bw = 14, cx = 0, cy = -60, M = 2.4;
      const n = (x) => (+x).toFixed(1), W2 = (wf + wn) / 4, D2 = depth / 2;
      const P = (u, v) => { const t = (v + 1) / 2, hw = (wf + (wn - wf) * t) / 2; return n(cx + u * hw) + "," + n(cy - h / 2 + t * h); };
      const poly = (pts) => "M" + pts.map(([u, v]) => P(u, v)).join(" L") + "Z";
      const quad = (u0, v0, u1, v1) => poly([[u0, v0], [u1, v0], [u1, v1], [u0, v1]]);
      const U = (px) => px / W2, V = (px) => px / D2;
      const st = (u, v, r, fill, p = 5, inner = .45) => { const pts = []; for (let i = 0; i < p * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / p, q = i % 2 ? r * inner : r; pts.push([u + U(q * Math.cos(a)), v + V(q * Math.sin(a))]); } return `<path d="${poly(pts)}" fill="${fill}"/>`; };
      const dot = (u, v, r, fill) => { const pts = []; for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; pts.push([u + U(r * Math.cos(a)), v + V(r * Math.sin(a))]); } return `<path d="${poly(pts)}" fill="${fill}"/>`; };
      let s = `<ellipse cx="0" cy="${n(cy + h / 2 + 3)}" rx="${n(wn / 2 * .96)}" ry="8" fill="#5a3e2a" opacity=".16"/>`;
      const fr = (v, dir) => { let g = ""; for (let i = 0; i <= 18; i++) { const p = P(-.92 + i * 1.84 / 18, v).split(",").map(Number);
        g += `<path d="M${n(p[0])},${n(p[1])} l${i % 2 ? 1.4 : -1.4},${dir > 0 ? 12 : -7}" stroke="${O}" stroke-width="${n(1.5 * M + 2.4)}" stroke-linecap="round"/><path d="M${n(p[0])},${n(p[1])} l${i % 2 ? 1.4 : -1.4},${dir > 0 ? 12 : -7}" stroke="${c.fr}" stroke-width="${n(1.5 * M)}" stroke-linecap="round"/>`; } return g; };
      s += fr(-1, -1) + fr(1, 1) + `<path d="${quad(-1, -1, 1, 1)}" fill="${c.b}"/>`;
      const bU = U(bw), bV = V(bw), gU = U(3), gV = V(3);
      for (let i = 0; i < 15; i++) { const u = -1 + bU / 2 + (2 - bU) * (i + .5) / 15; [-1 + bV / 2, 1 - bV / 2].forEach((v) => { s += i % 2 ? dot(u, v, 1.8, c.e) : st(u, v, 4.6, c.m, 4, .32); }); }
      for (let i = 0; i < 5; i++) { const v = -1 + bV + (2 - 2 * bV) * (i + .5) / 5; [-1 + bU / 2, 1 - bU / 2].forEach((u) => { s += i % 2 ? dot(u, v, 1.8, c.e) : st(u, v, 4.6, c.m, 4, .32); }); }
      s += `<path d="${quad(-1 + bU, -1 + bV, 1 - bU, 1 - bV)}" fill="${c.g}"/><path d="${quad(-1 + bU + gU, -1 + bV + gV, 1 - bU - gU, 1 - bV - gV)}" fill="${c.f}"/>`;
      const fu = 1 - bU - gU, fv = 1 - bV - gV;
      [[-.86, -.62, 7, 1], [-.62, .5, 5, 0], [-.7, -.05, 3.4, 0], [-.42, -.7, 4, 0], [-.3, .66, 6.5, 1], [-.2, -.35, 3, 0], [.22, .62, 4, 0], [.3, -.66, 6.5, 1],
        [.56, .3, 3.4, 0], [.62, -.4, 4.4, 0], [.74, .62, 7, 1], [.88, -.06, 3.6, 0], [-.9, .74, 3, 0], [.92, -.74, 3.4, 0]]
        .forEach(([u, v, r, gold]) => { s += st(u * fu, v * fv, r * 1.3, gold ? c.m : c.e); });
      [[-.76, .26], [-.5, -.22], [-.12, .78], [.06, -.8], [.06, -.5], [.56, .74], [.8, .3], [-.36, .1], [-.94, -.3], [.66, -.84]]
        .forEach(([u, v]) => { s += dot(u * fu, v * fv, 1.8, c.e); });
      const con = [[.44, -.42], [.58, -.66], [.76, -.5], [.66, -.22]].map(([u, v]) => [u * fu, v * fv]);
      s += `<path d="M${con.map(([u, v]) => P(u, v)).join(" L")}" fill="none" stroke="${c.e}" stroke-width="${n(1 * M)}" stroke-dasharray="${n(2 * M)} ${n(2.4 * M)}" opacity=".7"/>` + con.map(([u, v]) => st(u, v, 4, c.e, 4, .35)).join("");
      const mu = .24 * fu, mv = .2 * fv;
      const moon = (rO, rI, off, fill) => { const pts = []; for (let q = 0; q <= 24; q++) { const a = Math.PI / 2 + q / 24 * Math.PI; pts.push([mu + U(rO * Math.cos(a)), mv + V(rO * Math.sin(a))]); }
        for (let q = 24; q >= 0; q--) { const a = Math.PI / 2 + q / 24 * Math.PI; pts.push([mu + U(off + rI * .55 * Math.cos(a)), mv + V(rI * Math.sin(a))]); } return `<path d="${poly(pts)}" fill="${fill}"/>`; };
      s += moon(31, 30, 3, c.e) + moon(28, 27.5, 4.6, c.m) + st(mu + U(14), mv, 7, c.e) + st(mu + U(14), mv, 3.4, c.m);
      s += `<path d="${quad(-1, -1, 1, -.2)}" fill="#3a2a1a" opacity=".05"/><path d="${quad(-1, -1, 1, 1)}" fill="none" ${OL(1.3, .112)}/>`;
      return at(.112, 0, 0, s);
    },
  });

  // ---------- manor-rug: lantern-festival/js/manor.js rug() (the rug in front of the manor fire) ----------
  // Its perspective drawn deeper so it reads in the box; the fringe is knotted onto the two SHORT ends (left and right).
  H.add("manor-rug", {
    variants: 1,
    pal: {
      day: { plum: "#a65e48", gold: "#d4a843", field: "#5f6e82", fieldM: "#71819a", lit: "#efe0b0", litB: "#d9b25a", fringe: "#e0d2b0" },
      night: { plum: "#7a3e4a", gold: "#f0a85a", field: "#2c5a6a", fieldM: "#346a7c", lit: "#f4d79c", litB: "#e9b46a", fringe: "#d8c9a8" },
    },
    about: "a bordered rug in perspective: knotted fringe on the short ends, a border of candlelit diamonds between gold dots, a gold guard line, a field with a diamond lattice and a medallion (brick and slate; night: the manor's plum and teal)",
    source: "lantern-festival/js/manor.js rug()",
    draw(v, k) {
      const C = k.c, s = .188, f = (n) => r1(n);
      const cx = 0, y0 = -56, y1 = 0, hw0 = 82, hw1 = 96, M = 2.2;
      const P = (u, v) => { const t = (v + 1) / 2; return f(cx + u * (hw0 + (hw1 - hw0) * t)) + " " + f(y0 + t * (y1 - y0)); };
      const xy = (u, v) => { const t = (v + 1) / 2; return [cx + u * (hw0 + (hw1 - hw0) * t), y0 + t * (y1 - y0)]; };
      const quad = (u0, v0, u1, v1) => `M${P(u0, v0)} L${P(u1, v0)} L${P(u1, v1)} L${P(u0, v1)} Z`;
      const dia = (u, v, ru, rv, fill, extra = "") => `<path d="M${P(u, v - rv)} L${P(u + ru, v)} L${P(u, v + rv)} L${P(u - ru, v)} Z" fill="${fill}" ${extra}/>`;
      const bu = .075, bv = .42 * 26 / 56 * 1.4, gu = .016, gv = .09 * 26 / 56 * 1.4;
      let o = `<ellipse cx="0" cy="${f(y1 - 26)}" rx="${hw1 + 4}" ry="34" fill="#5a3e2a" opacity=".12"/>`;
      for (const sd of [-1, 1]) for (let i = 0; i <= 10; i++) {
        const vv = -.92 + i * 1.84 / 10, [x, y] = xy(sd, vv), d = `M${f(x - sd * 1)} ${f(y)} l${f(sd * 9)} ${i % 2 ? 1 : -.6}`;
        o += `<path d="${d}" stroke="${O}" stroke-width="${f(1 * M + 2.6)}" stroke-linecap="round"/><path d="${d}" stroke="${C.fringe}" stroke-width="${f(1 * M)}" stroke-linecap="round"/>`;
      }
      o += `<path d="${quad(-1, -1, 1, 1)}" fill="${C.plum}" ${OL(1.3, s)}/>`;
      for (const vb of [-1 + bv / 2, 1 - bv / 2]) for (let i = 0; i < 13; i++) { const u = -1 + bu + (2 - 2 * bu) * (i + .5) / 13; o += i % 2 ? dia(u, vb, .014, .05, C.gold) : dia(u, vb, .04, .13, C.lit) + dia(u, vb, .017, .055, C.litB); }
      for (let i = 0; i < 5; i++) { const vv = -.5 + i * .25; for (const sd of [-1, 1]) o += i % 2 ? dia(sd * (1 - bu / 2), vv, .012, .05, C.gold) : dia(sd * (1 - bu / 2), vv, .028, .1, C.lit) + dia(sd * (1 - bu / 2), vv, .012, .045, C.litB); }
      o += `<path d="${quad(-1 + bu, -1 + bv, 1 - bu, 1 - bv)}" fill="${C.gold}"/><path d="${quad(-1 + bu + gu, -1 + bv + gv, 1 - bu - gu, 1 - bv - gv)}" fill="${C.field}"/>`;
      for (const vv of [-.3, .3]) for (let i = 0; i < 11; i++) { const u = -.78 + i * .156; if (Math.abs(u) < .42) continue; o += dia(u, vv, .022, .11, C.fieldM); }
      o += dia(0, 0, .3, .5, C.plum, OL(.9, s)) + dia(0, 0, .235, .38, C.gold) + dia(0, 0, .205, .32, C.field) + dia(0, 0, .1, .18, C.lit, OL(.7, s)) + dia(0, 0, .045, .08, C.litB);
      for (const u of [-.36, .36]) o += dia(u, 0, .024, .11, C.lit);
      return at(s, 0, -4, o);
    },
  });

  // ---------- floor-lamp: arcade/js/room-booknook2.js shade() on the brass pole (the `lamp` slot), refined colours ----------
  // Five shades (variants): Green Banker, Pleated, Tulip, Starry, Daisy, in the refined colours the room maps them to.
  // At night the bulb is lit and the lamp throws the room's own flat pool of light.
  const LAMP_PAL = {
    day: { brass: "#c9a050", brassL: "#e0bd72", bulb: "#f3e6b8" },
    night: { brass: "#a8823a", brassL: "#c9a050", bulb: "#f4d79c", pool: "#f4d79c" },
  };
  function shadeArt(v, c, S) {
    const star = (x, y, r, fill) => { let d = ""; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .48 : r; d += (i ? "L" : "M") + (x + q * Math.cos(a)).toFixed(1) + "," + (y + q * Math.sin(a)).toFixed(1); } return `<path d="${d}Z" fill="${fill}" stroke="${fill}" stroke-width="1.4" stroke-linejoin="round"/>`; };
    const bulb = `<ellipse cx="0" cy="2" rx="11" ry="6" fill="${c.bulb}" ${S(2)}/>`;
    if (v === 2) return bulb +   // tulip
      `<path d="M-34,-2 C-39,-22 -36,-42 -25,-54 C-14,-44 -4,-30 4,-2Z" fill="#c47e76" ${S(2.4)}/><path d="M34,-2 C39,-22 36,-42 25,-54 C14,-44 4,-30 -4,-2Z" fill="#c47e76" ${S(2.4)}/>` +
      `<path d="M-26,-48 C-30,-34 -30,-18 -26,-4 M26,-48 C30,-34 30,-18 26,-4" fill="none" stroke="#9a5a54" stroke-width="2.4" stroke-linecap="round"/>` +
      `<path d="M-22,-2 C-25,-22 -14,-40 0,-52 C14,-40 25,-22 22,-2Z" fill="#d98f86" ${S(2.4)}/>` +
      `<path d="M0,-46 C-2,-32 -2,-16 0,-4" fill="none" stroke="#b8706a" stroke-width="2.4" stroke-linecap="round"/>` +
      `<path d="M-10,-36 C-15,-28 -17,-18 -16,-9" fill="none" stroke="#efc2b6" stroke-width="3.6" stroke-linecap="round"/>` +
      `<rect x="-36" y="-5" width="72" height="7" rx="3.5" fill="${c.brass}" ${S(2.2)}/><path d="M-31,-2.6 H-12" stroke="${c.brassL}" stroke-width="2" stroke-linecap="round"/>`;
    if (v === 1) {   // pleated, with a scalloped rose hem
      let p = ""; for (let i = -3; i <= 3; i++) p += `<path d="M${i * 6.5},-44 L${i * 11},0" stroke="#dcc8a8" stroke-width="2.4"/>`;
      let hem = ""; for (let i = 0; i < 8; i++) hem += `<path d="M${-38 + i * 9.5},0 a4.75,4.75 0 0 0 9.5,0" fill="#d9a898" ${S(1.8)}/>`;
      return bulb + `<path d="M-22,-46 H22 L38,0 H-38Z" fill="#f2e8d2" ${S(2.6)}/>${p}${hem}<path d="M-22,-46 H22" ${S(2.6)}/>`;
    }
    if (v === 0) return bulb + `<path d="M-36,0 C-36,-26 -20,-38 0,-38 C20,-38 36,-26 36,0Z" fill="#6e9a52" ${S(2.6)}/><path d="M-26,-14 C-22,-26 -12,-31 -2,-32" fill="none" stroke="#8fae7a" stroke-width="4.4" stroke-linecap="round"/>` +
      `<rect x="-38" y="-3" width="76" height="6" rx="3" fill="${c.brass}" ${S(2.2)}/><circle cx="0" cy="-40" r="5" fill="${c.brass}" ${S(2)}/>`;
    if (v === 3) return bulb + `<path d="M-22,-46 H22 L36,0 H-36Z" fill="#4f6688" ${S(2.6)}/>` + star(-12, -30, 6, "#e0b860") + star(12, -18, 7, "#e0b860") + star(-20, -10, 4.5, "#f5ecd6") + star(10, -38, 4, "#f5ecd6") +
      `<rect x="-37" y="-3" width="74" height="5" rx="2.5" fill="#e0b860" ${S(2)}/>`;
    return bulb + `<g transform="translate(0 -6)">${[-60, -36, -12, 12, 36, 60].map((a) => `<ellipse cx="0" cy="-24" rx="10" ry="22" fill="#f5ecd6" ${S(2.2)} transform="rotate(${a})"/>`).join("")}</g>` +
      `<path d="M-20,-4 C-20,-24 20,-24 20,-4 C10,2 -10,2 -20,-4Z" fill="#d4a843" ${S(2.4)}/>`;
  }
  H.add("floor-lamp", {
    variants: 5, pal: LAMP_PAL,
    about: "a reading lamp: a shade on a brass pole with a pull chain and a round foot (5 shades: green banker, pleated with a scalloped hem, glass tulip, starry, daisy); at night the bulb is lit with a pool of light",
    source: "arcade/js/room-booknook2.js shade() and the lamp slot in draw()",
    draw(v, k) {
      const c = k.c, s = .36, top = -62, S = (w) => OL(w * 1.75, 1);
      let o = "";
      if (k.night) o += `<path d="M-26,${top + 4} L26,${top + 4} L44,2 L-44,2Z" fill="${c.pool}" opacity=".14"/><ellipse cx="0" cy="2" rx="48" ry="9" fill="${c.pool}" opacity=".3"/>`;
      o += `<ellipse cx="0" cy="2" rx="22" ry="4" fill="#5a3e2a" opacity=".16"/>`;
      o += `<path d="M0,-4 V${top}" stroke="${O}" stroke-width="${r1(1.4 / s + 2.8)}" stroke-linecap="round"/><path d="M0,-4 V${top}" stroke="${c.brass}" stroke-width="2.8"/>`;
      o += `<path d="M-15,0 C-15,-5 -8,-6 0,-6 C8,-6 15,-5 15,0Z" fill="${c.brass}" ${OL(1.2, s)}/><path d="M-10,-2.4 C-6,-4 -2,-4 2,-4" stroke="${c.brassL}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
      o += `<path d="M11,${top - 4} V${top + 16}" stroke="${O}" stroke-width="1.8"/><circle cx="11" cy="${top + 19}" r="3.4" fill="${c.brass}" ${OL(.8, s)}/>`;
      o += `<g transform="translate(0 ${top}) scale(.8)">${shadeArt(v, c, S)}</g>`;
      return at(s, 0, 0, o);
    },
  });

  // ---------- side-table: arcade/js/room-booknook2.js draw(), "the side table" (night: manor.js sideTable()) ----------
  H.add("side-table", {
    variants: 1,
    pal: {
      day: { wood: "#a8743f", woodD: "#8a5a3a", woodL: "#c48e58" },     // the Book Nook's oak
      night: { wood: "#7a4a32", woodD: "#5c3626", woodL: "#965e40" },   // the manor's walnut
    },
    about: "a round tripod side table: an oval top with a thick edge, three splayed legs and a stretcher bar (oak; night: walnut)",
    source: "arcade/js/room-booknook2.js draw() (the side table), drawn the way lantern-festival/js/manor.js sideTable() draws it",
    draw(v, k) {
      const c = k.c, TX = 336, TY = 438, s = .42, L = OL(1.3, s);
      let o = `<ellipse cx="${TX}" cy="${TY + 64}" rx="40" ry="6" fill="#5a3e2a" opacity=".16"/>`;
      const legs = `M${TX - 26},${TY + 6} L${TX - 30},${TY + 62} M${TX + 26},${TY + 6} L${TX + 30},${TY + 62} M${TX},${TY + 8} V${TY + 64}`;
      o += `<path d="${legs}" stroke="${O}" stroke-width="7" stroke-linecap="round"/><path d="${legs}" stroke="${c.woodD}" stroke-width="3.6" stroke-linecap="round"/>`;
      o += `<path d="M${TX - 28},${TY + 40} H${TX + 28}" stroke="${O}" stroke-width="6.4"/><path d="M${TX - 27},${TY + 40} H${TX + 27}" stroke="${c.woodD}" stroke-width="3.2"/>`;
      o += `<ellipse cx="${TX}" cy="${TY + 4}" rx="44" ry="10" fill="${c.woodD}" ${L}/><ellipse cx="${TX}" cy="${TY}" rx="44" ry="10" fill="${c.wood}" ${L}/>`;
      o += `<path d="M${TX - 36},${TY - 2} C${TX - 20},${TY - 7} ${TX + 10},${TY - 7} ${TX + 30},${TY - 3}" fill="none" stroke="${c.woodL}" stroke-width="3" stroke-linecap="round"/>`;
      return at(s, -TX, -(TY + 64), o);
    },
  });

  // ---------- pot-plant: arcade/js/room-booknook2.js potPlant() (the shelf plants) ----------
  // Two pots, as the Book Nook uses them (terracotta, rose); at night the leaves take the Book Nook's own night greens.
  H.add("pot-plant", {
    variants: 2,
    pal: {
      day: { pot0: "#b87048", pot1: "#c98478", soil: "#5a3e2a", stem: "#4a6a3a", vein: "#3e6238", l0: "#4f7a45", l1: "#6e9a52", l2: "#5d8a50" },
      night: { pot0: "#8a5238", pot1: "#8e4c58", soil: "#3a2a26", stem: "#2c4538", vein: "#23382e", l0: "#2c4538", l1: "#3d5c47", l2: "#34503f" },
    },
    about: "a leafy pot plant: six stems fanning out of a tapered pot with a rim, each with a long leaf and its vein (terracotta pot, rose pot)",
    source: "arcade/js/room-booknook2.js potPlant()",
    draw(v, kk) {
      const c = kk.c, pot = v ? c.pot1 : c.pot0, x = 0, y = 0, k = 1, s = .86, LS = (w) => OL(w * .86, s);
      const leaf = (lx, ly, a, q, f) => `<path d="M0,0 C${3 * q},${-5 * q} ${9 * q},${-5 * q} ${12 * q},0 C${9 * q},${4 * q} ${3 * q},${4 * q} 0,0Z" fill="${f}" ${OL(.75, s)} transform="translate(${lx} ${ly}) rotate(${a})"/>`;
      let o = `<ellipse cx="0" cy=".6" rx="11" ry="1.8" fill="#5a3e2a" opacity=".16"/>`;
      o += `<path d="M${x - 11 * k},${y - 16 * k} L${x - 8 * k},${y} H${x + 8 * k} L${x + 11 * k},${y - 16 * k}Z" fill="${pot}" ${LS(1.6)}/><rect x="${x - 12 * k}" y="${y - 19 * k}" width="${24 * k}" height="${5 * k}" rx="1.5" fill="${pot}" ${LS(1.4)}/>` +
        `<ellipse cx="${x}" cy="${y - 18.6 * k}" rx="${10 * k}" ry="${2 * k}" fill="${c.soil}"/><path d="M${x - 9 * k},${y - 10 * k} H${x + 9 * k}" stroke="#3a2a1a" stroke-opacity=".18" stroke-width="1"/>`;
      o += [[-8, -30, -120], [-2, -36, -95], [5, -33, -70], [9, -26, -40], [-11, -24, -150], [1, -28, -88]].map(([dx, dy, a], i) => {
        const lx = x + dx * k, ly = y + dy * k + 8 * k, sx = x + dx * .25 * k;
        return `<path d="M${sx},${y - 19 * k} Q${(sx + lx) / 2},${ly + 4 * k} ${lx},${ly}" fill="none" stroke="${c.stem}" stroke-width="1.6" stroke-linecap="round"/>` +
          leaf(lx, ly, a, 1.15 * k, [c.l0, c.l1, c.l2][i % 3]) + `<path d="M${lx},${ly} l${r1(Math.cos(a * Math.PI / 180) * 9 * k)},${r1(Math.sin(a * Math.PI / 180) * 9 * k)}" stroke="${c.vein}" stroke-width=".8"/>`;
      }).join("");
      return at(s, 0, 0, o);
    },
  });

  // ---------- trailing-vine: arcade/js/rooms.js ivy() (the refined ivy the Book Nook's vine() hangs off its shelves) ----------
  // It HANGS: its top (0, -40) is the shelf edge it trails from; two strands, a long one and a short one.
  H.add("trailing-vine", {
    variants: 1,
    pal: {
      day: { stem: "#5d8a50", g0: "#4f7a45", g1: "#6e9a52", g2: "#97b872" },
      night: { stem: "#34503f", g0: "#2c4538", g1: "#3d5c47", g2: "#4a6a52" },
    },
    about: "a trailing ivy hanging from a shelf edge: two stems with alternating leaves; place the box top at the shelf edge",
    source: "arcade/js/rooms.js ivy() (used by arcade/js/room-booknook2.js vine())",
    draw(v, kk) {
      const c = kk.c, G = [c.g0, c.g1, c.g2];
      const ivy = (x, y, len, k, nl) => {
        let s = `<path d="M${x},${y} C${r1(x + 6 * k)},${r1(y + len * .3)} ${r1(x - 6 * k)},${r1(y + len * .65)} ${r1(x + 2 * k)},${r1(y + len)}" fill="none" stroke="${c.stem}" stroke-width="1.6"/>`;
        for (let i = 1; i <= nl; i++) {
          const t = i / (nl + .4), yy = r1(y + len * t), xx = r1(x + Math.sin(t * 7) * 5 * k), sd = i % 2 ? 1 : -1;
          s += `<path d="M${xx},${yy} q${r1(7 * sd * k)},${r1(-3 * Math.abs(k))} ${r1(9 * sd * k)},${r1(3 * Math.abs(k))} q${r1(-4 * sd * k)},${r1(4 * Math.abs(k))} ${r1(-9 * sd * k)},${r1(-3 * Math.abs(k))}Z" fill="${G[i % 3]}" ${kk.ol(1)}/>`;
        }
        return s;
      };
      return ivy(-6, -40, 26, -1, 4) + ivy(3, -40, 38, 1, 5);
    },
  });
})();

/* ---------- group N: the night patch (patch-pumpkin, jack-o-lantern, ghost, patch-scarecrow, fence, shed, gravestone,
 * garden-lantern) ----------
 * Carrot Patch's "Pumpkin Patch" night scene (carrot-patch/js/night.js, Jaime's pick 2026-12-31) and Galaxies' Lantern
 * Graveyard (galaxies/js/art.js), copied over path for path and fitted into the 40 x 40 box. { night: true } gives the
 * colours of those spooky scenes exactly; the day colouring is the same drawing in daylight (the carrot-patch day
 * garden's woods, cream instead of moonlit blue). The outline is the house #7a4e32 (Galaxies draws its own near-black;
 * a game recolours the outline itself if it needs to). The scene art was drawn at about twice this size, so the big
 * pieces (scarecrow, shed, lantern post) have their line widths scaled back up with thick() to read at 40 px. */
(function () {
  "use strict";
  const H = window.HOUSE_PROPS, O = H.P.O;
  const f = (n) => Math.round(n * 100) / 100;
  // a smooth closed curve through points (night.js sm, from weigh-in/themes/gourd-kit.js)
  function sm(pts, t = 1, closed = true) {
    const n = pts.length, g = (i) => (closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
    let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
      d += `C${f(p1[0] + ((p2[0] - p0[0]) / 6) * t)} ${f(p1[1] + ((p2[1] - p0[1]) / 6) * t)} ${f(p2[0] - ((p3[0] - p1[0]) / 6) * t)} ${f(p2[1] - ((p3[1] - p1[1]) / 6) * t)} ${f(p2[0])} ${f(p2[1])}`;
    }
    return d + (closed ? "Z" : "");
  }
  const shp = (d, c, w = 2.2) => `<path d="${d}" fill="${c}" stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const ln = (d, c, w = 1.6) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const fl = (d, c) => `<path d="${d}" fill="${c}"/>`;
  const rng = (s) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  // scale every line width in a drawing by m (scene art shrunk into the box keeps a readable outline)
  const thick = (s, m) => s.replace(/stroke-width="([\d.]+)"/g, (_, n) => `stroke-width="${f(n * m)}"`);
  const at = (x, y, k, s) => `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k)})">${s}</g>`;
  let uid = 0;

  // ---------- patch-pumpkin: carrot-patch/js/night.js npumpkin() ----------
  // three outlined lobes (the outlines are the deep ribs), groove lines, a glaze stroke and dot, a curved stem, a curly tendril
  const PK = [["#e8893a", "#c96a26", "#f6b06a"], ["#f2b45a", "#d99436", "#f8cf88"], ["#e6dac0", "#c4b48e", "#f4ecda"]];
  function npumpkin(x, by, w, c, k, flip = 1) {
    const h = w * 0.7, cy = by - h / 2, sw = Math.max(1.2, Math.min(2.2, w / 22));
    const el = (dx, rx, ry, fill) => `<ellipse cx="${f(x + dx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}" fill="${fill}" stroke="${O}" stroke-width="${f(sw)}"/>`;
    let s = el(-w * 0.2, w * 0.3, h * 0.48, c[0]) + el(w * 0.2, w * 0.3, h * 0.48, c[0]);
    s += ln(`M${f(x - w * 0.36)} ${f(cy - h * 0.3)}Q${f(x - w * 0.44)} ${f(cy)} ${f(x - w * 0.36)} ${f(cy + h * 0.3)}M${f(x + w * 0.36)} ${f(cy - h * 0.3)}Q${f(x + w * 0.44)} ${f(cy)} ${f(x + w * 0.36)} ${f(cy + h * 0.3)}`, c[1], f(sw * 0.8));
    s += el(0, w * 0.22, h * 0.5, c[0]);
    s += ln(`M${f(x + w * 0.04)} ${f(cy - h * 0.36)}Q${f(x + w * 0.09)} ${f(cy)} ${f(x + w * 0.04)} ${f(cy + h * 0.36)}`, c[1], f(sw * 0.7));
    s += ln(`M${f(x - w * 0.14)} ${f(cy - h * 0.26)}Q${f(x - w * 0.17)} ${f(cy - h * 0.08)} ${f(x - w * 0.15)} ${f(cy + h * 0.06)}`, c[2], f(sw * 0.9));
    s += `<circle cx="${f(x - w * 0.12)}" cy="${f(cy + h * 0.18)}" r="${f(sw * 0.55)}" fill="${c[2]}"/>`;
    const st = by - h * 0.92, fx = (d) => f(x + d * flip);
    s += shp(`M${fx(-w * 0.05)} ${f(st + h * 0.06)}C${fx(-w * 0.05)} ${f(st - h * 0.14)} ${fx(w * 0.02)} ${f(st - h * 0.26)} ${fx(w * 0.12)} ${f(st - h * 0.3)}L${fx(w * 0.15)} ${f(st - h * 0.2)}C${fx(w * 0.08)} ${f(st - h * 0.16)} ${fx(w * 0.06)} ${f(st - h * 0.06)} ${fx(w * 0.06)} ${f(st + h * 0.06)}Z`, k.stem, f(sw * 0.8));
    s += ln(`M${fx(w * 0.02)} ${f(st - h * 0.1)}C${fx(-w * 0.14)} ${f(st - h * 0.22)} ${fx(-w * 0.24)} ${f(st - h * 0.06)} ${fx(-w * 0.16)} ${f(st + h * 0.02)}C${fx(-w * 0.11)} ${f(st + h * 0.06)} ${fx(-w * 0.08)} ${f(st - h * 0.04)} ${fx(-w * 0.12)} ${f(st - h * 0.06)}`, k.tendril, f(Math.max(0.9, sw * 0.6)));
    return s;
  }
  H.add("patch-pumpkin", {
    variants: 3, line: 1.5,
    pal: { day: { stem: "#7a7a44", tendril: "#6f8f60" } },
    about: "a plump field pumpkin of three outlined lobes with groove lines, a glaze mark, a curved stem and a curly tendril (orange, butter, cream ghost pumpkin)",
    source: "carrot-patch/js/night.js npumpkin() (the Pumpkin Patch scene); the same by day and by night",
    draw(v, k) {
      return `<ellipse cx="0" cy=".4" rx="15" ry="1.8" fill="#5a3e2a" opacity=".16"/>` + npumpkin(0, 0, 34, PK[v], k.c);
    },
  });

  // ---------- jack-o-lantern: carrot-patch/js/night.js jack() ----------
  // the big scene pumpkin with its carved face lit from inside, on a warm flat pool of light (two flat ellipses, no glow)
  H.add("jack-o-lantern", {
    variants: 1, line: 1.5,
    pal: {
      day: { pool: "#e2cf98", pool2: "#ecdba6", lit: "#ffd36a", carve: "#8a4a22", stem: "#7a7a44", tendril: "#6f8f60" },
      night: { pool: "#33382e", pool2: "#423f2e" },
    },
    about: "a carved jack-o'-lantern (pointed eyes, a nose and a toothy grin lit warm gold from inside) on a flat pool of its own light",
    source: "carrot-patch/js/night.js jack() with npumpkin(); night = the Pumpkin Patch colours, day = a paler pool on daylit ground",
    draw(v, k) {
      const c = k.c, w = 27, h = w * 0.7, cy = -h / 2;
      let s = `<ellipse cx="0" cy="1" rx="${f(w * 0.72)}" ry="${f(h * 0.2)}" fill="${c.pool}"/><ellipse cx="0" cy="1" rx="${f(w * 0.48)}" ry="${f(h * 0.13)}" fill="${c.pool2}"/>`;
      s += npumpkin(0, 0, w, PK[0], c);
      const P2 = (a, b) => `${f(a * w)} ${f(cy + b * h)}`;
      s += `<g fill="${c.lit}" stroke="${c.carve}" stroke-width="1" stroke-linejoin="round">` +
        `<path d="M${P2(-0.27, -0.06)}L${P2(-0.17, -0.3)}L${P2(-0.07, -0.06)}Z M${P2(0.07, -0.06)}L${P2(0.17, -0.3)}L${P2(0.27, -0.06)}Z"/>` +
        `<path d="M${P2(-0.03, 0.02)}L${P2(0, -0.08)}L${P2(0.03, 0.02)}Z"/>` +
        `<path d="M${P2(-0.3, 0.1)}Q${P2(0, 0.42)} ${P2(0.3, 0.1)}L${P2(0.2, 0.16)}L${P2(0.13, 0.1)}L${P2(0.05, 0.19)}L${P2(-0.05, 0.19)}L${P2(-0.13, 0.1)}L${P2(-0.2, 0.16)}Z"/></g>`;
      return at(0, 0, 1.12, s);
    },
  });

  // ---------- ghost: carrot-patch/js/night.js sceneGhost() ----------
  // a little sheet ghost: a round dome head, two nub arms, a soft wavy hem, a shaded side, rosy cheeks and a small smile;
  // variant 0 peeking (round eyes with a glint), 1 asleep (closed-eye smiles and a little drawn "z"). Never scary.
  function sceneGhost(x, y, k, c, sleep) {
    const Q = (pts) => pts.map(([a, b]) => [x + a * k, y + b * k]);
    const P2 = (a, b) => `${f(x + a * k)} ${f(y + b * k)}`;
    const body = c.body, eye = c.eye, shade = c.shade;
    let s = `<ellipse cx="${f(x + 13 * k)}" cy="${f(y - 7 * k)}" rx="${f(4.2 * k)}" ry="${f(2.6 * k)}" transform="rotate(-30 ${P2(13, -7)})" fill="${body}" stroke="${O}" stroke-width="1.6"/>`;
    s += `<ellipse cx="${f(x - 13 * k)}" cy="${f(y - 8 * k)}" rx="${f(4.2 * k)}" ry="${f(2.6 * k)}" transform="rotate(35 ${P2(-13, -8)})" fill="${body}" stroke="${O}" stroke-width="1.6"/>`;
    s += shp(sm(Q([[0, -22], [8, -19.6], [11.4, -12], [12, -3], [13.4, 5.4], [10, 8.4], [6.6, 6.2], [3.2, 8.8], [0, 6.6], [-3.2, 8.8], [-6.6, 6.2], [-10, 8.4], [-13.4, 5.4], [-12, -3], [-11.4, -12], [-8, -19.6]]), 0.85), body, 1.8);
    s += fl(sm(Q([[6.5, -18.4], [10, -12], [10.6, -3], [11.8, 4.6], [9.6, 6.6], [8.4, -2], [8.2, -12]]), 0.9), shade);
    const ey = -11;
    s += `<ellipse cx="${f(x - 7.4 * k)}" cy="${f(y - 6.6 * k)}" rx="${f(2.3 * k)}" ry="${f(1.4 * k)}" fill="${c.cheek}"/><ellipse cx="${f(x + 7.4 * k)}" cy="${f(y - 6.6 * k)}" rx="${f(2.3 * k)}" ry="${f(1.4 * k)}" fill="${c.cheek}"/>`;
    if (sleep) {
      s += ln(`M${P2(-6, ey)}Q${P2(-4, ey + 2.4)} ${P2(-2, ey)}M${P2(2, ey)}Q${P2(4, ey + 2.4)} ${P2(6, ey)}`, eye, f(Math.max(1, 1.3 * k)));
      s += ln(`M${P2(13, -27)}H${P2(17, -27).split(" ")[0]}L${P2(13, -23)}H${P2(17, -23).split(" ")[0]}`, c.z, f(Math.max(1, 1.1 * k)));
    } else {
      s += `<ellipse cx="${f(x - 4 * k)}" cy="${f(y + ey * k)}" rx="${f(1.9 * k)}" ry="${f(2.5 * k)}" fill="${eye}"/><ellipse cx="${f(x + 4 * k)}" cy="${f(y + ey * k)}" rx="${f(1.9 * k)}" ry="${f(2.5 * k)}" fill="${eye}"/>`;
      s += `<circle cx="${f(x - 3.4 * k)}" cy="${f(y + (ey - 1) * k)}" r="${f(0.7 * k)}" fill="#f2ecdf"/><circle cx="${f(x + 4.6 * k)}" cy="${f(y + (ey - 1) * k)}" r="${f(0.7 * k)}" fill="#f2ecdf"/>`;
    }
    s += ln(`M${P2(-1.6, -6.8)}Q${P2(0, -5.2)} ${P2(1.6, -6.8)}`, eye, f(Math.max(0.9, 1.1 * k)));
    return s;
  }
  H.add("ghost", {
    variants: 2, line: 1.6,
    pal: {
      day: { body: "#f4ecda", shade: "#e0d2b6", eye: "#4a3a30", cheek: "#f2b8c8", z: "#c4b48e" },
      night: { body: "#c4d8df", shade: "#a6c0ca", eye: "#3a4a58", cheek: "#e3b0c0", z: "#a6c0ca" },
    },
    about: "a friendly little sheet ghost with nub arms, a wavy hem, rosy cheeks and a small smile (peeking with glinting eyes, or asleep with a little z); it floats, the hem is the base",
    source: "carrot-patch/js/night.js sceneGhost(); night = its moonlit blue, day = a cream sheet",
    draw(v, k) {
      return sceneGhost(0, -10.6, 1.1, k.c, v === 1);
    },
  });

  // ---------- patch-scarecrow: carrot-patch/js/night.js scarecrow() and crow() (from weigh-in/themes/gourds.js) ----------
  // the Prize Gourds scarecrow: sack head with stitched X eyes and grin, a crooked witch's hat with an orange band and a
  // patch, a red flannel shirt (plaid is clothing), straw at the cuffs and hem, a rope belt, on his post; variant 0 with
  // his crow on one arm, 1 without. His colours are the same by day and night in the scene.
  function crow(x, y, k) {
    const Q = (pts) => pts.map(([a, b]) => [x + a * k, y + b * k]);
    let s = shp(sm(Q([[10, -4], [24, 2], [26, 5], [12, 4]]), 0.6), "#34313f", 1.6);
    s += shp(sm(Q([[-8, -12], [-2, -16], [8, -12], [14, -4], [8, 3], [-4, 3], [-10, -4]])), "#433f52", 2);
    s += shp(sm(Q([[-2, -8], [6, -9], [12, -4], [6, 0], [-1, -2]])), "#34313f", 1.4);
    s += `<circle cx="${f(x - 9 * k)}" cy="${f(y - 17 * k)}" r="${f(7.5 * k)}" fill="#433f52" stroke="${O}" stroke-width="2"/>`;
    s += shp(sm(Q([[-15, -19], [-25, -16], [-15, -14]]), 0.4), "#e8a83a", 1.4);
    s += `<circle cx="${f(x - 10.5 * k)}" cy="${f(y - 19 * k)}" r="${f(2.4 * k)}" fill="#f2c94c" stroke="${O}" stroke-width="1"/><circle cx="${f(x - 11 * k)}" cy="${f(y - 19 * k)}" r="${f(1.1 * k)}" fill="${O}"/>`;
    s += ln(`M${f(x - 2 * k)} ${f(y + 3 * k)}v${f(4 * k)}M${f(x + 3 * k)} ${f(y + 3 * k)}v${f(4 * k)}`, "#e8a83a", 1.8);
    return s;
  }
  function scarecrow(c, withCrow) {
    const id = "hp-flannel-" + (++uid);
    const straw = c.straw, sack = c.sack, sackD = c.sackD, thread = "#3a2a2e";
    let s = `<defs><pattern id="${id}" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(4)">` +
      `<rect width="12" height="12" fill="${c.flannel}"/><rect width="5" height="12" fill="${c.flannelD}"/><rect width="12" height="5" fill="${c.flannelD}"/><rect width="5" height="5" fill="#76282a"/>` +
      `<path d="M8.6 0V12M0 8.6H12" stroke="#e2b04f" stroke-width="0.9"/></pattern></defs>`;
    const plaid = `url(#${id})`;
    s += `<rect x="-3.6" y="-120" width="7.2" height="120" fill="${c.post}" stroke="${O}" stroke-width="2"/>` + ln("M-1 -112V-6", c.postD, 1.4);
    [[-15, -54, -19, -38], [-8, -54, -10, -36], [0, -54, 1, -37], [8, -54, 10, -38], [15, -54, 18, -40]].forEach(([a, b, cc, d]) => { s += ln(`M${a} ${b}L${cc} ${d}`, straw, 3); });
    [-1, 1].forEach((dd) => {
      s += shp(sm([[dd * 14, -101], [dd * 47, -99], [dd * 49, -84], [dd * 14, -82]], 0.3), plaid, 2.2);
      s += ln(`M${dd * 49} ${-97}L${dd * 58} ${-101}M${dd * 50} ${-91}L${dd * 60} ${-91}M${dd * 49} ${-86}L${dd * 57} ${-82}`, straw, 3);
      s += ln(`M${dd * 33} -99V-83`, "#6e2224", 1.4);
    });
    s += shp(sm([[-16, -103], [16, -103], [19, -77], [21, -57], [14, -52], [7, -57], [0, -51], [-7, -57], [-14, -52], [-21, -57], [-19, -77]], 0.35), plaid, 2.3);
    s += ln("M0 -101V-60", "#6e2224", 1.5);
    [-93, -83, -73].forEach((b) => { s += `<circle cx="3.6" cy="${b}" r="1.9" fill="#e8d4a0" stroke="${O}" stroke-width="0.9"/>`; });
    s += `<g transform="rotate(-8 -10 -75)"><rect x="-16" y="-81" width="11" height="11" rx="1.5" fill="#5e6f8c" stroke="${O}" stroke-width="1.4"/>` +
      ln("M-14.6 -79.6l2 2M-14.6 -77.6l2 -2M-8.6 -73.6l2 2M-8.6 -71.6l2 -2", "#e8d4a0", 1) + `</g>`;
    s += ln("M-20 -64H20", "#c9a05a", 3.6) + ln("M-20 -64H20", "#a8803a", 1) + ln("M-3 -64L-6 -55M1 -64L3 -55", "#c9a05a", 2.4);
    s += ln("M-7 -104L-10 -110M7 -104L10 -110M0 -104V-109", straw, 3);
    s += shp(sm([[0, -144], [16, -138], [21, -123], [15, -109], [0, -105], [-15, -109], [-21, -123], [-16, -138]], 1), sack, 2.3);
    s += fl(sm([[12, -134], [18, -126], [16, -114], [9, -109], [14, -120]], 1), sackD);
    s += ln("M-12 -109.5H12", "#8a5a34", 2.6) + `<circle cx="10" cy="-109.5" r="1.9" fill="#8a5a34" stroke="${O}" stroke-width="1"/>` + ln("M10 -108L12 -103M10 -108L8 -103.5", "#8a5a34", 1.4);
    [-7.5, 7.5].forEach((dx) => { s += ln(`M${dx - 3.4} -129.4l6.8 6.8M${dx + 3.4} -129.4l-6.8 6.8`, thread, 2.2); });
    s += ln("M-11 -116Q-1 -110 10 -117.5", thread, 1.8);
    [-8, -4, 0, 4, 8].forEach((dx) => { const yy = -114.4 + Math.abs(dx) * 0.08 + (dx > 0 ? -dx * 0.12 : 0); s += ln(`M${dx - 0.4} ${f(yy - 2.6)}l0.8 5.2`, thread, 1.3); });
    s += `<g transform="rotate(-9 0 -140)">`;
    s += shp(sm([[-28, -139], [0, -145], [28, -139], [0, -133]], 0.6), c.hat, 2.2);
    s += shp(sm([[-13, -141], [-8, -161], [0, -175], [11, -182], [20, -178], [12, -172], [7, -160], [13, -141]], 0.6), c.hat, 2.2);
    s += `<path d="${sm([[-13, -142], [13, -142], [12, -148.5], [-12.4, -148.5]], 0.2)}" fill="#e8963a" stroke="${O}" stroke-width="1.5"/>`;
    s += `<g transform="rotate(8 2 -158)"><rect x="-2" y="-162" width="8" height="7" rx="1" fill="#6a5a7a" stroke="${O}" stroke-width="1.2"/></g>` + ln("M-1 -161l2 2M-1 -159l2 -2", "#e8d4a0", 0.9);
    s += `</g>`;
    if (withCrow) s += crow(-40, -101, 0.95);
    return s;
  }
  H.add("patch-scarecrow", {
    variants: 2, line: 1.4,
    pal: { day: { straw: "#d9b85a", sack: "#d9c290", sackD: "#bfa774", flannel: "#b4443c", flannelD: "#933332", post: "#7a5236", postD: "#5e3e28", hat: "#2f2c3c" } },
    about: "the Prize Gourds scarecrow: a sack head with stitched X eyes and grin, a crooked witch's hat, a red flannel shirt with a patch, straw cuffs and a rope belt on his post (with his crow on one arm, or without)",
    source: "carrot-patch/js/night.js scarecrow() and crow() (copied from weigh-in/themes/gourds.js); the same by day and by night",
    draw(v, k) {
      return `<ellipse cx="0" cy=".2" rx="7" ry="1.2" fill="#5a3e2a" opacity=".16"/>` + at(v ? 0 : 1.2, 0, 0.214, thick(scarecrow(k.c, v === 0), 2.6));
    },
  });

  // ---------- fence: carrot-patch/js/night.js fence() (0) and carrot-patch/js/garden.js fence pickets (1) ----------
  function crooked(c, x0, x1, gy, h, seed) {
    const r = rng(seed); let t = "";
    const rail = (yy) => ln(`M${f(x0)} ${f(yy)}Q${f((x0 + x1) / 2)} ${f(yy + 4)} ${f(x1)} ${f(yy - 2)}`, O, 5.4) + ln(`M${f(x0)} ${f(yy)}Q${f((x0 + x1) / 2)} ${f(yy + 4)} ${f(x1)} ${f(yy - 2)}`, c.wood, 3.4) +
      ln(`M${f(x0)} ${f(yy - 0.8)}Q${f((x0 + x1) / 2)} ${f(yy + 3.2)} ${f(x1)} ${f(yy - 2.8)}`, c.grain, 1);
    const ry = (yy, x) => { const u = (x - x0) / (x1 - x0); return yy + 2 * u * (1 - u) * 4 + u * u * -2; };
    t += rail(gy - h * 0.65);
    for (let x = x0; x <= x1; x += 26) {
      const lean = (r() - 0.5) * 10, hh = h * (0.85 + r() * 0.3), round = r() < 0.35;
      const top = round ? `Q${f(x + lean)} ${f(gy - hh - 3)} ${f(x + 5 + lean)} ${f(gy - hh + 4)}` : `L${f(x + lean)} ${f(gy - hh)}L${f(x + 5 + lean)} ${f(gy - hh + 6)}`;
      t += shp(`M${f(x - 5)} ${f(gy)}L${f(x - 5 + lean)} ${f(gy - hh + (round ? 4 : 6))}${top}L${f(x + 5)} ${f(gy)}Z`, c.wood, 2);
      t += ln(`M${f(x - 2.6 + lean * 0.9)} ${f(gy - hh + 9)}L${f(x - 2.6)} ${f(gy - 3)}`, c.grain, 1.4);
      t += ln(`M${f(x + 2 + lean * 0.6)} ${f(gy - hh + 10)}L${f(x + 2)} ${f(gy - 4)}`, c.woodD, 1.2);
      [0.65, 0.3].forEach((q) => { const yy = ry(gy - h * q, x); t += `<circle cx="${f(x + lean * q)}" cy="${f(yy)}" r="1" fill="${c.nail}"/>`; });
    }
    t += rail(gy - h * 0.3);
    return t;
  }
  H.add("fence", {
    variants: 2, line: 1.4,
    pal: {
      day: { wood: "#b68759", woodD: "#94663e", grain: "#c99c6c", nail: "#5e3e28", picket: "#f4ecda", picketD: "#e4d6bf", grass: "#97c97b" },
      night: { wood: "#6a5a50", woodD: "#4e4038", grain: "#7c6a5e", nail: "#3a302a", picket: "#a9bcc2", picketD: "#8aa0a8", grass: "#2a4048" },
    },
    about: "a short run of fence: 0 a crooked post-and-rail fence (leaning posts with pointed or round tops, two wobbly rails, grain and nail heads), 1 a picket fence on a strip of grass",
    source: "carrot-patch/js/night.js fence() (crooked, night colours = Pumpkin Patch) and carrot-patch/js/garden.js fence (the day garden's pickets)",
    draw(v, k) {
      const c = k.c;
      if (v === 0) return at(0, 0, 0.62, crooked(c, -26, 26, 0, 24, 7));
      // the garden pickets: pointed boards in front of two rails, on a strip of grass (4 of the scene's boards)
      let s = `<rect x="-20" y="-3" width="40" height="3.4" rx="1" fill="${c.grass}"/>`;
      const rails = `<rect x="-1" y="14" width="80" height="5" fill="${c.picket}"/><rect x="-1" y="24" width="80" height="5" fill="${c.picket}"/>`;
      let boards = "";
      for (let i = 0; i < 4; i++) boards += `<path d="M${i * 22 + 4} 34 L${i * 22 + 4} 12 L${i * 22 + 11} 4 L${i * 22 + 18} 12 L${i * 22 + 18} 34 Z"/><path d="M${i * 22 + 15} 13 V31" fill="none" stroke="${c.picketD}" stroke-width="2" stroke-linecap="round"/>`;
      s += `<g transform="translate(-21.5 -17.4) scale(.55)" fill="${c.picket}" stroke="${O}" stroke-width="2.4" stroke-linejoin="round">${rails}${boards}</g>`;
      return s;
    },
  });

  // ---------- shed: carrot-patch/js/night.js shed() ----------
  // the little brown shed (never a barn): plank walls with nail heads, a scalloped shingle roof with a stovepipe and a
  // curl of smoke, a four-pane window (lit warm by night, clear glass by day), a plank door with a Z brace, latch and
  // stone step, a lantern on a bracket by the door
  function shed(c) {
    const x = 0, gy = 0, WD = c.plankD, WL = c.plankL, RO = c.roof, RD = c.roofD;
    let t = shp(`M${x} ${gy}V${gy - 44}H${x + 58}V${gy}Z`, c.wall, 2.2);
    t += fl(`M${x + 12.6} ${gy - 43}H${x + 23.4}V${gy - 1}H${x + 12.6}Z M${x + 36.6} ${gy - 43}H${x + 47.4}V${gy - 1}H${x + 36.6}Z`, WL);
    t += ln(`M${x + 12} ${gy - 42}V${gy}M${x + 24} ${gy - 42}V${gy}M${x + 36} ${gy - 42}V${gy}M${x + 48} ${gy - 42}V${gy}`, WD, 1.2);
    [6, 18, 30, 42, 53].forEach((dx) => { t += `<circle cx="${x + dx}" cy="${gy - 40}" r="0.8" fill="${RD}"/><circle cx="${x + dx}" cy="${gy - 4}" r="0.8" fill="${RD}"/>`; });
    t += shp(`M${x + 41} ${gy - 54}V${gy - 66}H${x + 47}V${gy - 54}Z`, c.pipe, 1.6) + shp(`M${x + 39.6} ${gy - 66}H${x + 48.4}V${gy - 69}H${x + 39.6}Z`, c.pipeD, 1.4);
    t += ln(`M${x + 44} ${gy - 71}c-3 -3 3 -5 0 -8c-3 -3 3 -5 1 -8`, c.smoke, 2) + ln(`M${x + 47} ${gy - 80}c2 -2 -1 -4 1 -6`, c.smokeD, 1.6);
    t += shp(`M${x - 6} ${gy - 42}L${x + 29} ${gy - 67}L${x + 64} ${gy - 42}Z`, RO, 2.2);
    [-61, -55.5, -50, -44.5].forEach((yy, n) => {
      const hw = (35 * (yy + 67)) / 25 - 2.4, x0 = x + 29 - hw, step = 6;
      let d = `M${f(x0)} ${gy + yy}`;
      for (let xx = x0 + (n % 2 ? step / 2 : 0); xx + step <= x + 29 + hw + 0.1; xx += step) d += `M${f(xx)} ${gy + yy}q${step / 2} 3.2 ${step} 0`;
      t += ln(d, RD, 1.1);
    });
    t += shp(`M${x - 8} ${gy - 43.6}H${x + 66}V${gy - 40}H${x - 8}Z`, c.eave, 1.6);
    t += `<circle cx="${x + 29}" cy="${gy - 66.4}" r="2.4" fill="${RO}" stroke="${O}" stroke-width="1.4"/>`;
    t += `<rect x="${x + 5}" y="${gy - 36}" width="20" height="18" rx="2" fill="${c.frame}" stroke="${O}" stroke-width="1.8"/>`;
    t += `<rect x="${x + 7.6}" y="${gy - 33.4}" width="14.8" height="12.8" rx="1" fill="${c.glass}"/>` + fl(`M${x + 7.6} ${gy - 27}H${x + 22.4}V${gy - 20.6}H${x + 7.6}Z`, c.glassD);
    t += ln(`M${x + 15} ${gy - 33.4}V${gy - 20.6}M${x + 7.6} ${gy - 27}H${x + 22.4}`, c.frame, 1.6) + ln(`M${x + 9.4} ${gy - 31.6}l2.6 0`, c.glint, 1.1);
    t += shp(`M${x + 3.4} ${gy - 18.4}H${x + 26.6}V${gy - 15.6}H${x + 3.4}Z`, WL, 1.4);
    t += `<rect x="${x + 31}" y="${gy - 31}" width="17" height="31" rx="2" fill="${c.frame}" stroke="${O}" stroke-width="1.8"/>`;
    t += ln(`M${x + 36.6} ${gy - 30}V${gy}M${x + 42.2} ${gy - 30}V${gy}`, c.doorD, 1);
    t += ln(`M${x + 33} ${gy - 25}H${x + 46}L${x + 33} ${gy - 7}H${x + 46}`, c.wall, 2.2);
    t += `<circle cx="${x + 45}" cy="${gy - 15}" r="1.6" fill="#d9a441" stroke="${O}" stroke-width="0.8"/>`;
    t += shp(`M${x + 28} ${gy + 0.5}Q${x + 39.5} ${gy - 3.5} ${x + 51} ${gy + 0.5}Z`, c.step, 1.2);
    t += ln(`M${x + 50} ${gy - 34}H${x + 55.6}V${gy - 31.6}`, c.pipeD, 1.4);
    t += shp(`M${x + 52.8} ${gy - 31.6}H${x + 58.4}L${x + 57.6} ${gy - 30}H${x + 53.6}Z`, c.pipeD, 1);
    t += `<rect x="${x + 53.4}" y="${gy - 30}" width="4.4" height="6" rx="0.8" fill="${c.lamp}" stroke="${O}" stroke-width="1"/>` + ln(`M${x + 55.6} ${gy - 29.6}V${gy - 24.4}`, c.pipeD, 0.7);
    t += shp(`M${x + 53} ${gy - 24}H${x + 58.2}V${gy - 22.8}H${x + 53}Z`, c.pipeD, 0.8);
    return t;
  }
  H.add("shed", {
    variants: 1, line: 1.4,
    pal: {
      day: { wall: "#8a5a3a", plankL: "#946240", plankD: "#74482d", roof: "#5c3a2a", roofD: "#3f271c", eave: "#6e4630", frame: "#6a4128", doorD: "#55331f",
        glass: "#cfe4ec", glassD: "#b8d4de", glint: "#f4f8f4", pipe: "#6a6670", pipeD: "#4e4a52", smoke: "#d8d0c4", smokeD: "#c8beb0", step: "#a8a49a", lamp: "#f2d68a" },
      night: { glass: "#ffd36a", glassD: "#f6bf52", glint: "#fff0c4", pipe: "#4e4a52", pipeD: "#3e3a44", smoke: "#4a6672", smokeD: "#3e5866", step: "#5a6a6a", lamp: "#ffd36a" },
    },
    about: "a little brown plank shed (never a barn): scalloped shingle roof, stovepipe with a curl of smoke, a four-pane window, a Z-braced door on a stone step, a lantern by the door (window lit warm by night)",
    source: "carrot-patch/js/night.js shed(); night = the Pumpkin Patch colours, day = clear glass and pale smoke",
    draw(v, k) {
      return at(-13.2, 0, 0.455, thick(shed(k.c), 1.5));
    },
  });

  // ---------- gravestone: galaxies/js/art.js headstone() ----------
  // four kinds (round-topped, cross on a plinth, obelisk, slab with a crack), carved lines, moss, a grassy mound at the foot
  H.add("gravestone", {
    variants: 4, line: 1.6,
    pal: {
      day: { stone: "#b8b2a4", stoneL: "#cfc9bb", stoneD: "#958f82", moss: "#7d9a5a", mound: "#8fb06e" },
      night: { stone: "#77748f", stoneL: "#8e8aa6", stoneD: "#5f5c78", moss: "#5d7d53", mound: "#3f5a3c" },
    },
    about: "a little graveyard headstone (round-topped with moss, a cross on a plinth, a mossy obelisk, a slab with a crack), carved lines, on a grassy mound",
    source: "galaxies/js/art.js headstone() (Lantern Graveyard); night = its stone colours, day = warm grey stone",
    draw(v, k) {
      const c = k.c, S = [c.stone, c.stoneL, c.stoneD], kind = ["round", "cross", "obelisk", "slab"][v], mossy = true;
      let b = "";
      if (kind === "round") b = `<path d="M-13 0V-24a13 13 0 0 1 26 0V0Z" fill="${S[0]}" stroke="${O}" stroke-width="2"/><path d="M-9-3V-24a9 9 0 0 1 9-9" fill="none" stroke="${S[1]}" stroke-width="2" stroke-linecap="round"/><path d="M-5-20h10M-5-14h7" stroke="${S[2]}" stroke-width="2" stroke-linecap="round"/>`;
      if (kind === "cross") b = `<path d="M-4 0V-26H-12V-33H-4V-42H4V-33H12V-26H4V0Z" fill="${S[0]}" stroke="${O}" stroke-width="2" stroke-linejoin="round"/><path d="M-2-28V-39" stroke="${S[1]}" stroke-width="1.8" stroke-linecap="round"/><path d="M-9 0h18v4h-18Z" fill="${S[2]}" stroke="${O}" stroke-width="1.8"/>`;
      if (kind === "obelisk") b = `<path d="M-9 0-6-40 0-47 6-40 9 0Z" fill="${S[0]}" stroke="${O}" stroke-width="2" stroke-linejoin="round"/><path d="M-3-6-1.5-38" stroke="${S[1]}" stroke-width="1.8" stroke-linecap="round"/><path d="M-13 0h26v5h-26Z" fill="${S[2]}" stroke="${O}" stroke-width="1.8"/><path d="M2-30l2 4-1 3" fill="none" stroke="${S[2]}" stroke-width="1.5" stroke-linecap="round"/>`;
      if (kind === "slab") b = `<path d="M-12 0V-26L-8-30H8L12-26V0Z" fill="${S[0]}" stroke="${O}" stroke-width="2" stroke-linejoin="round"/><path d="M-6-22H6M-6-16H4" stroke="${S[2]}" stroke-width="2" stroke-linecap="round"/><path d="M5-30 3-24 6-20" fill="none" stroke="${S[2]}" stroke-width="1.6" stroke-linecap="round"/>`;
      if (mossy) b += kind === "cross" ? `<path d="M-12-33q2-4 6-3 1-3 3-1 3-2 5 1 4-1 6 3Z" fill="${c.moss}" stroke="${O}" stroke-width="1.4" stroke-linejoin="round"/>` :
        `<path d="M-11-${kind === "obelisk" ? 8 : 18}q4-6 9-3 4-4 8 0 4-1 5 3" fill="none" stroke="${c.moss}" stroke-width="4" stroke-linecap="round"/>`;
      // the foot: the cross and the obelisk stand on a plinth that reaches y = 4/5, so lift them onto the mound
      const lift = kind === "cross" ? -4 : kind === "obelisk" ? -5 : 0;
      const mound = `<path d="M-15 1q15-6 30 0Z" fill="${c.mound}" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>`;
      const sc = kind === "obelisk" || kind === "cross" ? 0.76 : 0.86;
      return `<g transform="scale(${sc})"><g transform="translate(0 ${lift})">${b}</g>${mound}</g>`;
    },
  });

  // ---------- garden-lantern: galaxies/js/art.js the lantern posts by the graveyard gate (in the yard scene) ----------
  // a stone pillar with carved courses and a capstone, a hanging ivy strand (art.js ivy()), the house hurricane lantern
  // (props "lantern" variant 1) standing on top
  function ivy(c, x, y, n, dir) {
    let s = `<path d="M${f(x)} ${f(y)}q${dir * 4} ${n * 4} 0 ${n * 8}" fill="none" stroke="${c.ivyD}" stroke-width="1.6" stroke-linecap="round"/>`;
    for (let i = 0; i < n; i++) { const yy = y + 3 + i * 8, xx = x + (i % 2 ? 3 : -3) * dir;
      s += `<path transform="translate(${f(xx)} ${f(yy)}) rotate(${i % 2 ? 30 : -30})" d="M0 3.4C-1 1.6-4.4 1.8-4.2-.6-3.2-1.8-2-1.2-1.2-.9-2-2.6-1.4-4.6 0-4.8 1.4-4.6 2-2.6 1.2-.9 2-1.2 3.2-1.8 4.2-.6 4.4 1.8 1 1.6 0 3.4Z" fill="${i % 3 ? c.ivy : c.ivy2}" stroke="${O}" stroke-width="1" stroke-linejoin="round"/>`; }
    return s;
  }
  H.add("garden-lantern", {
    variants: 1, line: 1.5,
    pal: {
      day: { stone: "#b8b2a4", stoneL: "#cfc9bb", stoneD: "#958f82", ivy: "#7d9a5a", ivy2: "#6a8a4e", ivyD: "#56744a" },
      night: { stone: "#77748f", stoneL: "#8e8aa6", stoneD: "#5f5c78", ivy: "#5d7d53", ivy2: "#4b6a48", ivyD: "#3f5a3c" },
    },
    about: "a stone gate pillar with carved courses, a capstone and a strand of ivy, the house hurricane lantern standing lit on top",
    source: "galaxies/js/art.js the yard scene's lantern posts (pillar, ivy()) + props lantern variant 1; night = Lantern Graveyard stone",
    draw(v, k) {
      const c = k.c, K = 0.4;
      let p = `<rect x="-12" y="-58" width="24" height="60" rx="2" fill="${c.stone}" stroke="${O}" stroke-width="2.2"/><path d="M-8-44h10M-2-28h10M-8-14h8" stroke="${c.stoneD}" stroke-width="1.8" stroke-linecap="round"/>` +
        `<rect x="-16" y="-66" width="32" height="9" rx="3" fill="${c.stoneL}" stroke="${O}" stroke-width="2.2"/>` + ivy(c, -10, -56, 5, 1);
      return at(0, -0.8, K, thick(p, 1.7)) + H.svg("lantern", { x: 0, y: -65 * K - 0.8, size: 36 * K * 1.12, variant: 1, line: 3 });
    },
  });
})();

/* ---------- group K: kitchen and sewing basket (dome-oven, breadstick-oven, cloche, tiered-stand, rocking-chair,
 * sewing-basket, spool, pincushion) ----------
 * Copied from the best drawings in the repo (2026-12-31) and fitted into the 40 x 40 box: the pizzeria's two brick
 * dome ovens, the museum patisserie's glass cloche and three-tier stand, and the attic's rocking chair and sewing bits.
 * Each takes { night: true } for its after-dark colouring (the attic pieces by night ARE the attic's own colours; the
 * ovens and china go moonlit like Lantern Manor's teal parlour, the fires stay lit) and { palette } for its named
 * colours. Outlines are the house #7a4e32 (palette key `line`; the attic set itself uses #2a1c17). */
(function () {
  "use strict";
  const H = window.HOUSE_PROPS, O = H.P.O;
  const f = (n) => Math.round(n * 100) / 100;
  let ID = 0;
  const uid = (p) => "hp-" + p + (++ID);
  // stroke helpers in the source's own units: m scales every width so the outline lands near the house 1.6 in the box
  const kit = (line, m) => {
    const st = (w = 3.5, col = line) => `stroke="${col}" stroke-width="${f(w * m)}" stroke-linejoin="round" stroke-linecap="round"`;
    return {
      st,
      P: (d, fill, w, extra = "") => `<path d="${d}" fill="${fill}" ${st(w)} ${extra}/>`,
      L: (d, w = 3.5, col = line) => `<path d="${d}" fill="none" ${st(w, col)}/>`,
      R: (x, y, w, h, r, fill, sw = 3.5) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${sw ? st(sw) : ""}/>`,
      circ: (x, y, r, fill, sw = 3.5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${sw ? st(sw) : ""}/>`,
    };
  };
  // sunny-slice-pizzeria/js/pizza-art.js archD and fireD, unchanged
  const archD = (M, g = 0) => { const rx = (M.x1 - M.x0) / 2 + g, ry = M.spring - M.top + g, cx = (M.x0 + M.x1) / 2;
    return `M${f(cx - rx)},${M.bot + g} L${f(cx - rx)},${M.spring} A${f(rx)},${f(ry)} 0 0 1 ${f(cx + rx)},${M.spring} L${f(cx + rx)},${M.bot + g} Z`; };
  const fireD = (cx, by, hw, h, n) => {
    let d = `M${f(cx - hw)},${f(by)}`;
    for (let i = 0; i < n; i++) {
      const xa = cx - hw + (2 * hw) * i / n, xb = cx - hw + (2 * hw) * (i + 1) / n, xm = (xa + xb) / 2, hh = h * (0.7 + 0.3 * Math.sin(i * 2.1 + 1));
      d += ` C${f(xa)},${f(by - hh * 0.5)} ${f(xm - 3)},${f(by - hh * 0.6)} ${f(xm)},${f(by - hh)} C${f(xm + 3)},${f(by - hh * 0.6)} ${f(xb)},${f(by - hh * 0.5)} ${f(xb)},${f(by)}`;
    }
    return d + "Z";
  };
  const fit = (w, h, k, inner) => `<g transform="scale(${k}) translate(${-w / 2} ${-h})">${inner}</g>`;
  // the brick ovens' shared colours: day = the pizzeria's, night = moonlit bricks and grey stone, the fire still lit
  const OVEN = {
    day: { line: O, brick: "#b9603c", mortar: "#984a2c", brickHi: "#cf7c55", base: "#a65434", baseLine: "#8a4428", cap: "#c98a52",
      stone: "#ead7b2", stoneLine: "#c9b087", key: "#f1e3c4", hearth: "#ddc59c", mouth: "#3a2219", ember: "#6f4a36",
      fire: "#d86e2c", fire2: "#f0a23e", fire3: "#f8d27a", log: "#c8945c", logRing: "#a07040", feet: "#8a5a32",
      brass: "#d9a441", brassL: "#f1cf7a", plate: "#f3e8d2", dough: "#f8e8c8", doughLine: "#e6cfa2", doughTip: "#efdcb4",
      crust: "#e9b36b", crustLine: "#c98a3e", crustTip: "#b8742f" },
    night: { line: O, brick: "#7e4a46", mortar: "#5e3636", brickHi: "#96605a", base: "#6c3e3c", baseLine: "#542e2e", cap: "#8e6a4c",
      stone: "#97a4a8", stoneLine: "#7c8a8e", key: "#b4bfc0", hearth: "#8a979b", mouth: "#2a1818", ember: "#4a3030",
      fire: "#d86e2c", fire2: "#f0a23e", fire3: "#f8d27a", log: "#8e6a4c", logRing: "#6c4e36", feet: "#5c3626",
      brass: "#c9a050", brassL: "#e0bd72", plate: "#c9d8d4", dough: "#d8cdb4", doughLine: "#bfb294", doughTip: "#ccc0a2",
      crust: "#c9965c", crustLine: "#a8763a", crustTip: "#956030" },
  };

  // ---------- dome-oven: sunny-slice-pizzeria/js/pizza-art.js PIZZA_ART.oven (the wood-fired brick dome, tier 0) ----------
  H.add("dome-oven", {
    variants: 2, line: 1.6, pal: OVEN,
    about: "a wood-fired brick dome oven: a copper-capped flue, brick courses, a cream stone arch with a keystone round a dark mouth with the fire at the back, a stone hearth and a log store (2: logs, or a firebox of flames)",
    source: "sunny-slice-pizzeria/js/pizza-art.js PIZZA_ART.oven (2026-12-31 dome), scaled into the box",
    draw(v, k) {
      const c = k.c, { st, P, L, R, circ } = kit(c.line, 2.3), id = uid("ov");
      const M = { x0: 19, x1: 213, bot: 156, spring: 94, top: 50 }, cx = 116;
      const dome = "M4,160 L4,106 C4,46 52,16 116,16 C180,16 228,46 228,106 L228,160 Z";
      let s = R(104, 2, 24, 24, 3, c.base, 3.4) + R(98, 0, 36, 8, 4, c.cap, 3.2) + L("M106,12 L126,12", 2, c.baseLine);
      s += `<clipPath id="${id}"><path d="${dome}"/></clipPath><path d="${dome}" fill="${c.brick}"/><g clip-path="url(#${id})">`;
      for (let r = 0; r < 9; r++) {
        const y = 28 + r * 16;
        s += L(`M0,${y} L232,${y}`, 1.4, c.mortar);
        for (let x = (r % 2) * 16 - 6; x < 232; x += 32) s += L(`M${x},${y} L${x},${y + 16}`, 1.4, c.mortar);
      }
      s += `</g><path d="${dome}" fill="none" ${st(4)}/>`;
      s += L("M20,98 C22,66 42,42 72,30", 3, c.brickHi) + `<circle cx="84" cy="26" r="3" fill="${c.brickHi}"/>`;
      s += P(archD(M, 12), c.stone, 3.4);
      const rx = (M.x1 - M.x0) / 2 + 12, ry = M.spring - M.top + 12;
      for (let i = 1; i < 9; i++) { const t = Math.PI * i / 9, ca = Math.cos(t), sa = Math.sin(t);
        s += L(`M${f(cx - ca * (rx - 12))},${f(M.spring - sa * (ry - 12))} L${f(cx - ca * rx)},${f(M.spring - sa * ry)}`, 1.6, c.stoneLine); }
      s += L(`M${M.x0 - 12},${M.spring + 22} L${M.x0},${M.spring + 22} M${M.x1},${M.spring + 22} L${M.x1 + 12},${M.spring + 22}`, 1.6, c.stoneLine);
      s += P(`M${cx - 11},${M.top - 14} L${cx + 11},${M.top - 14} L${cx + 8},${M.top + 2} L${cx - 8},${M.top + 2} Z`, c.key, 3);
      s += P(archD(M), c.mouth, 3.6);
      s += `<path d="${fireD(cx, 98, 74, 38, 7)}" fill="${c.fire}"/><path d="${fireD(cx, 98, 56, 28, 6)}" fill="${c.fire2}"/><path d="${fireD(cx, 98, 32, 16, 4)}" fill="${c.fire3}"/>`;
      s += L(`M${M.x0 + 10},${M.bot - 10} L${M.x1 - 10},${M.bot - 10}`, 2.4, c.ember);
      s += R(2, 152, 228, 16, 6, c.hearth, 3.4) + L("M10,160 L222,160", 1.6, c.stoneLine)
        + R(10, 166, 212, 18, 3, c.base, 3.4) + L("M44,167 L44,183 M188,167 L188,183", 1.6, c.baseLine)
        + R(62, 167, 108, 17, 5, c.mouth, 3);
      if (v === 1) s += `<path d="M70,184 C72,176 80,172 86,168 C92,174 100,174 104,168 C110,174 120,174 126,168 C132,174 140,174 146,168 C152,172 160,176 162,184 Z" fill="${c.fire}"/>` +
        `<path d="M86,184 C88,178 94,176 98,174 C104,178 110,178 116,174 C122,178 128,178 134,174 C138,176 144,178 146,184 Z" fill="${c.fire2}"/>`;
      else [[80, 177], [98, 178], [116, 177], [134, 178], [152, 177], [89, 172], [107, 172], [125, 172], [143, 172]].forEach(([x, y]) => {
        s += circ(x, y, 6.4, c.log, 1.8) + `<circle cx="${x}" cy="${y}" r="2.6" fill="none" stroke="${c.logRing}" stroke-width="2"/>`;
      });
      return fit(232, 186, 0.168, s);
    },
  });

  // ---------- breadstick-oven: sunny-slice-pizzeria/js/pizza-art.js PIZZA_ART.stickOven and its stick() twists ----------
  H.add("breadstick-oven", {
    variants: 1, line: 1.6, pal: OVEN,
    about: "the little brick dome oven for breadsticks: an arched mouth with a fire and two raw twists baking, a stone hearth lip, a brick base with a brass timer dial and a name plate with a breadstick",
    source: "sunny-slice-pizzeria/js/pizza-art.js PIZZA_ART.stickOven + stick() (2026-12-31 second pass), scaled into the box",
    draw(v, k) {
      const c = k.c, { st, P, L, R, circ } = kit(c.line, 1.25), id = uid("so");
      const stick = (x, y, rot, q, raw) => {
        const col = raw ? c.dough : c.crust, dark = raw ? c.doughLine : c.crustLine, tip = raw ? c.doughTip : c.crustTip;
        const body = "M-26,0 C-26,-4 -23,-6.4 -19,-6 C-12,-7.4 -6,-5 0,-6.2 C6,-7.4 12,-5 19,-6 C23,-6.4 26,-4 26,0 C26,4 23,6.4 19,6 C12,7.4 6,5 0,6.2 C-6,7.4 -12,5 -19,6 C-23,6.4 -26,4 -26,0Z";
        let s = `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${q})"><path d="${body}" fill="${col}"/>`
          + `<path d="M-26,0 C-26,-4 -23,-6.4 -19,-6 L-17,-6 L-21,6 L-19,6 C-23,6.4 -26,4 -26,0Z M26,0 C26,-4 23,-6.4 19,-6 L21,-6 L17,6 L19,6 C23,6.4 26,4 26,0Z" fill="${tip}"/>`
          + [-14, -5, 4, 13].map((xx) => `<path d="M${xx + 3},-6 C${xx + 1},-2 ${xx - 1},2 ${xx - 3},6" fill="none" stroke="${dark}" stroke-width="2.6" stroke-linecap="round"/>`).join("");
        if (!raw) s += [[-9, 2.6], [8, 2.2], [-21, 1.2]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="1.3" fill="#9a5a26"/>`).join("")
          + [[-11, -2], [1, -1.4], [11, -2.2], [-3, 2.4]].map(([a, b]) => `<rect x="${a - 1.2}" y="${b - 0.9}" width="2.4" height="1.8" rx=".6" fill="#5f9440"/>`).join("");
        return s + `<path d="${body}" fill="none" ${st(2.6 / q * 0.8)}/></g>`;
      };
      const M = { x0: 12, x1: 90, bot: 68, spring: 42, top: 20 }, dome = "M3,74 L3,50 C3,20 24,4 51,4 C78,4 99,20 99,50 L99,74 Z";
      let s = R(14, 106, 18, 8, 3, c.feet, 3) + R(70, 106, 18, 8, 3, c.feet, 3);
      s += `<clipPath id="${id}"><path d="${dome}"/></clipPath><path d="${dome}" fill="${c.brick}"/><g clip-path="url(#${id})">`;
      for (let r = 0; r < 6; r++) { const y = 12 + r * 12; s += L(`M0,${y} L102,${y}`, 1.6, c.mortar); for (let x = (r % 2) * 12 - 4; x < 102; x += 24) s += L(`M${x},${y} L${x},${y + 12}`, 1.6, c.mortar); }
      s += `</g><path d="${dome}" fill="none" ${st(3.6)}/>` + L("M12,44 C14,28 24,16 38,11", 3, c.brickHi);
      s += P(archD(M, 7), c.stone, 3) + P("M46,7 L56,7 L54.5,17 L47.5,17 Z", c.key, 2.6);
      s += P(archD(M), c.mouth, 3.2)
        + `<path d="${fireD(51, 44, 30, 18, 4)}" fill="${c.fire}"/><path d="${fireD(51, 44, 18, 10, 3)}" fill="${c.fire2}"/>`
        + stick(51, 53, -3, 0.8, true) + stick(51, 61, 2, 0.8, true);
      s += R(1, 66, 100, 10, 4, c.hearth, 3) + R(4, 74, 94, 34, 8, c.base, 3.4) + L("M30,76 L30,106 M70,76 L70,106", 1.6, c.baseLine)
        + circ(28, 91, 11, c.brass, 3.2) + `<circle cx="28" cy="91" r="6.5" fill="${c.brassL}"/>` + L("M28,91 L28,83", 2.8)
        + R(46, 82, 46, 18, 7, c.plate, 2.8) + stick(69, 91, 0, 0.62, false);
      return fit(102, 116, 0.34, s);
    },
  });

  // the patisserie's china, gold and cake colours: day = museum-art.js, night = moonlit (Lantern Manor's pale greens)
  const CHINA = {
    day: { line: O, china: "#f5ecd6", chinaShade: "#e2d3b4", chinaLight: "#fffaf0", trim: "#c9a050", gold: "#e0b04a", goldLight: "#e2c27a",
      glass: "#e3efea", cake: "#f9e3c4", icing: "#fbf2de", cherry: "#c0564a",
      pf1: "#f3e3c4", pf1i: "#fbf2de", pf2: "#9a6440", pf2i: "#b98256", pf3: "#e0b47a", pf3i: "#f0d3a2", pf4: "#d6a35e", pf4i: "#ecc98e" },
    night: { line: O, china: "#c9d8d4", chinaShade: "#a9bcb8", chinaLight: "#e6eee9", trim: "#a8823a", gold: "#c9a050", goldLight: "#e0bd72",
      glass: "#9fc0c4", cake: "#d8c4ac", icing: "#e6dccb", cherry: "#9a4650",
      pf1: "#d8c8ae", pf1i: "#e6dccb", pf2: "#7a4e36", pf2i: "#94684a", pf3: "#b8946a", pf3i: "#cdb28c", pf4: "#ad8650", pf4i: "#c8a878" },
  };
  const china = (c, sc) => {
    const S = (w) => `stroke="${c.line}" stroke-width="${f(w * sc)}" stroke-linejoin="round" stroke-linecap="round"`;
    const In = (col, w) => `fill="none" stroke="${col}" stroke-width="${f(w * sc)}" stroke-linecap="round" stroke-linejoin="round"`;
    // museum-art.js footed(): foot, gold stem, a plate with a gold band under its rim (its top at y -h)
    const footed = (rx, h) => `<ellipse cx="0" cy="-2.6" rx="${rx * .42}" ry="2.6" fill="${c.chinaShade}" ${S(1.8)}/><path d="M-3,-3 L-2,${-h + 3} H2 L3,-3 Z" fill="${c.gold}" ${S(1.6)}/>
      <ellipse cx="0" cy="${-h + 2.2}" rx="${rx}" ry="3.4" fill="${c.chinaShade}" ${S(1.8)}/><ellipse cx="0" cy="${-h}" rx="${rx}" ry="3.4" fill="${c.china}" ${S(1.8)}/><path d="M${-rx + 2.4},${-h + 1.6} C${-rx * .5},${-h + 4} ${rx * .5},${-h + 4} ${rx - 2.4},${-h + 1.6}" ${In(c.trim, 1.1)}/>`;
    // museum-art.js pf(): a petit four, an iced cube with a drip edge and a gold or berry dot
    const pf = (x, y, col, cs, top) => `<g transform="translate(${x} ${y})"><path d="M-5,0 V-7 H5 V0 Z" fill="${col}" ${S(1.4)}/><path d="M-5,-7 H5 V-4.6 C3.6,-3.6 2.6,-5.4 1.4,-4.4 C.2,-3.4 -1,-5.2 -2.4,-4.2 C-3.4,-3.6 -4.4,-4.4 -5,-4.6 Z" fill="${cs}"/><path d="M-5,-7 H5" ${S(1.4)}/><circle cx="0" cy="-8.6" r="1.4" fill="${top}" ${S(.9)}/></g>`;
    return { S, In, footed, pf };
  };

  // ---------- cloche: arcade/js/museum-art.js, the patisserie counter's `cloche` (not yet full: the dome over a cake) ----------
  H.add("cloche", {
    variants: 1, line: 1.6, pal: CHINA,
    about: "a footed china cake stand with a gold band, a cream layer cake with a drippy top and a cherry, under a clear glass cloche with a gold knob and two glints",
    source: "arcade/js/museum-art.js patisserie counter `cloche` + `footed` (12-31 polish), scaled into the box",
    draw(v, k) {
      const c = k.c, sc = 1.15, { S, In, footed } = china(c, sc);
      const s = footed(30, 9) +
        `<g transform="translate(0 -2) scale(.86)"><path d="M-19,-8 V-22 C-19,-28 19,-28 19,-22 V-8 Z" fill="${c.cake}" ${S(2.2)}/><path d="M-19,-21 C-19,-28 19,-28 19,-21 C13,-16 9,-21 3,-17 C-3,-21 -9,-16 -19,-21 Z" fill="${c.icing}" ${S(1.8)}/><circle cx="0" cy="-29" r="3" fill="${c.cherry}" ${S(1.4)}/></g>` +
        `<path d="M-27,-10 C-28,-64 28,-64 27,-10" fill="${c.glass}" fill-opacity=".35" ${S(2.2)}/><path d="M-27,-10 C-14,-7 14,-7 27,-10" ${In(c.line, 1.6)}/>` +
        `<path d="M-20,-24 C-20,-36 -14,-45 -6,-49" ${In(c.chinaLight, 2.6)}/><circle cx="-21" cy="-17" r="1.6" fill="${c.chinaLight}"/><path d="M14,-46 C17,-44 19,-41 20,-38" ${In(c.chinaLight, 1.4)}/>` +
        `<path d="M-4,-52 C-4,-57 4,-57 4,-52 Z" fill="${c.gold}" ${S(1.4)}/><circle cx="0" cy="-58.4" r="3" fill="${c.gold}" ${S(1.6)}/><circle cx="-.9" cy="-59.4" r=".9" fill="${c.goldLight}"/>`;
      return `<g transform="scale(.63)">${s}</g>`;
    },
  });

  // ---------- tiered-stand: arcade/js/museum-art.js, the patisserie counter's `cloche` once every cupcake is found ----------
  H.add("tiered-stand", {
    variants: 1, line: 1.6, pal: CHINA,
    about: "a three-tier china cake stand on a gold pole with gold-banded plates, set with six iced petits fours (vanilla, chocolate, caramel) and a gold finial",
    source: "arcade/js/museum-art.js patisserie counter `cloche` (k.full) + `footed` + `pf` (12-31 polish), scaled into the box",
    draw(v, k) {
      const c = k.c, sc = 1.25, { S, In, footed, pf } = china(c, sc);
      const s = footed(16, 8) + `<path d="M-2,-8 V-48 H2 V-8 Z" fill="${c.gold}" ${S(1.6)}/>` +
        [[-22, 24], [-36, 18], [-50, 12]].map(([y, r]) => `<ellipse cx="0" cy="${y + 1.8}" rx="${r}" ry="${(r * .16).toFixed(1)}" fill="${c.chinaShade}" ${S(1.7)}/><ellipse cx="0" cy="${y}" rx="${r}" ry="${(r * .16).toFixed(1)}" fill="${c.china}" ${S(1.7)}/><path d="M${-r + 2},${y + 1} C${-r * .5},${y + 2.4} ${r * .5},${y + 2.4} ${r - 2},${y + 1}" ${In(c.trim, 1)}/>`).join("") +
        pf(-15, -24, c.pf1, c.pf1i, c.cherry) + pf(0, -24, c.pf2, c.pf2i, c.gold) + pf(15, -24, c.pf3, c.pf3i, c.cherry) +
        pf(-8, -38, c.pf2i, c.pf3i, c.gold) + pf(8, -38, c.pf1, c.pf1i, c.gold) + pf(0, -52, c.pf4, c.pf4i, c.cherry) +
        `<circle cx="0" cy="-58" r="2.6" fill="${c.gold}" ${S(1.4)}/>`;
      return `<g transform="scale(.64)">${s}</g>`;
    },
  });

  // the attic's wood, cushion and sewing colours: night = stuffy-sort/js/attic.js's own (ATTIC.C); day = the same
  // things in warm daylight (house walnut and oak, the Stuffy Sort plum, a red tomato pincushion)
  const ATTIC = {
    day: { line: O, wood: "#b07a4a", woodD: "#8a5a3a", woodL: "#c48e58", woodTop: "#d8a874", cushion: "#a58aa8", cushionD: "#86688a",
      wicker: "#c48e58", wickerD: "#a8743f", wickerRim: "#d8a874", yarn1: "#c98478", yarn1D: "#a86458", yarn2: "#efe0bc", yarn2D: "#d0bd92",
      strand: "#efe0bc", brass: "#c9a050", brassL: "#e0bd72", thread: "#c9774f", threadD: "#a95f3c", spool: "#d8a874",
      tomato: "#d9574a", tomatoD: "#b0443a", leaf: "#7fa363", pin: "#d4cdbc", pinHead: "#c9b3cc", shadow: "#5a3e2a" },
    night: { line: O, wood: "#6e4a36", woodD: "#5a3c2c", woodL: "#86593f", woodTop: "#8f6447", cushion: "#8a6c8e", cushionD: "#6e5472",
      wicker: "#8a6040", wickerD: "#6e4a36", wickerRim: "#a57650", yarn1: "#a58aa8", yarn1D: "#7e6482", yarn2: "#d8c49c", yarn2D: "#b8a37a",
      strand: "#d8c49c", brass: "#c9a050", brassL: "#e0bd72", thread: "#b0674a", threadD: "#8e5038", spool: "#86593f",
      tomato: "#a8564a", tomatoD: "#86423a", leaf: "#a9b48e", pin: "#d4cdbc", pinHead: "#c9b3cc", shadow: "#2a1c26" },
  };

  // ---------- rocking-chair: stuffy-sort/js/attic.js chair() (the wooden rocker beside the trunk) ----------
  H.add("rocking-chair", {
    variants: 1, line: 1.6, pal: ATTIC,
    about: "a wooden rocking chair seen from the side, front to the left: a tall spindle back under a crest rail, a seat board with a tufted plum cushion, armrests, and two legs a side on curved rockers (the far side a shade darker)",
    source: "stuffy-sort/js/attic.js chair() (the midnight attic, 2026-12-31), redrawn at box scale from its own frame",
    draw(v, kk) {
      const c = kk.c, k = 0.39, ow = 1.5;   // k: the chair's 58 x 98 frame into the box; ow: the outline either side, doubled
      const X = (x) => f((x - 28) * k), Y = (y) => f(-y * k);
      const pts = (a) => a.map(([x, y], i) => `${i ? "L" : "M"}${X(x)},${Y(y)}`).join(" ");
      const wood = (a, wd, col) => { const d = pts(a); const w = wd * k * 1.25; return `<path d="${d}" fill="none" stroke="${c.line}" stroke-width="${f(w + ow)}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="${f(w)}" stroke-linecap="round" stroke-linejoin="round"/>`; };
      const ry = (x) => 2.4 + 0.0135 * (x - 27) * (x - 27);
      const rocker = (dx, dy) => { const a = []; for (let x = 1; x <= 54.01; x += 3.4) a.push([x + dx, ry(x) + dy]); return a; };
      const fx = 12, bx = 40;
      const side = (dx, dy, col) =>
        wood([[fx - 1 + dx, ry(fx - 1) + dy], [fx + 2 + dx, 38 + dy]], 3.8, col) + wood([[bx + dx, ry(bx) + dy], [bx - 0.6 + dx, 38 + dy]], 3.8, col) +
        wood([[fx + 0.6 + dx, 16 + dy], [bx - 0.3 + dx, 16 + dy]], 2.4, col) + wood(rocker(dx, dy), 4.2, col) +
        wood([[fx + 2 + dx, 40 + dy], [fx + 2.6 + dx, 58 + dy]], 3, col) + wood([[7 + dx, 58.5 + dy], [24 + dx, 60.6 + dy], [37 + dx, 61.4 + dy]], 3.8, col);
      let s = `<ellipse cx="0" cy=".2" rx="12" ry="1.3" fill="${c.shadow}" opacity=".3"/>`;
      s += side(4, 3, c.wood);
      s += wood([[41.4, 37], [49.6, 95]], 4.4, c.woodL) + wood([[33.6, 41], [41, 93]], 3, c.woodL);
      for (const t of [0.27, 0.52, 0.77]) s += wood([[33.6 + 8 * t, 41], [41 + 8.6 * t, 94]], 1.8, c.woodL);
      s += wood([[37.5, 95.4], [45, 97.4], [52.5, 98]], 5.6, c.woodL);
      s += `<path d="M${X(39.5)},${Y(97)} L${X(50.5)},${Y(98.8)}" stroke="${c.woodTop}" stroke-width="${f(1.6 * k)}" stroke-linecap="round"/>`;
      s += wood([[fx - 1, ry(fx - 1)], [fx + 2, 38]], 4.2, c.woodL) + wood([[bx, ry(bx)], [bx - 0.6, 38]], 4.2, c.woodL);
      s += wood([[fx + 0.6, 16], [bx - 0.3, 16]], 2.6, c.woodL);
      s += `<path d="${pts([[7, 35.4], [43, 35.4], [43, 40.6], [7, 40.6]])} Z" fill="${c.woodL}" stroke="${c.line}" stroke-width="${f(ow * .8)}" stroke-linejoin="round"/>`;
      s += `<path d="M${X(9)},${Y(37.6)} H${X(41)}" stroke="${c.woodTop}" stroke-width="${f(1.2 * k)}" stroke-linecap="round"/>`;
      s += `<path d="M${X(9)},${Y(40.6)} C${X(8)},${Y(47.4)} ${X(12)},${Y(48)} ${X(22)},${Y(47.8)} C${X(32)},${Y(48)} ${X(36)},${Y(47.8)} ${X(36.8)},${Y(40.6)} Z" fill="${c.cushion}" stroke="${c.line}" stroke-width="${f(ow * .8)}" stroke-linejoin="round"/>` +
        `<path d="M${X(21)},${Y(44.4)} l${f(2.2 * k)},0" stroke="${c.cushionD}" stroke-width="${f(1.6 * k)}" stroke-linecap="round"/>`;
      s += wood(rocker(0, 0), 4.6, c.woodL);
      s += `<path d="${pts(rocker(0, 0.9).slice(2, -3))}" fill="none" stroke="${c.woodTop}" stroke-width="${f(1.2 * k)}" stroke-linecap="round"/>`;
      s += wood([[fx + 2, 40], [fx + 2.6, 58]], 3.2, c.woodL);
      s += wood([[6.5, 58.5], [24, 60.6], [36.6, 61.4]], 4.2, c.woodL);
      s += `<circle cx="${X(6.5)}" cy="${Y(58.5)}" r="${f(2.6 * k * 1.2)}" fill="${c.woodL}" stroke="${c.line}" stroke-width="${f(ow * .7)}"/>`;
      return s;
    },
  });

  // the attic's floor bits are drawn at board size round a base point; sew() scales one up into the box and keeps
  // its outline near the house weight
  const sew = (c, q, dx, art) => `<g transform="translate(${dx} 0) scale(${q})" stroke-linejoin="round" stroke-linecap="round">${art}</g>`;
  const sh = (c, rx, ry = 2.6) => `<ellipse cx="0" cy="0" rx="${rx}" ry="${ry}" fill="${c.shadow}" opacity=".3"/>`;

  // ---------- sewing-basket: stuffy-sort/js/attic.js rugArt() (the wicker sewing basket on the rug) ----------
  H.add("sewing-basket", {
    variants: 1, line: 1.6, pal: ATTIC,
    about: "a wicker sewing basket holding two balls of yarn and a brass-capped knitting needle, a strand of yarn trailing out",
    source: "stuffy-sort/js/attic.js rugArt(), the sewing basket (2026-12-31), scaled into the box",
    draw(v, k) {
      const c = k.c, q = 1.12, w = (n) => f(n / q * 1.05);
      return sew(c, q, -5, sh(c, 18) + `<path d="M15,-9 C24,-6 21,1 30,0" fill="none" stroke="${c.line}" stroke-width="${w(3)}"/><path d="M15,-9 C24,-6 21,1 30,0" fill="none" stroke="${c.strand}" stroke-width="${w(1.4)}"/>` +
        `<path d="M2,-17 L13,-31" stroke="${c.line}" stroke-width="${w(3)}"/><path d="M2,-17 L13,-31" stroke="${c.brassL}" stroke-width="${w(1.4)}"/><circle cx="13.4" cy="-31.6" r="2.2" fill="${c.brass}" stroke="${c.line}" stroke-width="${w(1)}"/>` +
        `<circle cx="-6" cy="-17" r="7.4" fill="${c.yarn1}" stroke="${c.line}" stroke-width="${w(1.5)}"/><path d="M-11,-19 Q-6,-14 -1,-21 M-10,-13 Q-5,-17 -2,-12" fill="none" stroke="${c.yarn1D}" stroke-width="${w(1)}"/>` +
        `<circle cx="6" cy="-16" r="6.2" fill="${c.yarn2}" stroke="${c.line}" stroke-width="${w(1.5)}"/><path d="M2,-18 Q6,-13 10,-18" fill="none" stroke="${c.yarn2D}" stroke-width="${w(1)}"/>` +
        `<path d="M-16,-12 L-13,-1 Q0,2 13,-1 L16,-12 Z" fill="${c.wicker}" stroke="${c.line}" stroke-width="${w(1.6)}"/>` +
        `<path d="M-10,-10 V-2 M-4,-10 V-1 M2,-10 V-1 M8,-10 V-2 M-14,-6 H14" stroke="${c.wickerD}" stroke-width="${w(1)}"/>` +
        `<ellipse cx="0" cy="-12" rx="17" ry="3.6" fill="${c.wickerRim}" stroke="${c.line}" stroke-width="${w(1.5)}"/>`);
    },
  });

  // ---------- spool: stuffy-sort/js/attic.js rugArt() (the wooden spool of thread lying on its side) ----------
  H.add("spool", {
    variants: 1, line: 1.6, pal: ATTIC,
    about: "a wooden spool of rust thread lying on its side, with a loose thread end",
    source: "stuffy-sort/js/attic.js rugArt(), the spool (2026-12-31), scaled into the box",
    draw(v, k) {
      const c = k.c, q = 1.9, w = (n) => f(n / q * 1.15);
      return sew(c, q, -3, sh(c, 9, 1.4) + `<path d="M7,-6 q6,1 9,4" fill="none" stroke="${c.thread}" stroke-width="${w(1.3)}"/>` +
        `<rect x="-6" y="-12" width="12" height="9" fill="${c.thread}" stroke="${c.line}" stroke-width="${w(1.4)}"/><path d="M-6,-9.6 H6 M-6,-6.6 H6" stroke="${c.threadD}" stroke-width="${w(.9)}"/>` +
        `<rect x="-8.5" y="-14" width="3.2" height="13.4" rx="1.4" fill="${c.spool}" stroke="${c.line}" stroke-width="${w(1.4)}"/><rect x="5.3" y="-14" width="3.2" height="13.4" rx="1.4" fill="${c.spool}" stroke="${c.line}" stroke-width="${w(1.4)}"/>`);
    },
  });

  // ---------- pincushion: stuffy-sort/js/attic.js rugArt() (the tomato pincushion with two pins) ----------
  H.add("pincushion", {
    variants: 1, line: 1.6, pal: ATTIC,
    about: "a tomato pincushion with a leafy top, its seams and two pins stuck in it (a brass head and a lilac one)",
    source: "stuffy-sort/js/attic.js rugArt(), the pincushion (2026-12-31), scaled into the box",
    draw(v, k) {
      const c = k.c, q = 1.7, w = (n) => f(n / q * 1.1);
      return sew(c, q, 0, sh(c, 10, 1.8) + `<path d="M-3,-11 L-7,-20 M4,-11 L8,-19" stroke="${c.line}" stroke-width="${w(2.2)}"/><path d="M-3,-11 L-7,-20 M4,-11 L8,-19" stroke="${c.pin}" stroke-width="${w(.9)}"/>` +
        `<circle cx="-7.2" cy="-20.4" r="2" fill="${c.brass}" stroke="${c.line}" stroke-width="${w(1)}"/><circle cx="8.2" cy="-19.4" r="2" fill="${c.pinHead}" stroke="${c.line}" stroke-width="${w(1)}"/>` +
        `<ellipse cx="0" cy="-7" rx="10" ry="7" fill="${c.tomato}" stroke="${c.line}" stroke-width="${w(1.6)}"/><path d="M-4,-13 Q-6,-7 -4,-1 M4,-13 Q6,-7 4,-1 M0,-14 V0" fill="none" stroke="${c.tomatoD}" stroke-width="${w(1.1)}"/>` +
        `<path d="M-3,-13.6 L0,-12 L3,-13.6 L1.4,-15.6 L-1.4,-15.6 Z" fill="${c.leaf}" stroke="${c.line}" stroke-width="${w(1)}"/>`);
    },
  });
})();
