// Toot Toot Rally: the world for Around the Town (js/track-town.js), a lap of the arcade's own town (update 2).
// Every building is the town's OWN drawing (../arcade/js/town-art.js), drawn big at one shared scale (1 town unit = 70
// road units), dressed by the town's OWN seasons (../arcade/js/town-season.js): the track follows the town's season and
// time of day exactly like the town map does (the device's date and clock; test with ?season=winter&time=night).
// Winter: snow on the ground, snow caps on every building, bare snowy trees, Christmas lights, a frozen moat, snowfall.
// Spring: fresh green, blossom trees, tulips, petals (and the town's own rain, about 1 in 3). Summer: deep green,
// sunflowers, dandelion fluff (fireflies at night). Autumn: orange trees, pumpkins and leaf piles, falling leaves.
// Night: the town's navy sky with its moon and stars (and a shooting star now and then), every window lit warm yellow.
// How: the town's drawings and season code run against a stand-in window (as js/tieins.js does for the other games);
// one hidden "probe" town picture holds every building, tree and prop this track uses plus a swatch of every ground
// colour, TOWN_SEASON.apply() dresses it the town's way, and each piece is cut out and baked. So the colours, snow caps,
// lit windows and season trees are the town's own, not copies.
// The set pieces: the Speedway's grandstand straight, the lighthouse bend, the level crossing (the toy train), cottage
// lane, the Book Nook corner, the fairground S, a lap of the clock tower (live clock), up Castle Avenue to the ROUND
// MOAT, over the wooden plank DRAWBRIDGE and through the castle gate (the town castle with its middle wall widened),
// across the courtyard and out the back gate, the windmill ridge (sails turning), the bakery S, under the railway
// bridge by the station (the train rumbling over), and the seafront promenade (museum, pier, sailboats) home.
// House look: flat fills, the one #7a4e32 outline, no gradients, glow or blur.
window.TOWNRUN = (() => {
  "use strict";
  const A = window.ART, O = A.O;
  const lerp = (a, b, p) => a + (b - a) * p;
  const mod = (v, m) => ((v % m) + m) % m;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const K = 70;                    // world units per town unit: every town building at the same scale
  const NS = "http://www.w3.org/2000/svg";
  const INK = "#7a4e32", S2 = `stroke="${INK}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`,
    S15 = `stroke="${INK}" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"`;

  // ---------- the town's own drawings and seasons, read from the arcade's files ----------
  const FILES = ["../house/js/trees.js", "../house/js/props.js", "../arcade/js/town-art.js", "../arcade/js/town-season.js"];
  const TW = { win: null, ok: false, items: {}, col: {}, sky: null, state: { season: "summer", time: "day", night: false, rain: false, winter: false }, imgs: {} };

  // the castle gate: the town castle (castleV(0)) with only its middle wall (the keep) widened so its arched gate is
  // the road's width. Same parts and colours: the top tower with the coral flag, the crenellated keep, two side towers
  // with teal cones and yellow flags, arrow slits, brick dashes, the dark arch (now open, the portcullis up).
  const STONE = "#efe6d8", TOWER = "#e6dccb", TEAL = "#7cc9c0", YEL = "#ffe08a", CORAL = "#f08a7a", SOFT = "#9a6e50", WOOD = "#c99560", BRICK = "#d2c6b2", CREAM = "#fffdf8";
  const flagSvg = (x, y, fill, h = 12) => `<path d="M${x},${y} V${y - h}" ${S2}/><path d="M${x},${y - h} L${x + 9},${y - h + 3} L${x},${y - h + 6.5}Z" fill="${fill}" ${S15}/>`;
  const cren = (x, y, w, f) => { let o = ""; const n = Math.round(w / 7.4), cw = w / (n * 2 - 1); for (let i = 0; i < n; i++) o += `<rect x="${(x + i * cw * 2).toFixed(2)}" y="${y - 6}" width="${cw.toFixed(2)}" height="7" fill="${f}" ${S15}/>`; return o; };
  const GW = 46, GH = 40, KW = 70;   // the gate's arch width and height (town units), the keep's width
  const archD = (gw, gh) => `M${-gw / 2},0 V${-gh + gw / 2} A${gw / 2},${gw / 2} 0 0 1 ${gw / 2},${-gh + gw / 2} V0`;
  function gateSvg() {
    const arch = archD(GW, GH);
    return `<rect x="-12" y="-104" width="24" height="40" fill="${STONE}" ${S2}/>${cren(-14, -104, 28, STONE)}${flagSvg(0, -110, CORAL, 14)}
      <rect x="-3.5" y="-92" width="7" height="12" rx="3.5" fill="${SOFT}" ${S15}/>
      <path d="M${-KW / 2},0 V-66 H${KW / 2} V0 Z ${arch} Z" fill="${STONE}" fill-rule="evenodd"/><path d="M${-KW / 2},0 V-66 H${KW / 2} V0 M${-KW / 2},0 H${-GW / 2} M${GW / 2},0 H${KW / 2}" fill="none" ${S2}/>${cren(-KW / 2 - 2, -66, KW + 4, STONE)}
      <path d="${arch}" fill="none" stroke="${BRICK}" stroke-width="5"/><path d="${arch}" fill="none" ${S2}/>
      <path class="tw-portcullis" d="M${-GW / 2 + 3},${-GH + GW / 2 - 2} A${GW / 2 - 3},${GW / 2 - 3} 0 0 1 ${GW / 2 - 3},${-GH + GW / 2 - 2}" fill="none" stroke="${SOFT}" stroke-width="3.2" stroke-dasharray="1.6 4.2"/>
      <path d="M-30,-52 h8 M20,-58 h8 M-31,-30 h6 M26,-36 h6 M-28,-14 h6 M24,-10 h6" stroke="${BRICK}" stroke-width="2" stroke-linecap="round"/>
      ${[-1, 1].map((sd) => { const x = sd * 50; return `<rect x="${x - 14}" y="-76" width="28" height="76" fill="${TOWER}" ${S2}/><path d="M${x - 18},-76 L${x},-112 L${x + 18},-76Z" fill="${TEAL}" ${S2}/>${flagSvg(x, -112, YEL, 11)}<rect x="${x - 3.5}" y="-60" width="7" height="12" rx="3.5" fill="${SOFT}" ${S15}/><rect x="${x - 3.5}" y="-30" width="7" height="12" rx="3.5" fill="${SOFT}" ${S15}/>`; }).join("")}`;
  }
  // the back gate out of the courtyard: the same keep wall and arch, lower, with two little turrets
  function backGateSvg() {
    const arch = archD(GW, GH), W2 = 104;
    return `<path d="M${-W2 / 2},0 V-52 H${W2 / 2} V0 Z ${arch} Z" fill="${STONE}" fill-rule="evenodd"/><path d="M${-W2 / 2},0 V-52 H${W2 / 2} V0 M${-W2 / 2},0 H${-GW / 2} M${GW / 2},0 H${W2 / 2}" fill="none" ${S2}/>${cren(-W2 / 2 - 2, -52, W2 + 4, STONE)}
      <path d="${arch}" fill="none" stroke="${BRICK}" stroke-width="5"/><path d="${arch}" fill="none" ${S2}/>
      <path d="M-44,-40 h8 M36,-44 h8 M-46,-20 h6 M40,-24 h6" stroke="${BRICK}" stroke-width="2" stroke-linecap="round"/>
      ${[-1, 1].map((sd) => { const x = sd * 46; return `<rect x="${x - 9}" y="-66" width="18" height="66" fill="${TOWER}" ${S2}/><path d="M${x - 12},-66 L${x},-90 L${x + 12},-66Z" fill="${TEAL}" ${S2}/>${flagSvg(x, -90, CORAL, 10)}<rect x="${x - 3}" y="-50" width="6" height="10" rx="3" fill="${SOFT}" ${S15}/>`; }).join("")}`;
  }
  // the railway bridge over the road by the station: a stone span with the town's rails on top (the train runs live)
  function railBridgeSvg() {
    const W2 = 54;
    return `<path d="M-80,0 V-40 H80 V0 H${W2 / 2} V-22 A${W2 / 2},12 0 0 0 ${-W2 / 2},-22 V0Z" fill="${STONE}" ${S2}/>
      <path d="M-70,-30 h8 M-60,-14 h8 M54,-26 h8 M62,-10 h8 M-12,-34 h7 M8,-31 h7" stroke="${BRICK}" stroke-width="2" stroke-linecap="round"/>
      <rect x="-82" y="-46" width="164" height="7" fill="${WOOD}" ${S2}/>
      ${Array.from({ length: 16 }, (_, i) => `<path d="M${-76 + i * 10},-46 v7" stroke="${INK}" stroke-width="1.2"/>`).join("")}
      <path d="M-82,-46 H82" ${S2}/>`;
  }
  // a building up on its own grassy hill (the town's hill green, one brown outline)
  const onHill = (inner, w) => { const H = 30, hw = w / 2 + 18; return `<path d="M${-hw + 1},${H} Q${-hw * 0.6},0 0,-2 Q${hw * 0.6},0 ${hw - 1},${H}Z" fill="#b4dfa0" ${S2}/>${inner}`; };
  // the town lamp post: a green post, a little lantern with glass panes (the town's season lights the panes at night)
  const lampSvg = () => `<rect x="-1.2" y="-30" width="2.4" height="30" fill="#6e9a52" ${S15}/><rect x="-3.2" y="-2.6" width="6.4" height="2.6" rx="1" fill="#6e9a52" ${S15}/><path d="M-4.6,-30 h9.2 l-1.6,-9 h-6Z" fill="#cfeaf7" ${S15}/><path d="M0,-30 v-9" stroke="${INK}" stroke-width="1"/><path d="M-5.6,-39 h11.2 l-5.6,-4.4Z" fill="#6e9a52" ${S15}/><circle cx="0" cy="-45" r="1.4" fill="#6e9a52" ${S15}/>`;
  // the level crossing's signal: a crossbuck, two lamps on a bar (lit in special()), a little bell
  const xsigSvg = () => `<rect x="-1.4" y="-44" width="2.8" height="44" fill="#fffaf3" ${S15}/>` +
    `<g transform="translate(0 -40)"><rect x="-12" y="-2" width="24" height="4" rx="1" transform="rotate(32)" fill="#fffaf3" ${S15}/><rect x="-12" y="-2" width="24" height="4" rx="1" transform="rotate(-32)" fill="#fffaf3" ${S15}/>` +
    `<path d="M-8.4,-2.6 l3,2 M3,-1 l4.4,2.2" stroke="#e8574a" stroke-width="1.4" stroke-linecap="round"/></g>` +
    `<rect x="-11" y="-30" width="22" height="3" fill="#4a4a48" ${S15}/><circle cx="-7.5" cy="-24" r="3.6" fill="#8a3b34" ${S15}/><circle cx="7.5" cy="-24" r="3.6" fill="#8a3b34" ${S15}/>` +
    `<path d="M-2.2,-13 q2.2,-4.4 4.4,0Z" fill="#f2c14e" ${S15}/>`;
  // the promenade's railing post and the pier's posts are drawn in code (fence kit); a bench by the sea
  const benchSvg = () => `<rect x="-11" y="-8" width="22" height="2.6" rx="1" fill="${WOOD}" ${S15}/><rect x="-11" y="-14" width="22" height="2.6" rx="1" fill="${WOOD}" ${S15}/><path d="M-8.5,-5.4 V0 M8.5,-5.4 V0 M-8.5,-11.4 V-8 M8.5,-11.4 V-8" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>`;

  // every piece this track uses: key -> what goes in the probe. b/v: the town's building marks (data-b, data-v) so its
  // season code dresses it as a building (snow caps, lit windows, Christmas lights). cut: where the ground is.
  function pieces(T) {
    const v = (p) => T.version(p), tr = TW.win.HOUSE_TREES, hk = TW.win.TOWN_SEASON && TW.win.TOWN_SEASON.hooks, P = TW.win.HOUSE_PROPS;
    const treeSvg = (kind, look) => (hk && hk.tree ? hk.tree(kind, 0, 0, 1, look, { simple: true }) : "") || (tr ? tr.svg(kind, 0, 0, 1, look, { simple: true }) : "");
    const prop = (name, size, variant) => (P && P.info && P.info(name) ? P.svg(name, { x: 0, y: 0, size, variant }) : "");
    const L = {
      twgate: { svg: gateSvg(), b: "castle", v: "castle" },
      twback: { svg: backGateSvg(), b: "castle", v: "castle" },
      twrail: { svg: railBridgeSvg(), b: "station", v: "bridge" },
      twobs: { svg: onHill(v("observatory").draw({}), 96), b: "observatory", v: v("observatory").id, full: true },
      twmill: { svg: onHill(v("windmill").draw({}), 104), b: "windmill", v: v("windmill").id, sails: true, full: true },
      twbook: { svg: v("booknook").draw({}), b: "booknook", v: v("booknook").id },
      twbakery: { svg: v("bakery").draw({}), b: "bakery", v: v("bakery").id },
      twclock: { svg: v("clock").draw({}), b: "clock", v: v("clock").id, face: true },
      twcottage: { svg: v("cottage").draw({}), b: "cottage", v: v("cottage").id },
      twfair: { svg: v("fair").draw({}), b: "fair", v: v("fair").id },
      twstation: { svg: v("station").draw({}), b: "station", v: v("station").id },
      twmuseum: { svg: v("museum").draw({}), b: "museum", v: v("museum").id },
      twspeed: { svg: v("speedway").draw({ move: false }), b: "speedway", v: v("speedway").id, full: true },
      twlight: { svg: v("harbour").draw({}), b: "harbour", v: v("harbour").id, full: true },
      twlamp: { svg: lampSvg(), b: "lamp", v: "lamp" },
      twxsig: { svg: xsigSvg() },
      twbench: { svg: benchSvg() },
      // the town's own trees (house/js/trees.js, the map's plain style), each season's look from the town's season code
      twoak0: { svg: treeSvg("oak", 0.1) }, twoak1: { svg: treeSvg("oak", 0.55) }, twapple: { svg: treeSvg("apple", 0.3) },
      twbirch: { svg: treeSvg("birch", 0.8) }, twpine: { svg: treeSvg("pine", 0.4) }, twpine1: { svg: treeSvg("pine", 0.9) },
      twpoplar: { svg: treeSvg("poplar", 0.2) }, twshrub: Object.assign({ svg: treeSvg("shrub", 0.6) || treeSvg("oak", 0.6) }, TW.state.winter ? { b: "shrub", v: "shrub" } : {}),
    };
    // the season's own little things by the road (the town's props: house/js/props.js), as on the town map
    const S = TW.state.season;
    const flowers = S === "spring" ? [["tulips", 22, 0], ["tulips", 19, 1], ["tulips", 20, 2]]
      : S === "summer" ? [["sunflower", 24, 0], ["wildflowers", 16, 0], ["wildflowers", 16, 1], ["wildflowers", 14, 2]]
        : S === "autumn" ? [["pumpkin", 21, 0], ["pumpkin", 15, 1], ["leaf-pile", 26, 0]]
          : [["snowman", 46, 0]];
    flowers.forEach(([n, size, vv], i) => { const s = prop(n, size, vv); if (s) L["twfl" + i] = { svg: s, prop: n }; });
    return L;
  }

  // run one of the town's files against the stand-in window (it puts what it makes there)
  // (the house files also name their own global, HOUSE_PROPS / HOUSE_TREES, so those get a stand-in of their own)
  const run = (src, win) => { if (src) new Function("window", "var HOUSE_PROPS = window.HOUSE_PROPS, HOUSE_TREES = window.HOUSE_TREES;\n" + src.replace(/window\.(HOUSE_PROPS|HOUSE_TREES) = /g, "window.$1 = $1 = "))(win); };
  // A swatch of every colour this world paints with: the town's season code recolours it with everything else
  const SWATCH = ["#c5e6a6", "#b9c3cc", "#cc6648", "#d6e2ee", "#e2b646", "#e8904a", "#fbfaf4", "#ffd3de", "#bde4a3", "#f2e3c3", "#dceaf2", "#e6f0f5", "#f7fbfd", "#c48e58", "#e7d2a8", "#c9a27a", "#f08a7a", "#a9d98c", "#b4dfa0", "#b9e3a0", "#97c97b", "#f6e7c6", "#dcc79c", "#e9dcc4", "#e2d3b9", "#f0574a", "#fffaf3",
    "#a8dcf0", "#8fcfe8", "#f6e3b4", "#efe6d8", "#e6dccb", "#d2c6b2", "#c99560", "#a9784e", "#ebc690", "#7a4e32", "#fffdf8", "#4fa86a", "#62c07c",
    "#93dca0", "#9ad58f", "#6e9a52", "#e8574a", "#4a4a48", "#cfeaf7", "#dff0fb", "#bfe7e4", "#9a6e50", "#f2c14e", "#ffe08a", "#d9efae", "#7cc9c0"];
  // read a dressed piece's live drawing: its box (in town units), its words (drawn later on the canvas, with the
  // page's own font), and a few anchors the live overlays need (the windmill's hub, the clock's face)
  function cutOut(g, it) {
    const bb = g.getBBox(), pad = 3;
    const x0 = Math.floor(bb.x - pad), x1 = Math.ceil(bb.x + bb.width + pad), y0 = Math.floor(bb.y - pad);
    let y1 = it.full ? Math.ceil(bb.y + bb.height + 1) : 1.2;
    if (it.prop || !it.b) y1 = Math.ceil(bb.y + bb.height + 0.6);
    const half = Math.max(-x0, x1);   // centred on the piece's own 0 (its door, its trunk), so it stands where it's put
    const box = [-half, y0, half * 2, y1 - y0];
    const texts = [];
    g.querySelectorAll("text").forEach((t) => {
      const m = t.getCTM(), gm = g.getCTM().inverse().multiply(m), x = +t.getAttribute("x") || 0, y = +t.getAttribute("y") || 0;
      texts.push({ x: gm.a * x + gm.c * y + gm.e, y: gm.b * x + gm.d * y + gm.f, k: Math.hypot(gm.a, gm.b), s: t.textContent, size: +t.getAttribute("font-size") || 10,
        weight: t.getAttribute("font-weight") || "700", fill: t.getAttribute("fill") || INK, stroke: t.getAttribute("stroke"), sw: +t.getAttribute("stroke-width") || 0, anchor: t.getAttribute("text-anchor") || "start" });
      t.remove();
    });
    return { box, texts };
  }
  async function prepare() {
    const src = await Promise.all(FILES.map((u) => fetch(u).then((r) => (r.ok ? r.text() : "")).catch(() => "")));
    if (!src[2] || !src[3]) return;
    const win = {}; TW.win = win;
    try { run(src[0], win); run(src[1], win); run(src[2], win); run(src[3], win); } catch (e) { TW.err = String(e && e.stack || e); return; }
    const T = win.TOWN_ART, SE = win.TOWN_SEASON; if (!T || !SE) return;
    TW.state = SE.state;
    // the probe: a little town picture (the phone town's frame and sky), every piece far off to the right where the
    // season's decorations, sky bands and falling things (all inside the phone town's 390 x 652) never reach
    const L = pieces(T), keys = Object.keys(L);
    const host = document.createElement("div");
    host.style.cssText = "position:absolute;left:-30000px;top:0;width:10px;height:10px;overflow:hidden;visibility:hidden;pointer-events:none";
    let html = `<svg xmlns="${NS}" viewBox="0 0 390 652" width="390" height="652"><rect x="0" y="0" width="390" height="140" fill="#dff0fb"/>`;
    keys.forEach((k, i) => {
      const it = L[k], x = 4000 + (i % 8) * 400, y = 1000 + Math.floor(i / 8) * 400;
      const inner = it.b ? `<g data-b="${it.b}" data-v="${it.v}">${it.svg}</g>` : it.svg;
      html += `<g class="tw-item" data-k="${k}" transform="translate(${x} ${y})">${inner}</g>`;
    });
    html += `<g class="tw-swatch" transform="translate(9000 9000)">${SWATCH.map((c, i) => `<rect data-c="${c}" x="${i * 4}" y="0" width="3" height="3" fill="${c}"/>`).join("")}</g>`;
    // a dark-sky test patch for the moon and stars, and a spot to read the dusk/dawn sun from: sky() draws them itself
    host.innerHTML = html + "</svg>";
    document.body.appendChild(host);
    const svg = host.firstChild;
    try {
      // the windmill's sails turn live: lift them out before dressing (and keep where their hub is)
      const mill = svg.querySelector('[data-k="twmill"] [data-b]');
      if (mill) { const sl = [...mill.querySelectorAll("g[transform]")].find((g) => /rotate\(/.test(g.getAttribute("transform")) && g.querySelectorAll("rect").length >= 4); if (sl) { TW.sailsSvg = sl.outerHTML; TW.sailsAt = (sl.getAttribute("transform").match(/translate\(([-\d.]+)[ ,]+([-\d.]+)\)/) || [0, 0, -54]).slice(1).map(Number); sl.remove(); } }
      // the clock tower's hands run live: hide the drawn hands (the face stays)
      const clk = svg.querySelector('[data-k="twclock"] [data-b]');
      if (clk) { const face = [...clk.querySelectorAll("circle")].find((c) => +c.getAttribute("r") > 8); if (face) TW.faceAt = [+face.getAttribute("cx"), +face.getAttribute("cy"), +face.getAttribute("r")];
        [...clk.querySelectorAll("path")].forEach((p) => { const d = p.getAttribute("d") || ""; if (/^M0,-54 V-60/.test(d)) p.remove(); }); [...clk.querySelectorAll("circle")].forEach((c) => { if (+c.getAttribute("r") < 2 && c.getAttribute("cy") === "-54") c.remove(); }); }
      SE.apply(svg, "phone");
      // no lighthouse beam on the track (it points down into the ground here); no shooting stars from this picture
      svg.querySelectorAll(".sn-beam").forEach((b) => { const p = b.parentNode; if (p) p.remove(); });
      // the colours: every swatch as the town's season code left it
      svg.querySelectorAll(".tw-swatch rect").forEach((r) => { TW.col[r.getAttribute("data-c")] = r.getAttribute("fill"); });
      // the sky as the town's season code drew it: the sky rect's colour, then the bands, sun, moon and stars over it
      const sr = svg.querySelector("rect"), sg = sr.nextElementSibling, sky = { top: sr.getAttribute("fill"), bands: [], sun: null, moon: false, stars: false, cloud: null };
      if (sg && sg.tagName === "g" && !sg.classList.contains("tw-item")) {
        sg.querySelectorAll(":scope > path").forEach((p) => { const d = p.getAttribute("d") || ""; if (/ V\d/.test(d) && /^M0,/.test(d)) sky.bands.push(p.getAttribute("fill")); else if (/scale/.test(p.getAttribute("transform") || "") && p.getAttribute("fill") !== "#ffe9a8") sky.cloud = [p.getAttribute("fill"), p.getAttribute("stroke")]; else if (p.getAttribute("fill") === "#ffe9a8") sky.stars = true; });
        const c = sg.querySelectorAll(":scope > circle"); if (c.length >= 2) sky.sun = c[1].getAttribute("fill");
        if (sg.querySelector(":scope > g")) sky.moon = true;
      }
      { const St = SE.state, dark = !!St.night;   // what's in the sky follows the town's own rules (town-season.js sky()): moon and stars at night, the low sun at dusk and dawn, none of them under rain
        sky.moon = dark && !St.rain; sky.stars = dark && !St.rain; sky.sun = St.rain || dark ? null : St.time === "dusk" ? "#ffc070" : St.time === "dawn" ? "#ffe09a" : null; }
      TW.sky = sky;
      // each piece, cut out with its dressing (snow caps sit just before it in its own group)
      for (const k of keys) {
        const g = svg.querySelector(`[data-k="${k}"]`); if (!g) continue;
        const it = L[k], c = cutOut(g, it);
        if (c.box[2] <= 0 || c.box[3] <= 0) continue;
        TW.items[k] = { box: c.box, texts: c.texts, svg: `<svg xmlns="${NS}" viewBox="${c.box.join(" ")}" width="${c.box[2]}" height="${c.box[3]}">${g.innerHTML}</svg>` };
      }
      if (TW.sailsSvg) {   // the sails, tinted for the time of day like everything else (a second little probe)
        const s2 = document.createElement("div"); s2.style.cssText = host.style.cssText;
        s2.innerHTML = `<svg xmlns="${NS}" viewBox="0 0 390 652" width="390" height="652"><rect x="0" y="0" width="390" height="140" fill="#dff0fb"/><g data-b="windmill" data-v="sails" transform="translate(5000 1000)"><g transform="translate(0 0)">${TW.sailsSvg.replace(/translate\([^)]*\)\s*/, "")}</g></g></svg>`;
        document.body.appendChild(s2);
        const sv = s2.firstChild; SE.apply(sv, "phone");
        const sg2 = sv.querySelector('[data-v="sails"]');
        sg2.querySelectorAll(".sn-cap").forEach((e) => e.remove());   // turning sails wear no snow
        sg2.querySelectorAll(".sn-keep").forEach((e) => e.remove());
        TW.items.twsails = { box: [-42, -42, 84, 84], texts: [], svg: `<svg xmlns="${NS}" viewBox="-42 -42 84 84" width="84" height="84">${sg2.firstElementChild.innerHTML}</svg>` };
        s2.remove();
      }
      // the far-off things in the town's sky (the blimp), and the town's sailboat for the harbour: from the town map itself
      try {
        const map = new DOMParser().parseFromString(T.draw("phone", { still: true }), "image/svg+xml");
        const bl = map.querySelector(".mv-float"), bt = map.querySelector(".mv-bob");
        TW.extra = { blimp: bl ? bl.innerHTML : "", boat: bt ? bt.innerHTML : "" };
      } catch (e) { TW.extra = {}; }
    } finally { host.remove(); }
    // the boat and blimp: dressed by a little probe of their own (tinted for the time of day, snow-free)
    if (TW.extra && (TW.extra.boat || TW.extra.blimp)) {
      const s3 = document.createElement("div"); s3.style.cssText = "position:absolute;left:-30000px;top:0;visibility:hidden";
      s3.innerHTML = `<svg xmlns="${NS}" viewBox="0 0 390 652" width="390" height="652"><rect x="0" y="0" width="390" height="140" fill="#dff0fb"/><g class="tw-item" data-k="twboat" transform="translate(5000 1000)">${TW.extra.boat}</g><g class="tw-item" data-k="twblimp" transform="translate(5400 1000)">${TW.extra.blimp}</g></svg>`;
      document.body.appendChild(s3);
      try {
        SE.apply(s3.firstChild, "phone");
        for (const k of ["twboat", "twblimp"]) {
          const g = s3.querySelector(`[data-k="${k}"]`); if (!g || !g.firstElementChild) continue;
          const bb = g.getBBox(); if (!bb.width) continue;
          const x0 = Math.floor(bb.x - 3), x1 = Math.ceil(bb.x + bb.width + 3), y0 = Math.floor(bb.y - 3), y1 = Math.ceil(bb.y + bb.height + (k === "twboat" ? 0.5 : 3));
          TW.items[k] = { box: [x0, y0, x1 - x0, y1 - y0], texts: [], svg: `<svg xmlns="${NS}" viewBox="${x0} ${y0} ${x1 - x0} ${y1 - y0}" width="${x1 - x0}" height="${y1 - y0}">${g.innerHTML}</svg>` };
        }
      } finally { s3.remove(); }
    }
    // every piece as an image (vector: drawn sharp at any size when it bakes)
    await Promise.all(Object.keys(TW.items).map((k) => new Promise((ok) => {
      const im = new Image(); im.onload = () => { TW.imgs[k] = im; ok(); }; im.onerror = () => ok();
      im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(TW.items[k].svg);
    })));
    TW.ok = true;
  }
  const READY = (document.readyState === "loading" ? new Promise((r) => document.addEventListener("DOMContentLoaded", r)) : Promise.resolve()).then(prepare).catch((e) => { TW.err = String(e && e.stack || e); });

  // a colour as the town's season and time of day make it (the swatch); colours not in it come back as they are
  const C = (c) => TW.col[c] || c;

  // ---------- the pictures: each piece baked from its image (vector, so sharp at any size), with its words ----------
  // px per town unit for each (the biggest side kept under 1800 px, see the checklist); WW: their width in the world
  const PPU = { twgate: 12, twback: 11, twrail: 10, twspeed: 11, twfair: 10, twcottage: 10, twmill: 10, twobs: 10, twsails: 12, twclock: 10, twlight: 11 };
  const SCALE = { twlamp: 0.8, twxsig: 1.0, twbench: 1.0, twshrub: 1.1, twblimp: 1 };
  const FL = [];   // the season's roadside props that baked (twfl0, twfl1...)
  let pending = [];
  function drawPiece(k, c) {
    const it = TW.items[k], im = TW.imgs[k], g = c.getContext("2d"), ppu = c.width / it.box[2];
    g.clearRect(0, 0, c.width, c.height);
    if (im) g.drawImage(im, 0, 0, c.width, c.height);
    for (const t of it.texts) {   // the sign words, in the page's own font (an svg picture can't use it)
      const fsz = t.size * t.k * ppu, x = (t.x - it.box[0]) * ppu, y = (t.y - it.box[1]) * ppu;
      g.font = `${t.weight} ${fsz}px Fredoka, Nunito, system-ui, sans-serif`; g.textAlign = t.anchor === "middle" ? "center" : t.anchor === "end" ? "right" : "left"; g.textBaseline = "alphabetic";
      if (t.stroke && t.sw) { g.lineJoin = "round"; g.lineWidth = t.sw * t.k * ppu; g.strokeStyle = t.stroke; g.strokeText(t.s, x, y); }
      g.fillStyle = t.fill; g.fillText(t.s, x, y);
    }
  }
  function refreshMips(m) { for (let i = 1; i < m.length; i++) { const g = m[i].getContext("2d"); g.clearRect(0, 0, m[i].width, m[i].height); g.imageSmoothingQuality = "high"; g.drawImage(m[i - 1], 0, 0, m[i].width, m[i].height); } }
  function bakePiece(k) {
    const it = TW.items[k]; if (!it) return null;
    let ppu = PPU[k] || 9; const big = Math.max(it.box[2], it.box[3]) * ppu; if (big > 1800) ppu *= 1800 / big;
    const c = A.mk(Math.max(2, Math.round(it.box[2] * ppu)), Math.max(2, Math.round(it.box[3] * ppu)));
    drawPiece(k, c);
    const m = A.mips(c);
    if (!TW.imgs[k]) pending.push([k, m]);
    return m;
  }
  let SPW = null;   // the game's pictures (kept for the live bits)
  function bakeAll(SP, WORLD_W) {
    SPW = SP; pending = []; FL.length = 0;
    palette();
    for (const k of Object.keys(TW.items)) {
      if (k === "twsails" || k === "twblimp") { SP[k] = bakePiece(k); continue; }
      const m = bakePiece(k); if (!m) continue;
      SP[k] = m; WORLD_W[k] = TW.items[k].box[2] * K * (SCALE[k] || (/^twfl/.test(k) ? 0.45 : 1));
      if (/^twfl\d/.test(k)) FL.push(k);
    }
    // stand-ins while the town's files are still on their way (or couldn't be read: offline before they were kept)
    if (!TW.items.twgate) { SP.twgate = A.mips(A.mk(4, 4)); WORLD_W.twgate = 10360; }
    WORLD_W.twcwall = 1400; WORLD_W.twrailing = 1150; WORLD_W.twchain = 400; WORLD_W.twbpost = 400; WORLD_W.twfl = 1400;
    sky = null;
  }
  async function warm(breathe) {
    await READY;
    if (TW.ok && SPW && !SPW.twback) { bakeAll(SPW, WWREF); kits(); return; }   // opened straight onto this track, before the town's files were read: bake it now
    if (!pending.length) return;
    for (const [k, m] of pending) { if (!TW.imgs[k]) continue; drawPiece(k, m[0]); refreshMips(m); if (breathe) await breathe(); }
    pending = [];
  }

  // ---------- the colours, as the town's season and time of day make them ----------
  const P = {};
  function palette() {
    const S = TW.state;
    P.grass = [C("#c5e6a6"), C("#b9e3a0")]; P.grassD = C("#a9d98c"); P.hillF = C("#b4dfa0"); P.hillM = C("#97c97b"); P.hillN = C("#a9d98c");   // (the town's own lawn greens: its seasons know them, snow and all)
    P.path = [C("#f6e7c6"), C("#efe0bf")]; P.pathLine = C("#dcc79c"); P.road = [C("#e9dcc4"), C("#e2d3b9")]; P.kerb = [C("#f0574a"), C("#fffaf3")]; P.paint = C("#fffaf3");
    P.ink = C(INK); P.soft = C("#9a6e50"); P.sand = C("#f6e3b4"); P.sea = [C("#a8dcf0"), C("#8fcfe8")]; P.stone = C("#efe6d8"); P.stoneD = C("#e6dccb"); P.brick = C("#d2c6b2");
    P.wood = C("#c99560"); P.woodD = C("#a9784e"); P.woodL = C("#ebc690"); P.cream = C("#fffdf8"); P.leaf = C("#62c07c"); P.leafD = C("#4fa86a"); P.leafL = C("#93dca0");
    P.post = C("#6e9a52"); P.red = C("#e8574a"); P.iron = C("#4a4a48"); P.gold = C("#f2c14e"); P.yel = C("#ffe08a"); P.teal = C("#7cc9c0");
    P.ice = [C("#dceaf2"), C("#e6f0f5")]; P.iceLine = C("#f7fbfd");
    if (S.season === "autumn" && S.time === "day") { P.grass = ["#d3dc9c", "#cdd795"]; P.hillN = "#c4cf8c"; }   // autumn: the verges go olive-gold with the hills
    if (S.time !== "day") P.path = [P.road[1], P.road[0]];   // the verge paths take the road's own tint after dark (no bright cream bands at night)
    P.winter = !!S.winter; P.night = !!S.night; P.dusk = S.time === "dusk"; P.dawn = S.time === "dawn"; P.rain = !!S.rain; P.season = S.season;
    P.lit = S.night || S.time === "dusk";
    // the ground's little things for the season: flowers, fallen leaves, snow drifts
    P.bits = S.season === "spring" ? [C("#ffd3de"), C("#fffaf3"), C("#ffe08a")] : S.season === "summer" ? [C("#ffe08a"), C("#fffaf3"), C("#a9d98c")]
      : S.season === "autumn" ? [C("#e8904a"), C("#cc6648"), C("#e2b646")] : [C("#fbfaf4"), C("#d6e2ee"), C("#fbfaf4")];
    P.sky = TW.sky || { top: "#dff0fb", bands: [], sun: null, moon: false, stars: false, cloud: null };
    P.haze = P.sky.bands.length ? P.sky.bands[P.sky.bands.length - 1] : P.sky.top;
  }
  palette();
  READY.then(() => { palette(); sky = null; });

  // ---------- the town's sky: flat bands, the town's clouds and blimp, the moon and stars, three rows of hills ----------
  let sky = null;
  const cloudPath = (g, k) => {   // the town cloud (town-art.js cloud()): one soft lozenge with a flat bottom
    g.beginPath();
    if (k) { g.moveTo(-24, 6); g.quadraticCurveTo(-29, 6, -28, 0); g.quadraticCurveTo(-27, -5, -20, -4); g.quadraticCurveTo(-16, -11, -6, -9); g.quadraticCurveTo(2, -15, 12, -8); g.quadraticCurveTo(24, -9, 25, 0); g.quadraticCurveTo(26, 6, 20, 6); }
    else { g.moveTo(-22, 6); g.quadraticCurveTo(-28, 6, -27, 0); g.quadraticCurveTo(-26, -6, -17, -5); g.quadraticCurveTo(-12, -14, 0, -11); g.quadraticCurveTo(10, -16, 16, -6); g.quadraticCurveTo(27, -7, 27, 1); g.quadraticCurveTo(27, 6, 21, 6); }
    g.closePath();
  };
  function bakeSky(W, H, horizon, DPR) {
    const w = Math.max(1000, Math.round(W * 1.3)), h = Math.round(H * 0.3);
    const top = P.sky.top, bands = P.sky.bands;
    // the sky itself: flat, the time of day's bands low down (each with a soft wavy top, as on the town map)
    const back = A.bake(W + 40, horizon + 40, (c) => {
      c.translate(20, 20); c.fillStyle = top; c.fillRect(-20, -20, W + 40, horizon + 40);
      const n = bands.length, step = horizon * 0.1;
      bands.forEach((col, i) => {
        const y0 = horizon - (n - i) * step - horizon * 0.04;
        c.beginPath(); c.moveTo(0, y0); for (let x = 0; x <= W + 40; x += 40) { c.quadraticCurveTo(x + 10, y0 - step * 0.12, x + 20, y0); c.quadraticCurveTo(x + 30, y0 + step * 0.12, x + 40, y0); }
        c.lineTo(W + 40, horizon + 40); c.lineTo(0, horizon + 40); c.closePath(); c.fillStyle = col; c.fill();
      });
    }, DPR);
    // the hills: three rows (far soft, near bold), the town's round trees (bare pines' snowy tips in winter) on the middle row
    const layer = (topF, fill, line, extra) => A.bake(w, h, (c) => {
      c.beginPath(); c.moveTo(0, h + 2); for (let x = 0; x <= w; x += 4) c.lineTo(x, topF(x)); c.lineTo(w, h + 2); c.closePath(); c.fillStyle = fill; c.fill();
      if (extra) extra(c);
      c.beginPath(); for (let x = -4; x <= w + 4; x += 4) c.lineTo(x, topF(x)); c.strokeStyle = line; c.lineWidth = 2; c.stroke();
    }, DPR);
    const TAU = Math.PI * 2;
    const farTop = (x) => h * 0.5 - h * 0.16 * (Math.sin(x / w * TAU * 2 + 0.7) * 0.5 + 0.5) - h * 0.1 * (Math.sin(x / w * TAU * 5 + 2) * 0.5 + 0.5);
    const midTop = (x) => h * 0.68 - h * 0.12 * (Math.sin(x / w * TAU * 3 + 1.9) * 0.5 + 0.5) - h * 0.05 * (Math.sin(x / w * TAU * 7) * 0.5 + 0.5);
    const nearTop = (x) => h * 0.84 - h * 0.07 * (Math.sin(x / w * TAU * 4 + 0.3) * 0.5 + 0.5);
    let sd = 17; const r = () => ((sd = (sd * 9301 + 49297) % 233280) / 233280);
    const far = layer(farTop, P.hillF, "rgba(122,78,50,.28)");
    const mid = layer(midTop, P.hillM, "rgba(122,78,50,.5)", (c) => {
      c.lineJoin = "round"; c.lineWidth = 1.4; c.strokeStyle = P.ink;
      for (let x = 20; x < w - 20; x += 34 + r() * 70) {
        const y = midTop(x) + 4, s = h * (0.035 + r() * 0.02);
        if (P.winter || r() < 0.3) {   // a little pine (snow on its tip in winter)
          c.beginPath(); c.moveTo(x, y - s * 2.6); c.lineTo(x + s * 0.9, y); c.lineTo(x - s * 0.9, y); c.closePath(); c.fillStyle = P.winter ? C("#4fa86a") : P.leafD; c.fill(); c.stroke();
          if (P.winter) { c.beginPath(); c.moveTo(x, y - s * 2.6); c.lineTo(x + s * 0.36, y - s * 1.6); c.quadraticCurveTo(x, y - s * 1.8, x - s * 0.36, y - s * 1.6); c.closePath(); c.fillStyle = P.cream; c.fill(); c.stroke(); }
        } else { c.beginPath(); c.arc(x, y - s * 1.2, s, 0, TAU); c.fillStyle = r() < 0.5 ? P.leaf : P.leafD; c.fill(); c.stroke(); }
      }
    });
    const near = layer(nearTop, P.hillN, P.ink);
    const span = (f, k) => { let v = k > 0 ? -1e9 : 1e9; for (let x = 0; x <= w; x += 3) v = k > 0 ? Math.max(v, f(x)) : Math.min(v, f(x)); return v; };
    const crop = (c, y0, y1) => { y0 = Math.max(0, Math.floor(y0 - 12)); y1 = Math.min(h, Math.ceil(y1 + 3)); const out = A.mk(c.width, (y1 - y0) * DPR); out.getContext("2d").drawImage(c, 0, -y0 * DPR); return { img: out, y: y0, h: y1 - y0 }; };
    const layers = [crop(far, span(farTop, -1), span(midTop, 1)), crop(mid, span(midTop, -1) - h * 0.15, span(nearTop, 1)), crop(near, span(nearTop, -1), h)];
    // the clouds: the town's cloud, tinted for the time of day (the rain's grey bank instead, on a rainy day or night)
    const cfill = P.sky.cloud ? P.sky.cloud[0] : P.cream, cline = P.sky.cloud ? P.sky.cloud[1] : P.ink;
    const clouds = [0, 1, 2, 3].map((k) => { const cw = W * [0.1, 0.13, 0.16, 0.21][k] * (P.sky.cloud ? 1.5 : 1); return { w: cw, img: A.bake(cw, cw * 0.42, (c) => { c.translate(cw / 2, cw * 0.25); c.scale(cw / 60, cw / 60); cloudPath(c, k % 2); c.fillStyle = cfill; c.fill(); c.strokeStyle = cline; c.lineWidth = 1.5 * 60 / cw * 2; c.stroke(); }, DPR) }; });
    // the moon (the town's crescent), its flat halo; the stars (the town's four-point sparkles)
    const moon = P.sky.moon ? A.bake(80, 80, (c) => { c.translate(40, 40); c.scale(2, 2); c.beginPath(); c.arc(0, 0, 17, 0, TAU); c.fillStyle = "rgba(255,243,214,.16)"; c.fill();
      c.beginPath(); c.moveTo(4, -12); c.arc(0, 0, 12, -1.249, 0.5404, true); c.arc(5.2, -3.6, 9.5, 0.97, -1.95, false); c.closePath(); c.fillStyle = "#fff0c4"; c.fill(); c.strokeStyle = "#c9b98a"; c.lineWidth = 1.4; c.stroke(); }, DPR) : null;
    const stars = []; if (P.sky.stars || (P.night && !P.rain)) { let s2 = 5; const rr = () => ((s2 = (s2 * 9301 + 49297) % 233280) / 233280); for (let i = 0; i < 26; i++) stars.push([rr(), rr() * 0.62, rr() < 0.5 ? 0.7 : 1, rr() * 6]); }
    const blimp = SPW && SPW.twblimp ? SPW.twblimp : null;
    sky = { key: W + "x" + H + "x" + DPR + "x" + horizon + P.sky.top, back, layers, w, h, clouds, moon, stars, blimp, skyRows: horizon - h + 2 + span(farTop, -1) };
  }
  const px = (v, DPR) => Math.round(v * DPR) / DPR;
  const STAR = (g, x, y, k) => { g.moveTo(x, y - 4 * k); g.quadraticCurveTo(x + 0.6 * k, y - 0.6 * k, x + 4 * k, y); g.quadraticCurveTo(x + 0.6 * k, y + 0.6 * k, x, y + 4 * k); g.quadraticCurveTo(x - 0.6 * k, y + 0.6 * k, x - 4 * k, y); g.quadraticCurveTo(x - 0.6 * k, y - 0.6 * k, x, y - 4 * k); g.closePath(); };
  const SHOOT = { next: 0, t0: -9, x: 0, y: 0 };
  function drawSky(g, W, H, horizon, skyX, t, DPR) {
    if (!sky || sky.key !== W + "x" + H + "x" + DPR + "x" + horizon + P.sky.top) bakeSky(W, H, horizon, DPR);
    g.drawImage(sky.back, -20, -20, W + 40, horizon + 40);
    const now = performance.now() / 1000;
    if (sky.stars.length) {   // the stars (a slow twinkle), and now and then a shooting star (the town's, 2026-12-27)
      g.fillStyle = "#ffe9a8"; g.beginPath();
      for (const s of sky.stars) { const k = s[2] * H / 400 * (0.75 + 0.25 * Math.sin(now * 1.3 + s[3])); STAR(g, mod(s[0] * W * 1.6 - skyX * 0.02, W * 1.6) - W * 0.3, s[1] * horizon, k); }
      g.fill();
      if (!SHOOT.next) SHOOT.next = now + 4 + Math.random() * 6;
      if (now > SHOOT.next) { SHOOT.t0 = now; SHOOT.next = now + 10 + Math.random() * 15; SHOOT.x = W * (0.2 + Math.random() * 0.6); SHOOT.y = horizon * (0.08 + Math.random() * 0.25); }
      const q = (now - SHOOT.t0) / 1.1;
      if (q >= 0 && q < 1) {
        const len = H * 0.12, run = H * 0.28, a = 150 * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), hx = SHOOT.x + ca * run * q, hy = SHOOT.y + sa * run * q;
        g.globalAlpha = q < 0.2 ? q / 0.2 : q > 0.65 ? (1 - q) / 0.35 : 1;
        g.beginPath(); g.moveTo(hx - sa * 1.3, hy + ca * 1.3); g.lineTo(hx - ca * len, hy - sa * len); g.lineTo(hx + sa * 1.3, hy - ca * 1.3); g.closePath(); g.fillStyle = "#fff3c4"; g.fill();
        g.beginPath(); STAR(g, hx, hy, H / 300); g.fillStyle = "#ffe9a8"; g.fill(); g.globalAlpha = 1;
      }
    }
    if (sky.moon) { const mw = H * 0.16; g.drawImage(sky.moon, px(mod(W * 0.7 - skyX * 0.03, W * 1.5) - W * 0.25 - mw / 2, DPR), px(horizon * 0.2 - mw / 2, DPR), mw, mw); }
    if (P.sky.sun) {   // the low sun at dusk and dawn (the town's flat sun with its see-through ring)
      const r = H * 0.06, x = mod(W * (P.dusk ? 0.66 : 0.32) - skyX * 0.03, W * 1.5) - W * 0.25, y = horizon - H * 0.15;   // (low, just over the far hills)
      g.globalAlpha = 0.35; g.beginPath(); g.arc(x, y, r * 1.45, 0, Math.PI * 2); g.fillStyle = P.sky.sun; g.fill(); g.globalAlpha = 1;
      g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fillStyle = P.sky.sun; g.fill(); g.strokeStyle = P.soft; g.lineWidth = 1.6; g.stroke();
    }
    for (let i = 0; i < 5; i++) {   // the clouds drift slowly by (always the same way)
      const farC = i < 3, cl = sky.clouds[farC ? i % 2 : 2 + (i % 2)], cw = cl.w, sp = farC ? 0.05 : 0.12;
      const x = mod(i * W * 0.53 + 60 - skyX * sp + now * (farC ? 3 : 6), W + cw * 2) - cw, y = horizon * (farC ? 0.12 + (i % 3) * 0.1 : 0.06 + (i % 2) * 0.16);
      g.drawImage(cl.img, px(x, DPR), px(y, DPR), cw, cw * 0.42);
    }
    if (sky.blimp && !P.rain) {   // the town's blimp, drifting along high up
      const bw = H * 0.2, im = A.pick(sky.blimp, bw * DPR), bh = bw * im.height / im.width, x = mod(W * 0.3 - skyX * 0.04 + now * 9, W + bw * 3) - bw * 1.5;
      g.drawImage(im, px(x, DPR), px(horizon * 0.3 + Math.sin(now * 0.5) * H * 0.01, DPR), bw, bh);
    }
    const hy = horizon - sky.h + 2;
    [0.1, 0.2, 0.4].forEach((sp, li) => {
      const L = sky.layers[li], off = px(mod(-skyX * sp, sky.w), DPR);
      for (let k = -1; k <= 1; k++) { const ox = off + k * sky.w; if (ox > W || ox + sky.w < 0) continue; g.drawImage(L.img, ox, hy + L.y, sky.w, L.h); }
    });
    g.fillStyle = P.grass[0]; g.fillRect(-20, horizon, W + 40, H - horizon + 20);
  }
  function drawHaze(g, W, H, horizon) { g.globalAlpha = 0.22; g.fillStyle = P.haze; g.fillRect(-20, horizon - H * 0.03, W + 40, H * 0.03); g.globalAlpha = 1; }

  // ---------- the ground and the road ----------
  function poly(g, x1, y1, x2, y2, x3, y3, x4, y4, col) { g.fillStyle = col; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.lineTo(x3, y3); g.lineTo(x4, y4); g.closePath(); g.fill(); }
  function pair(g, x1, y1, w1, x2, y2, w2, a, b, col) {
    g.fillStyle = col; g.beginPath();
    g.moveTo(x1 - w1 * b, y1); g.lineTo(x1 - w1 * a, y1); g.lineTo(x2 - w2 * a, y2); g.lineTo(x2 - w2 * b, y2); g.closePath();
    g.moveTo(x1 + w1 * b, y1); g.lineTo(x1 + w1 * a, y1); g.lineTo(x2 + w2 * a, y2); g.lineTo(x2 + w2 * b, y2); g.closePath();
    g.fill();
  }
  function side(g, x1, y1, w1, x2, y2, w2, sd, a, b, col) { poly(g, x1 + sd * w1 * a, y1, x1 + sd * w1 * b, y1, x2 + sd * w2 * b, y2, x2 + sd * w2 * a, y2, col); }
  const hash = (i, k) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
  // the season's little things on the grass: a few per piece, fixed to it (nothing swims)
  function groundBits(g, s, x1, y1, w1, x2, y2, w2) {
    if (w1 < 40 || s.i % 2) return;
    const h = y1 - y2;
    for (let k = 0; k < 3; k++) {
      const sd = k % 2 ? 1 : -1, off = 1.5 + hash(s.i, k) * 5.5;
      if (sd < 0 && s.sea && off > s.sea - 0.3) continue;
      if (s.moat != null && Math.abs(s.moat) < TT.moat.B2 + 800) continue;
      const x = x1 + sd * w1 * off, y = y1 - h * 0.5, r = w1 * 0.035 * (0.7 + hash(s.i, k + 9) * 0.6);
      g.fillStyle = P.bits[k];
      if (P.winter) { g.beginPath(); g.ellipse(x, y, r * 2.2, r * 0.5, 0, 0, Math.PI * 2); g.fill(); }
      else if (P.season === "autumn") { g.beginPath(); g.ellipse(x, y, r * 0.9, r * 0.4, hash(s.i, k) * 3, 0, Math.PI * 2); g.fill(); g.strokeStyle = P.ink; g.lineWidth = Math.max(0.6, r * 0.18); g.stroke(); }
      else { g.beginPath(); g.arc(x, y - r * 0.2, r * 0.55, 0, Math.PI * 2); g.fill(); g.strokeStyle = P.ink; g.lineWidth = Math.max(0.6, r * 0.18); g.stroke(); }
    }
  }
  // the round moat: an oval ring of water on the ground round the castle (inner edges A1 x B1, outer A2 x B2, world units),
  // a narrow stone bank on both its edges; the road crosses it on the two plank bridges. Frozen over in winter.
  const half = (a, b, dz) => (dz > -b && dz < b ? a * Math.sqrt(1 - (dz / b) * (dz / b)) : 0);
  function moat(g, s, x1, y1, w1, x2, y2, w2) {
    const M = TT.moat, rw = 1300, za = s.moat, zb = s.moat + 200, BK = 260;
    const oa = half(M.A2 + BK, M.B2 + BK, za), ob = half(M.A2 + BK, M.B2 + BK, zb); if (!oa && !ob) return;
    const u1 = w1 / rw, u2 = w2 / rw;
    const wa = half(M.A2, M.B2, za), wb = half(M.A2, M.B2, zb), ia = half(M.A1, M.B1, za), ib = half(M.A1, M.B1, zb);
    const ja = half(M.A1 - BK, M.B1 - BK, za), jb = half(M.A1 - BK, M.B1 - BK, zb);
    const water = P.winter ? P.ice[Math.floor(s.i / 2) % 2] : P.sea[Math.floor(s.i / 3) % 2];
    for (let sd = -1; sd <= 1; sd += 2) {
      // the outer bank, the water, the island's bank
      poly(g, x1 + sd * wa * u1, y1, x1 + sd * oa * u1, y1, x2 + sd * ob * u2, y2, x2 + sd * wb * u2, y2, P.stone);
      poly(g, x1 + sd * ia * u1, y1, x1 + sd * wa * u1, y1, x2 + sd * wb * u2, y2, x2 + sd * ib * u2, y2, water);
      if (ia || ib) poly(g, x1 + sd * ja * u1, y1, x1 + sd * ia * u1, y1, x2 + sd * ib * u2, y2, x2 + sd * jb * u2, y2, P.stone);
    }
    // the outlines along the water's edges and the banks' outer edges
    g.strokeStyle = P.ink; g.lineWidth = Math.max(0.7, w1 * 0.006); g.beginPath();
    for (let sd = -1; sd <= 1; sd += 2) {
      g.moveTo(x1 + sd * oa * u1, y1); g.lineTo(x2 + sd * ob * u2, y2);
      g.moveTo(x1 + sd * wa * u1, y1); g.lineTo(x2 + sd * wb * u2, y2);
      if (ia || ib) { g.moveTo(x1 + sd * ia * u1, y1); g.lineTo(x2 + sd * ib * u2, y2); g.moveTo(x1 + sd * ja * u1, y1); g.lineTo(x2 + sd * jb * u2, y2); }
    }
    g.stroke();
    // ripples (cream dashes), or ice glints in winter, on a few pieces
    if (w1 > 25 && s.i % 3 === 0 && wa > ia + 300) {
      g.strokeStyle = P.winter ? P.iceLine : P.cream; g.lineWidth = Math.max(0.8, w1 * 0.008); g.beginPath();
      for (let sd = -1; sd <= 1; sd += 2) { const m = (ia + wa) / 2 * u1, r = Math.max(2, (wa - ia) * u1 * 0.16), y = (y1 + y2) / 2; g.moveTo(x1 + sd * m - r, y); g.quadraticCurveTo(x1 + sd * m - r / 2, y - r * 0.4, x1 + sd * m, y); g.quadraticCurveTo(x1 + sd * m + r / 2, y + r * 0.4, x1 + sd * m + r, y); }
      g.stroke();
    }
  }
  // the plank drawbridge (and the back bridge): planks across, heavy side beams, iron bolts
  function bridge(g, s, x1, y1, w1, x2, y2, w2) {
    const i = s.i, lw = Math.max(0.6, w1 * 0.008);
    pair(g, x1, y1, w1, x2, y2, w2, 1.02, 1.14, P.woodD);
    poly(g, x1 - w1 * 1.02, y1, x1 + w1 * 1.02, y1, x2 + w2 * 1.02, y2, x2 - w2 * 1.02, y2, Math.floor(i / 2) % 2 ? P.wood : C("#c48e58"));
    g.strokeStyle = P.ink; g.lineWidth = lw; g.beginPath();
    g.moveTo(x1 - w1 * 1.14, y1); g.lineTo(x2 - w2 * 1.14, y2); g.moveTo(x1 + w1 * 1.14, y1); g.lineTo(x2 + w2 * 1.14, y2);
    g.moveTo(x1 - w1 * 1.02, y1); g.lineTo(x2 - w2 * 1.02, y2); g.moveTo(x1 + w1 * 1.02, y1); g.lineTo(x2 + w2 * 1.02, y2);
    if (i % 2 === 0) { g.moveTo(x1 - w1 * 1.02, y1); g.lineTo(x1 + w1 * 1.02, y1); }   // the plank seams (wide planks, two pieces each)
    g.stroke();
    if (w1 > 60) { g.fillStyle = P.iron; for (let sd = -1; sd <= 1; sd += 2) { g.beginPath(); g.arc(x1 + sd * w1 * 1.08, (y1 + y2) / 2, Math.max(1, w1 * 0.012), 0, Math.PI * 2); g.fill(); } }
  }
  // the level crossing: the line's bed and sleepers across the land, planks over the road, two rails
  function rails(g, x1, y1, w1, x2, y2, w2, W) {
    const h = y1 - y2;
    g.fillStyle = C("#e7d2a8"); g.fillRect(0, y2, W, h);
    poly(g, x1 - w1 * 1.2, y1, x1 + w1 * 1.2, y1, x2 + w2 * 1.2, y2, x2 - w2 * 1.2, y2, P.wood);
    for (const f of [0.25, 0.75]) { const y = lerp(y1, y2, f), th = Math.max(1.6, h * 0.15); g.fillStyle = P.ink; g.fillRect(0, y - th * 0.75, W, th * 1.5); g.fillStyle = C("#c9a27a"); g.fillRect(0, y - th * 0.4, W, th * 0.8); }
  }
  function segment(g, s, p1, p2, W, START) {
    const x1 = p1.x, y1 = p1.y, w1 = p1.w, x2 = p2.x, y2 = p2.y - 0.8, w2 = p2.w, i = s.i;
    g.fillStyle = P.grass[Math.floor(i / 5) % 2]; g.fillRect(0, y2, W, y1 - y2);
    if (s.sea) {   // the shore on the left: sand, then the sea
      const sw = s.sea;
      if (x1 - w1 * sw > 0 || x2 - w2 * sw > 0) {
        side(g, x1, y1, w1, x2, y2, w2, -1, sw, sw + 200, P.sea[Math.floor(i / 4) % 2]);
        side(g, x1, y1, w1, x2, y2, w2, -1, 1.12, sw, P.sand);
        g.strokeStyle = P.ink; g.lineWidth = Math.max(0.7, w1 * 0.006); g.beginPath(); g.moveTo(x1 - w1 * sw, y1); g.lineTo(x2 - w2 * sw, y2); g.stroke();
        if (s.i % 4 === 0 && w1 > 20 && !P.winter) {   // the waves' little cream curls
          g.strokeStyle = P.cream; g.lineWidth = Math.max(0.8, w1 * 0.008); g.beginPath();
          for (let k = 0; k < 2; k++) { const x = x1 - w1 * (sw + 0.8 + hash(i, k) * 4), y = (y1 + y2) / 2, r = w1 * 0.08; g.moveTo(x - r, y); g.quadraticCurveTo(x - r / 2, y - r * 0.4, x, y); g.quadraticCurveTo(x + r / 2, y + r * 0.4, x + r, y); }
          g.stroke();
        }
        if (s.pier) {   // the pier: planks out over the water, on posts
          side(g, x1, y1, w1, x2, y2, w2, -1, sw - 0.5, sw + 5.5, P.wood);
          g.strokeStyle = P.ink; g.lineWidth = Math.max(0.7, w1 * 0.006); g.beginPath();
          g.moveTo(x1 - w1 * (sw - 0.5), y1); g.lineTo(x1 - w1 * (sw + 5.5), y1);
          if (s.i === TT.pier[0]) { g.moveTo(x1 - w1 * (sw - 0.5), y1); g.lineTo(x1 - w1 * (sw + 5.5), y1); }
          g.stroke();
        }
      }
    }
    if (s.zone === "square") pair(g, x1, y1, w1, x2, y2, w2, 1.14, 2.3, P.path[Math.floor(i / 3) % 2]);       // the square's paving
    else if (s.zone === "avenue") pair(g, x1, y1, w1, x2, y2, w2, 1.14, 1.75, P.path[Math.floor(i / 4) % 2]); // the avenue's cream paths
    else if (s.zone === "prom") { side(g, x1, y1, w1, x2, y2, w2, -1, 1.14, 1.75, P.path[Math.floor(i / 3) % 2]); side(g, x1, y1, w1, x2, y2, w2, 1, 1.14, 1.45, P.path[Math.floor(i / 3) % 2]); }
    groundBits(g, s, x1, y1, w1, x2, y2, w2);
    if (s.moat != null) moat(g, s, x1, y1, w1, x2, y2, w2);
    if (s.xrail) rails(g, x1, y1, w1, x2, y2, w2, W);
    if (s.bridge) { bridge(g, s, x1, y1, w1, x2, y2, w2); return; }
    const o = Math.max(0.6 / Math.max(1, w1), 0.014);
    pair(g, x1, y1, w1, x2, y2, w2, 1, 1.11, P.kerb[Math.floor(i / 2) % 2]);
    pair(g, x1, y1, w1, x2, y2, w2, 1.11, 1.11 + o, P.soft);
    const startLine = i === START || i === START + 1;
    poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, startLine ? P.paint : s.xrail ? P.wood : P.road[Math.floor(i / 3) % 2]);
    if (startLine) { window.SCENE.checker(g, i - START, x1, y1, w1, x2, y2, w2); return; }
    if (s.xrail) { for (const f of [0.25, 0.75]) { const y = lerp(y1, y2, f), th = Math.max(1.6, (y1 - y2) * 0.15); g.fillStyle = P.ink; g.fillRect(x1 - w1 * 1.2, y - th * 0.75, w1 * 2.4, th * 1.5); g.fillStyle = C("#c9a27a"); g.fillRect(x1 - w1 * 1.2, y - th * 0.4, w1 * 2.4, th * 0.8); } return; }
    pair(g, x1, y1, w1, x2, y2, w2, 0.9, 0.93, P.paint);
    if (Math.floor(i / 3) % 2 === 0) pair(g, x1, y1, w1, x2, y2, w2, 2 / 3 - 0.025, 2 / 3 + 0.025, P.paint);
    window.SCENE.marks(g, i, x1, y1, w1, x2, y2, w2);
  }

  // ---------- the things by the road: the town's buildings, and their live bits ----------
  let TT = (window.TRACKS || []).find((t) => t.id === "town") || null;
  const KITF = () => window.SCENE.kit;
  const BIG = new Set(["twgate", "twback", "twspeed", "twlight", "twcottage", "twbook", "twfair", "twclock", "twbakery", "twstation", "twmuseum", "twobs", "twmill", "twrail"]);
  const DASH = [3, 2], NODASH = [];
  let RAILING = null, CWALL = null, PUFF = null, WWREF = null;
  function kits() {   // the promenade railing and the courtyard walls, in the season's colours
    RAILING = { kinds: ["twrailing"], W: 1150, h: 330, pw: 64, post: P.cream, cap: "ball", capC: P.teal, every: 3, gap: 4, O: P.ink, rails: [[300, 30, P.cream, 0], [170, 22, P.cream, 0]] };
    CWALL = { kinds: ["twcwall"], W: 1400, h: 3500, d: 420, style: "stone", face: P.stone, top: P.stoneD, dark: P.stoneD, every: 0, gap: 4, O: P.ink,
      tex(g, st, sp, Pp, u1, u2, h1) {   // the town castle's brick dashes, a few per stretch
        if (h1 < 14) return; g.strokeStyle = P.brick; g.lineWidth = Math.max(0.8, 120 * u1 * 0.16); g.beginPath();
        for (let k = 0; k < 5; k++) { const a = hash(sp._seg, k), t = 0.1 + a * 0.65, hh = st.h * (0.12 + hash(sp._seg, k + 5) * 0.75), p = Pp(t, hh), q = Pp(Math.min(1, t + 0.2), hh); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); }
        g.stroke();
        const quad = (ta, tb, ha, hb, fill) => { const a1 = Pp(ta, ha), a2 = Pp(tb, ha), a3 = Pp(tb, hb), a4 = Pp(ta, hb); g.beginPath(); g.moveTo(a1[0], a1[1]); g.lineTo(a2[0], a2[1]); g.lineTo(a3[0], a3[1]); g.lineTo(a4[0], a4[1]); g.closePath(); g.fillStyle = fill; g.fill(); g.strokeStyle = P.ink; g.lineWidth = Math.max(0.8, 40 * u1); g.stroke(); };
        if (sp._seg % 4 === 1) {   // a castle banner (the gate's coral, a gold band), then a little arched window further along
          quad(0.3, 0.62, st.h * 0.62, st.h * 0.2, C("#f08a7a")); quad(0.3, 0.62, st.h * 0.4, st.h * 0.34, C("#f2c14e"));
        } else if (sp._seg % 4 === 3) quad(0.42, 0.56, st.h * 0.5, st.h * 0.3, C("#9a6e50"));
      },
      crown(g, st, sp, Pp, x1, y1, u1, x2, y2, u2, side, h1, h2, d1, d2, O, lw) {   // crenellations along the top, like the gate's
        const mh = 420; g.fillStyle = P.stone; g.strokeStyle = O; g.lineWidth = lw;
        for (let m = 0; m < 2; m++) { const a = m / 2 + 0.05, b = m / 2 + 0.3, p1 = Pp(a, st.h), p2 = Pp(b, st.h), p3 = Pp(b, st.h + mh), p4 = Pp(a, st.h + mh);
          g.beginPath(); g.moveTo(p1[0], p1[1]); g.lineTo(p2[0], p2[1]); g.lineTo(p3[0], p3[1]); g.lineTo(p4[0], p4[1]); g.closePath(); g.fill(); g.stroke(); }
        g.beginPath(); g.moveTo(x1, y1 - h1); g.lineTo(x2, y2 - h2); g.moveTo(x1 + d1, y1 - h1); g.lineTo(x2 + d2, y2 - h2); g.stroke();
      } };
    PUFF = A.bake(60, 52, (c) => { c.beginPath(); c.arc(30, 28, 20, 0, Math.PI * 2); c.fillStyle = P.cream; c.fill(); c.strokeStyle = P.ink; c.globalAlpha = 0.4; c.lineWidth = 3; c.stroke(); c.globalAlpha = 1; });
  }
  const pieceU = (k, w) => w / TW.items[k].box[2];   // screen px per town unit for a piece drawn w wide
  const groundY = (k) => TW.items[k].box[1] + TW.items[k].box[3];   // the piece's ground line, in its own units
  function hands(g, x, y, r) {   // the clock tower's hands, the real time (Jaime loves a clock that tells the time)
    const d = new Date(), s = d.getSeconds(), m = d.getMinutes() + s / 60, h = (d.getHours() % 12) + m / 60;
    const hand = (a, len, w, col) => { g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(a) * len, y - Math.cos(a) * len); g.strokeStyle = col; g.lineWidth = w; g.lineCap = "round"; g.stroke(); };
    hand(h / 12 * Math.PI * 2, r * 0.45, Math.max(1.2, r * 0.13), P.ink);
    hand(m / 60 * Math.PI * 2, r * 0.66, Math.max(1, r * 0.09), P.ink);
    if (r > 8) hand(s / 60 * Math.PI * 2, r * 0.7, Math.max(0.7, r * 0.04), C("#f08a7a"));
    g.beginPath(); g.arc(x, y, Math.max(1, r * 0.12), 0, Math.PI * 2); g.fillStyle = C("#f08a7a"); g.fill();
  }
  const halo = (g, x, y, r, col, a) => { g.globalAlpha = a; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fillStyle = col; g.fill(); g.globalAlpha = 1; };
  function special(g, sp, sx, sy, ww, clip, t, draw, SP, DPR) {
    const k = sp.kind, KIT = KITF();
    if (!RAILING) kits();
    if (k === "twrailing") return KIT.fence(g, sp, sx, sy, ww, clip, RAILING);
    if (k === "twcwall") { if (KIT.wall(g, sp, sx, sy, ww, clip, CWALL) !== false) return true; return true; }
    if (k === "twchain" || k === "twbpost") return post(g, sp, sx, sy, ww, clip, k === "twchain");
    if (k === "twfl") { if (!FL.length || (P.winter && (sp.v || 0) % 6)) return true;   // (a snowman now and then, not a crowd)
      const f = FL[(sp.v || 0) % FL.length]; draw(SP[f], sx, sy, ww * (WWREF[f] || 1400) / 1400 * (sp.sc || 1), clip); return true; }
    if (!TW.items[k] || !SP[k]) return k.startsWith("tw");
    if (k === "twrail") return railBridge(g, sp, sx, sy, ww, clip, draw, SP, DPR);
    const a = BIG.has(k) ? KIT.fade(sp) : 1; if (a <= 0) return true;
    const w = ww * (sp.sc || 1);
    g.globalAlpha = a;
    if (k === "twboat") {   // bobbing at anchor, a gentle roll (never turned round)
      const bob = Math.sin(t * 1.6 + (sp.ph || 0)) * w * 0.02, r = Math.sin(t * 1.1 + (sp.ph || 0)) * 0.04;
      g.save(); g.translate(sx, sy); g.rotate(r); draw(SP[k], 0, -bob + w * 0.03, w, clip == null ? null : clip - sy); g.restore(); g.globalAlpha = 1; return true;
    }
    draw(SP[k], sx, sy, w, clip);
    if (w > 10 && sy - w * 2 < (clip == null ? 1e9 : clip)) {
      const u = pieceU(k, w), gy = groundY(k), cl = KIT.clipTo(g, clip);
      if (k === "twmill" && SP.twsails && TW.sailsAt) {   // the sails turn
        const hx = sx + TW.sailsAt[0] * u, hy = sy - (gy - TW.sailsAt[1]) * u, sw = 84 * u, im = A.pick(SP.twsails, sw * DPR);
        g.save(); g.translate(hx, hy); g.rotate(t * 0.6); g.drawImage(im, -sw / 2, -sw / 2, sw, sw); g.restore();
      } else if (k === "twclock" && TW.faceAt) hands(g, sx + TW.faceAt[0] * u, sy - (gy - TW.faceAt[1]) * u, TW.faceAt[2] * u * 0.86);
      else if (k === "twlamp" && P.lit) halo(g, sx, sy - (gy + 34.5) * u, 7 * u, "#ffd98a", 0.22);
      else if (k === "twxsig" && sp.xing && sp.xing.flash) {   // the crossing's two red lamps take turns
        const lit = mod(Math.floor(t * 2.6), 2), lx = sx + (lit ? 7.5 : -7.5) * u, ly = sy - (gy + 24) * u;
        halo(g, lx, ly, 8 * u, "#ff8a6a", 0.3); g.beginPath(); g.arc(lx, ly, 3.4 * u, 0, Math.PI * 2); g.fillStyle = "#ff5a4a"; g.fill();
      }
      if (cl) g.restore();
    }
    g.globalAlpha = 1;
    return true;
  }
  // the drawbridge's chain posts at its outer end, the chains running up to the gate over the arch; the back bridge's posts
  function post(g, sp, sx, sy, ww, clip, chain) {
    const u = ww / 400, h = 1100 * u, w = Math.max(1, 150 * u), lw = Math.max(0.8, 26 * u);
    if (h < 1.5) return true;
    const cl = window.SCENE.kit.clipTo(g, clip);
    g.fillStyle = P.ink; g.fillRect(sx - w / 2 - lw / 2, sy - h - lw / 2, w + lw, h + lw / 2);
    g.fillStyle = P.woodD; g.fillRect(sx - w / 2, sy - h, w, h);
    g.beginPath(); g.arc(sx, sy - h, w * 0.62, 0, Math.PI * 2); g.fillStyle = chain ? P.iron : P.woodL; g.fill(); g.strokeStyle = P.ink; g.lineWidth = lw; g.stroke();
    if (chain && TT) {
      const gs = TT.segs[TT.gate], Q = gs.p1.screen;
      if (Q.scale && gs.p1.camera.z > 0) {
        const gx = Q.x + Q.w * Math.sign(sp.x) * (25 * K / 1300), gy = Q.y - 44 * K * Q.w / 1300, mx = (sx + gx) / 2, my = (sy - h + gy) / 2 + Math.abs(sy - h - gy) * 0.08;
        g.lineCap = "round";
        g.beginPath(); g.moveTo(sx, sy - h); g.quadraticCurveTo(mx, my, gx, gy); g.strokeStyle = P.ink; g.lineWidth = Math.max(1.2, 60 * u); g.stroke();
        g.setLineDash(DASH); g.strokeStyle = C("#b9c3cc"); g.lineWidth = Math.max(0.6, 32 * u); g.stroke(); g.setLineDash(NODASH);
      }
    }
    if (cl) g.restore();
    return true;
  }
  // the railway bridge: the embankment the line runs along (out of sight both ways), the stone span, the train on top
  function railBridge(g, sp, sx, sy, ww, clip, draw, SP, DPR) {
    const it = TW.items.twrail, u = ww / it.box[2], gy = groundY("twrail"), top = sy - (gy + 46) * u, cl = window.SCENE.kit.clipTo(g, clip);
    if (top < (clip == null ? 1e9 : clip)) {
      const e0 = 78 * u, e1 = 700 * u, lw = Math.max(0.8, 2 * u);
      g.fillStyle = P.hillN; g.strokeStyle = P.ink; g.lineWidth = lw;
      for (let sd = -1; sd <= 1; sd += 2) { g.beginPath(); g.moveTo(sx + sd * e0, sy); g.lineTo(sx + sd * e0, top + 7 * u); g.lineTo(sx + sd * e1, top + 7 * u); g.lineTo(sx + sd * e1, sy); g.closePath(); g.fill();
        g.beginPath(); g.moveTo(sx + sd * e0, top + 7 * u); g.lineTo(sx + sd * e1, top + 7 * u); g.stroke();
        g.fillStyle = P.wood; g.fillRect(sd < 0 ? sx - e1 : sx + e0, top, e1 - e0, 7 * u); g.beginPath(); g.moveTo(sx + sd * e0, top); g.lineTo(sx + sd * e1, top); g.stroke(); g.fillStyle = P.hillN; }
    }
    draw(SP.twrail, sx, sy, ww, clip);
    const R = sp.rb;
    if (R && R.on && SP.xeng && SP.xcar && top < (clip == null ? 1e9 : clip)) {
      const pcs = [1.4, 1.108, 1.108], L = 3.716, wu = u / K;   // the toy train (Choo-Choo Circuit's own, js/tieins.js), sized like the crossing's
      let off = 0;
      for (let p = 0; p < 3; p++) {
        const len = pcs[p], cx = R.c + R.dir * (L / 2 - off - len / 2) * 1300, im = p ? SP.xcar[(p - 1) % 2] : SP.xeng, w = len * 1300 * wu, h = w * im[0].height / im[0].width, x = sx + cx * wu;
        off += len + 0.05;
        if (x + w < -50 || x - w > 5000) continue;
        g.save(); g.translate(x, top); if (R.dir < 0) g.scale(-1, 1); g.drawImage(A.pick(im, w * DPR), -w / 2, -h, w, h); g.restore();
      }
    }
    if (cl) g.restore();
    return true;
  }
  // the crossing train on the road (js/track-town.js crossing()): Choo-Choo Circuit's own engine and carriages
  function obstacle(g, o, sx, sy, s, clip, DPR, SP) {
    if (o.kind !== "xtrain" || !SP.xeng || !SP.xcar) return;
    const im = o.part ? SP.xcar[(o.part - 1) % 2] : SP.xeng, w = o.len * 1300 * s, h = w * im[0].height / im[0].width;
    if (sy - h > clip + 2 || w < 2) return;
    const t = performance.now() / 1000, bob = Math.abs(Math.sin(t * 13 + o.part)) * h * 0.012;
    g.save();
    if (sy > clip) { g.beginPath(); g.rect(sx - w, sy - h * 2, w * 2, clip - sy + h * 2); g.clip(); }
    g.fillStyle = "rgba(90,60,40,.16)"; g.beginPath(); g.ellipse(sx, sy, w * 0.5, Math.max(1, w * 0.03), 0, 0, Math.PI * 2); g.fill();
    g.translate(sx, sy - bob); if (o.dir < 0) g.scale(-1, 1);
    g.drawImage(A.pick(im, w * DPR), -w / 2, -h, w, h);
    if (!o.part && w > 30 && PUFF) for (let i = 0; i < 4; i++) {
      const a = mod(t * 1.5 + i * 0.25, 1), r = w * (0.035 + a * 0.06);
      g.globalAlpha = 0.85 * (1 - a); g.drawImage(PUFF, 0.28 * w - a * 0.4 * w - r, -0.88 * h - a * 0.55 * h - r, r * 2, r * 1.75); g.globalAlpha = 1;
    }
    g.restore();
  }

  // ---------- the season in the air: snowflakes, petals, leaves, dandelion fluff, rain, fireflies at night ----------
  const STILL = (() => { try { return matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } })();
  const PT = Array.from({ length: 40 }, (_, i) => ({ x: Math.random(), y: Math.random(), r: 0.6 + Math.random() * 0.6, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 2, ph: Math.random() * 6, c: i % 3 }));
  let fxLast = 0;
  function fx(g, o) {
    const now = performance.now() / 1000, dt = o.live && fxLast ? Math.min(0.05, now - fxLast) : 0; fxLast = now;
    const W = o.W, H = o.H, S = P.season, night = P.night, kind = P.rain ? "rain" : S === "winter" ? "snow" : S === "spring" ? "petal" : S === "autumn" ? "leaf" : night || P.dusk ? "fly" : "fluff";
    const n = STILL ? 0 : kind === "rain" ? 40 : kind === "snow" ? 34 : kind === "fly" ? 16 : kind === "fluff" ? 12 : 22;
    const u = H / 400, drift = (o.curve || 0) * 0.06 + (o.speed || 0) * 0.02;
    g.lineJoin = "round"; g.lineCap = "round";
    for (let i = 0; i < n; i++) {
      const p = PT[i];
      if (kind === "rain") { p.y += dt * 1.6; p.x += dt * (-0.25 - drift); }
      else if (kind === "fly") { p.x += Math.sin(now * 0.6 + p.ph) * dt * 0.03; p.y += Math.cos(now * 0.5 + p.ph) * dt * 0.03; }
      else if (kind === "fluff") { p.x += dt * (0.05 - drift); p.y += Math.sin(now * 0.8 + p.ph) * dt * 0.02; }
      else { p.y += dt * (kind === "snow" ? 0.1 : 0.12) * p.r; p.x += dt * (Math.sin(now * 0.9 + p.ph) * 0.04 - drift); p.rot += p.vr * dt; }
      if (p.y > 1.05) { p.y = -0.05; p.x = Math.random(); } if (p.y < -0.06) p.y = 1.04;
      if (p.x < -0.05) p.x = 1.05; else if (p.x > 1.05) p.x = -0.05;
      const x = p.x * W, y = kind === "fly" ? H * (0.45 + p.y * 0.4) : p.y * H, s = u * p.r * 4;
      if (kind === "rain") { g.beginPath(); g.moveTo(x, y); g.lineTo(x - s * 0.35, y + s * 1.1); g.strokeStyle = night ? "#a9bcde" : "#6f8fb0"; g.lineWidth = Math.max(1, u * 1.5); g.stroke(); continue; }
      if (kind === "fly") {   // the town's firefly: a small dark beetle with a lit tail, blinking where it hovers
        const on = 0.5 + 0.5 * Math.sin(now * 2.2 + p.ph * 3); if (on < 0.15) continue;
        g.globalAlpha = 0.28 * on; g.beginPath(); g.arc(x, y + s * 0.5, s * 1.5, 0, Math.PI * 2); g.fillStyle = "#f2f0a0"; g.fill(); g.globalAlpha = 1;
        g.beginPath(); g.ellipse(x, y + s * 0.55, s * 0.45, s * 0.55, 0, 0, Math.PI * 2); g.fillStyle = "#f6f29a"; g.fill(); g.strokeStyle = "#3a2e28"; g.lineWidth = Math.max(0.5, s * 0.15); g.stroke();
        g.beginPath(); g.ellipse(x, y - s * 0.3, s * 0.42, s * 0.5, 0, 0, Math.PI * 2); g.fillStyle = "#3a2e28"; g.fill();
        continue;
      }
      g.save(); g.translate(x, y); g.rotate(p.rot);
      if (kind === "snow") {   // the town's six-armed flake: crossing bars with little forks
        g.beginPath(); g.moveTo(0, -s); g.lineTo(0, s); g.moveTo(-s * 0.87, -s * 0.5); g.lineTo(s * 0.87, s * 0.5); g.moveTo(-s * 0.87, s * 0.5); g.lineTo(s * 0.87, -s * 0.5);
        g.strokeStyle = night ? "#6f7fa6" : "#9db4c8"; g.lineWidth = Math.max(1, s * 0.5); g.stroke(); g.strokeStyle = night ? "#e4eaf6" : "#fbfaf4"; g.lineWidth = Math.max(0.6, s * 0.24); g.stroke();
      } else if (kind === "petal") {
        g.beginPath(); g.moveTo(0, -s * 0.75); g.bezierCurveTo(s * 0.6, -s * 0.5, s * 0.5, s * 0.35, 0, s * 0.65); g.bezierCurveTo(-s * 0.5, s * 0.35, -s * 0.6, -s * 0.5, 0, -s * 0.75); g.closePath();
        g.fillStyle = C("#ffd3de"); g.fill(); g.strokeStyle = P.ink; g.lineWidth = Math.max(0.6, s * 0.17); g.stroke();
      } else if (kind === "leaf") {
        g.beginPath(); for (let q = 0; q < 6; q++) { const a = q / 6 * Math.PI * 2, b = a + Math.PI / 6; g.lineTo(Math.cos(a) * s, Math.sin(a) * s); g.lineTo(Math.cos(b) * s * 0.45, Math.sin(b) * s * 0.45); } g.closePath();
        g.fillStyle = P.bits[p.c]; g.fill(); g.strokeStyle = P.ink; g.lineWidth = Math.max(0.6, s * 0.16); g.stroke();
      } else {   // a dandelion seed: a stalk and a fluffy head of fine cream spokes
        g.beginPath(); g.moveTo(0, 0); g.lineTo(0, s * 1.2); for (let q = 0; q < 7; q++) { const a = (-90 + (q - 3) * 26) * Math.PI / 180; g.moveTo(0, 0); g.lineTo(Math.cos(a) * s, Math.sin(a) * s); }
        g.strokeStyle = P.ink; g.lineWidth = Math.max(0.8, s * 0.3); g.stroke(); g.strokeStyle = P.cream; g.lineWidth = Math.max(0.5, s * 0.15); g.stroke();
      }
      g.restore();
    }
  }

  // ---------- the menu card's little picture (if the baked card can't be read) ----------
  function card(w, h, SP) {
    return A.bake(w, h, (g) => {
      g.fillStyle = P.sky.top; g.fillRect(0, 0, w, h); g.fillStyle = P.hillF; g.fillRect(0, h * 0.42, w, h * 0.1);
      g.fillStyle = P.grass[0]; g.fillRect(0, h * 0.5, w, h * 0.5);
      g.fillStyle = P.kerb[0]; g.beginPath(); g.moveTo(w * 0.44, h * 0.5); g.lineTo(w * 0.56, h * 0.5); g.lineTo(w * 0.95, h); g.lineTo(w * 0.05, h); g.fill();
      g.fillStyle = P.road[0]; g.beginPath(); g.moveTo(w * 0.455, h * 0.5); g.lineTo(w * 0.545, h * 0.5); g.lineTo(w * 0.9, h); g.lineTo(w * 0.1, h); g.fill();
      if (SP.twgate && SP.twgate[0].width > 8) { const m = SP.twgate[0], gw = w * 0.5, gh = gw * m.height / m.width; g.drawImage(m, w * 0.25, h * 0.56 - gh, gw, gh); }
    }, 2);
  }
  function setTrack(T) { TT = T; if (!RAILING) kits(); }
  READY.then(() => { kits(); });
  return { bake(SP, WW) { WWREF = WW; bakeAll(SP, WW); kits(); }, warm, setTrack, sky: drawSky, haze: drawHaze, segment, special, obstacle, fx, card, TW, P };
})();
