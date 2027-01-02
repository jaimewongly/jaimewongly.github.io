// Toot Toot Rally: world tie-ins, little nods to the other arcade games (Jaime, 2026-12-25: "Easter eggs, doesn't have to
// be too subtle"). Every drawing is the other game's REAL one, read from that game's own folder, so they always match:
//   Windmill Garden: Mole Pop's moles peeking out of little holes by the road (they duck as you whizz past; one wears the
//     flowerpot hat, one is the gold mole), and a row of Flea Market's price-tagged boxes standing in the grass.
//   Seaside Harbour: Little Lagoons' crabs scuttling on the sand and its sea stars on the sand, the rocks and the pier
//     posts, plus a tiny lagoon island (its palm, hut, flower and a sea star) out on the water.
//   Tumbleweed Gulch: Choo-Choo Circuit's own toy engine (its cab left empty: no conductor bear in the racer, Jaime 2026-12-25) and two carriages in its
//     colours: the train that crosses the road at the level crossing (js/track-west.js runs it, js/scenery-west.js draws it).
//   Pirate Treasure Cove: Little Lagoons' crabs scuttling on the beach below the sea stack, its sea stars on the sand,
//     and a tiny lagoon island out on the water past the shipwreck.
//   Dessert Mountain: Cake Stacks' five win-show cakes (js/candle.js), big showpieces: the summit's Black Forest cake and
//     the Cake Canyon (js/scenery-dessert.js bakes them only while Dessert Mountain is raced).
//   Autumn Harvest Farm: the town's own Pumpkin house (with its scarecrow) and Pumpkin cottage (the arcade town's
//     drawings, ../arcade/js/town-art.js), standing in the farmyard and by the pumpkin patch.
//   Snowy Holiday Village: the arcade town's winter buildings (../arcade/js/town-art.js): the Gingerbread house bakery on
//     the candy-cane lane, the Winter carousel by the village square, the Snowy igloo on the frozen lake's shore and the
//     Snowy cottage (with its snowman) on the way home.
//   Aloha Volcano Island: the museum aquarium's own sea turtle (arcade/js/museum-fish.js) on the black-sand beach and
//     paddling in the shallows (js/scenery-volcano.js bakes it only while the island is raced), and Little Lagoons' crabs.
//   Crystal Gem Mine: Sparkle Swap's own Gem Buddies (../sparkle-swap/js/gems.js), riding in the carts of gems, in the
//     crossing carts and on the ore heap at Crystal Junction (js/scenery-mine.js draws them; its own gems if not read).
// Rule (Jaime, 2026-12-25): no cast friends as roadside scenery (friends standing by the road look strange), and every
// nod has to fit its course (no cookie stand in the Wild West).
// The other games keep their drawings on window.ART too, so each file runs here against a stand-in window and only its
// drawings come back. If a file can't be read (offline before it was kept), that nod just isn't there.
// Placement happens now (the tracks are built); the pictures bake after the friends load (game.js awaits TIEINS.load).
window.TIEINS = (() => {
  "use strict";
  const A = window.ART, O = A.O;
  const SP = {};   // the baked tie-in pictures (game.js's SP gets them too)
  const WW = { ti_phouse: 3000, ti_pcot: 2000, ti_ging: 3000, ti_wcar: 3400, ti_igloo: 2200, ti_scot: 3000, ti_mole: 230, ti_pmole: 230, ti_gmole: 230, ti_tile: 400, ti_crab: 500, ti_star: 320, ti_isle: 2200 };   // moles: little critters, about a sweet's size;
  const CAM_DEPTH = 1 / Math.tan((100 / 2) * Math.PI / 180);   // game.js K.fov 100

  // ---------- placing them by the road ----------
  const put = (T, i, kind, x, o) => { const s = T.segs[((i % T.N) + T.N) % T.N]; s.sprites.push(Object.assign({ kind, x, tie: 1, ph: (i * 0.618) % 1 * 6 }, o || {})); return s; };
  const TR = (id) => (window.TRACKS || []).find((t) => t.id === id);
  (function place() {
    const G = TR("garden");
    if (G) {
      // a mole patch across from the windmill (Mole Pop's garden is by the windmill), and another by the flower bed
      [[236, 1.85, "ti_mole"], [252, -1.9, "ti_mole"], [266, 1.95, "ti_pmole"], [282, -1.85, "ti_mole"], [304, 1.85, "ti_mole"], [316, -1.95, "ti_mole"]]
        .forEach(([i, x, k]) => put(G, i, k, x));
      [[1076, -1.85, "ti_mole"], [1086, -1.95, "ti_gmole"], [1098, -1.85, "ti_mole"]].forEach(([i, x, k]) => put(G, i, k, x));
      // a flower bed on the sweets straight (inside the picket fence) with Flea Market's boxes standing in it
      put(G, 1079, "ti_tile", 1.72, { v: 0 }); put(G, 1082, "ti_tile", 1.72, { v: 1 }); put(G, 1085, "ti_tile", 1.72, { v: 2 });
      // (round 2 tail: no flat flower-bed oval under them any more; the boxes stand in the grass)
    }
    const H = TR("harbour");
    if (H && H.stretch) {
      const at = H.stretch, sea = (i, side) => { const s = H.segs[((i % H.N) + H.N) % H.N]; return side < 0 ? s.seaL : s.seaR; };
      // crabs on the sand: by the start, along the beach, on sandcastle straight
      [[at.start + 22, -1], [at.beach + 15, -1], [at.beach + 58, -1], [at.beach + 104, -1], [at.sand + 12, 1], [at.sand + 62, 1], [at.sand + 96, 1]]
        .forEach(([i, side], k) => put(H, i, "ti_crab", side * (1.6 + (k % 3) * 0.2)));   // on the sand between the kerb and the rope
      // sea stars on the sand
      [[at.start + 34, -1, 0], [at.beach + 24, -1, 1], [at.beach + 84, -1, 2], [at.sand + 30, 1, 3], [at.sand + 78, 1, 0]]
        .forEach(([i, side, v], k) => put(H, i, "ti_star", side * (1.55 + (k % 2) * 0.4), { v, rot: (k % 3 - 1) * 0.35 }));
      // a sea star stuck on a post of every pier (the pier's second bay out), and two on the lighthouse rocks
      [[at.start + 40, -1], [at.beach + 80, -1], [at.sweep + 200, 1], [at.sweep + 300, 1], [at.home + 100, -1]].forEach(([i, side], k) => {
        put(H, i - 3, "ti_star", side * (sea(i, side) + 0.2 + 0.9), { v: (k + 1) % 4, lift: 1.55, rot: 0.3 });
      });
      const ri = at.hair + 80, rx = -(sea(ri, -1) + 3);
      put(H, ri, "ti_star", rx - 0.3, { v: 3, lift: 1.9, rot: -0.3 }); put(H, ri, "ti_star", rx + 0.35, { v: 0, lift: 1.5, rot: 0.4 });
      // a tiny Little Lagoons island out on the water
      put(H, at.start + 80, "ti_isle", -(sea(at.start + 80, -1) + 2.3));   // you can see this one from the start
      put(H, at.beach + 70, "ti_isle", -(sea(at.beach + 70, -1) + 2.6));
    }
    const P = TR("pirate");
    if (P && P.stretch) {
      const at = P.stretch;
      // crabs on the sand along the beach (the sea on the left, the forts on the right), sea stars by them
      [[at.beach + 14, 1], [at.beach + 44, -1], [at.beach + 96, 1], [at.beach + 132, -1], [at.beach + 176, 1], [at.beach + 214, -1]]
        .forEach(([i, side], k) => put(P, i, "ti_crab", side * (1.55 + (k % 3) * 0.2)));
      [[at.beach + 30, 1, 0], [at.beach + 112, -1, 2], [at.beach + 160, 1, 1], [at.beach + 228, 1, 3]]
        .forEach(([i, side, v], k) => put(P, i, "ti_star", side * (1.5 + (k % 2) * 0.45), { v, rot: (k % 3 - 1) * 0.35 }));
      put(P, at.beach + 120, "ti_isle", -(2.4 + 3.2));
    }
    const F = TR("farm");
    if (F && F.stretch) {   // the town's pumpkin houses on the farm: one in the farmyard on the way home, one by the patch
      put(F, F.stretch.home + 96, "ti_phouse", 3.7);
      put(F, F.stretch.patch + 116, "ti_pcot", -3.3);
    }
    const S = TR("snow");
    if (S && S.stretch) {   // the town's winter buildings in the snowy village
      const at = S.stretch;
      put(S, at.lane + 44, "ti_ging", -3.9);
      put(S, at.square + 150, "ti_wcar", -4.4);
      put(S, at.shore + 12, "ti_igloo", 3.6);
      put(S, at.home + 100, "ti_scot", 3.9);
    }
    const C = TR("city");
    if (C && C.stretch) {   // Twinkle City Rooftops: the arcade town's tea house, cupcake shop and little library on the roof gardens
      const g = C.stretch.garden;
      put(C, g + 46, "ti_cycup", -4.3); put(C, g + 84, "ti_cytea", 4.4); put(C, g + 136, "ti_cylib", 4.3);
    }
    const V = TR("volcano");
    if (V && V.stretch) {   // Aloha Volcano Island: Little Lagoons' crabs scuttling on the black sand, a sea star or two
      const at = V.stretch;
      [[at.beach + 30, 1.62], [at.beach + 86, 1.8], [at.beach + 140, 1.66], [at.start + 36, -1.7]].forEach(([i, x]) => put(V, i, "ti_crab", -x));
      [[at.beach + 56, 1.7, 1], [at.beach + 170, 1.6, 2]].forEach(([i, x, v], k) => put(V, i, "ti_star", -x, { v, rot: (k ? 0.3 : -0.3) }));
    }
  })();

  // ---------- reading another game's drawings ----------
  // runs that game's art file against a stand-in window; returns what it put there (plus a top-level const Art, if any)
  // url may be a list: those files run in order against the same stand-in window (the museum's sea friends need the
  // house sea kit, house/js/sea-kit.js, run first)
  async function borrow(url) {
    try {
      const rs = await Promise.all([].concat(url).map((u) => fetch(u))); if (rs.some((r) => !r.ok)) return null;
      const src = (await Promise.all(rs.map((r) => r.text()))).join("\n;\n"), win = {};
      const out = new Function("window", src + "\n;return typeof Art === 'undefined' ? null : Art;")(win);
      if (out) win.Art = out;
      return win;
    } catch (e) { return null; }
  }
  const img = (svg, w, h, res) => A.svgImage(svg, w * (res || 2), h * (res || 2)).then((i) => (i ? A.toCanvas(i, w, h) : null));

  // ---------- Mole Pop: a hole with a mole in it, at four heights (up, half, peeking, gone) ----------
  async function moles(MP) {
    if (!MP || !MP.hole || !MP.critter) return;
    for (const [key, kind] of [["ti_mole", "mole"], ["ti_pmole", "pot"], ["ti_gmole", "gold"]]) {
      const frames = [];
      for (const [dy, face] of [[0, "up"], [34, "oh"], [62, "oh"], [120, "up"]]) {
        const [crit, paws] = MP.critter(kind, face);
        const svg = MP.hole().replace(/ class="mp-hole"| aria-hidden="true"/g, "")
          .replace("<g data-crit></g>", dy >= 120 ? "" : `<g transform="translate(0 ${dy})">${crit}</g>`)
          .replace("<g data-paws></g>", dy ? "" : paws).replace(/<g data-\w+><\/g>/g, "")   // (bare attributes aren't allowed in an svg picture)
          .replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ');
        const c = await img(svg, 120, 170); if (!c) return;
        frames.push(A.mips(c));
      }
      SP[key] = frames;
    }
  }

  // ---------- Flea Market (Tile Garden until 2027-01-02): three of its price-tagged boxes (a record, a boot, the lava lamp) ----------
  async function boxes(FM) {
    if (!FM || !FM.FINDS || !FM.MARKET || !FM.MARKET.box) return;
    const out = [];
    for (const id of ["record", "boot", "lava-lamp"]) {
      const f = FM.FINDS.find((q) => q.id === id); if (!f) return;
      const c = await img(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-3 -4 50 62">${FM.MARKET.box(f)}</svg>`, 50, 62, 3); if (!c) return;
      out.push(A.mips(c));
    }
    SP.ti_tile = out;
  }

  // ---------- Choo-Choo Circuit: its toy engine, and two carriages built from the same blocks ----------
  // Only the art file: without its bear kit (no MASCOTS) the engine draws with an empty cab, which is what we want here
  // (the bear read as "a giant head behind the train" at racer sizes).
  async function borrowTrain() {
    try {
      const win = {};
      for (const url of ["../slitherlink/js/art.js"]) {
        const r = await fetch(url); if (!r.ok) return null;
        new Function("window", "MASCOTS", await r.text())(win, win.MASCOTS);
      }
      return win.THEME || null;
    } catch (e) { return null; }
  }
  // Both drawn in the engine's own units (wheels on y = 0, 33 tall), so engine and carriages match in size:
  // the engine's box is 48 wide, a carriage's 38 (game.js world: 1.4 and about 1.11 road half-widths).
  const VB_H = 33;
  async function train(TH) {
    if (!TH || !TH.engine) return;
    let eng; try { eng = TH.engine(5); } catch (e) { eng = null; }
    if (!eng || !/<rect/.test(eng)) return;
    eng = eng.replace(/<svg[\s\S]*?<\/svg>/g, "");   // and just in case a bear came along anyway: none in the cab
    // a cab window with no one in it, behind the cab's posts (in the engine's units, before the art's translate(0 1))
    const pane = `<rect x="-18" y="-24.6" width="15" height="11.8" rx="1" fill="#a8dcf0" stroke="${O}" stroke-width=".6"/>`;
    const e = await img(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-24 -31 48 ${VB_H}"><g transform="translate(0 1)">${pane}</g>${eng}</svg>`, 480, 330); if (!e) return;
    const wheel = (x) => `<circle cx="${x}" cy="-4.4" r="4.4" fill="#4f4466" stroke="${O}" stroke-width=".7"/><circle cx="${x}" cy="-4.4" r="1.6" fill="#ffd36b" stroke="${O}" stroke-width=".5"/>`;
    const car = (body, roof, trim) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-19 -31 38 ${VB_H}"><g transform="translate(0 1)">` +
      `<rect x="-19" y="-7.8" width="3.4" height="2.4" rx=".8" fill="#4f4466" stroke="${O}" stroke-width=".5"/><rect x="15.6" y="-7.8" width="3.4" height="2.4" rx=".8" fill="#4f4466" stroke="${O}" stroke-width=".5"/>` +
      `<rect x="-16" y="-21.4" width="32" height="13.6" rx="1.6" fill="${body}" stroke="${O}" stroke-width=".7"/>` +
      [-12.6, -3, 6.6].map((x) => `<rect x="${x}" y="-18.6" width="6" height="5.6" rx="1.2" fill="#a8dcf0" stroke="${O}" stroke-width=".6"/>`).join("") +
      `<rect x="-15.6" y="-11.6" width="31.2" height="1.9" fill="${trim}"/>` +
      `<rect x="-17.6" y="-25" width="35.2" height="4.2" rx="1.8" fill="${roof}" stroke="${O}" stroke-width=".7"/>` +
      `<rect x="-17.5" y="-8.6" width="35" height="4.4" rx="2" fill="#3f9e90" stroke="${O}" stroke-width=".7"/>` +
      wheel(-11.2) + wheel(-3.7) + wheel(3.7) + wheel(11.2) + `</g></svg>`;
    const cars = [];
    for (const [b, r, t] of [["#ffd36b", "#ff7a6b", "#3f9e90"], ["#ff7a6b", "#3f9e90", "#ffd36b"]]) {
      const c = await img(car(b, r, t), 380, 330); if (!c) return;
      cars.push(A.mips(c));
    }
    SP.xeng = A.mips(e); SP.xcar = cars;
  }

  // ---------- Little Lagoons: the crab, the sea stars, and a tiny lagoon island ----------
  async function lagoon(LL) {
    if (!LL || !LL.crab || !LL.stars) return;
    const crab = await img(LL.crab("happy"), 100, 80); if (crab) SP.ti_crab = A.mips(crab);
    const stars = [];
    for (const s of LL.stars) { const c = await img(s, 40, 40, 4); if (c) stars.push(A.mips(c)); }
    if (stars.length === 4) SP.ti_star = stars;
    if (LL.palm && LL.hut && LL.flower) {
      const nest = (s, x, y, w) => s.replace("<svg ", `<svg x="${x}" y="${y}" width="${w}" height="${w}" `);
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 110">` +
        `<ellipse cx="120" cy="92" rx="114" ry="17" fill="#e3f6fb" stroke="${O}" stroke-width="3"/>` +
        `<path d="M22 92 C30 70 70 58 120 58 C170 58 210 70 218 92 Z" fill="#f7e3bb" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>` +
        nest(LL.palm, 22, -8, 96) + nest(LL.hut, 118, 6, 72) + nest(LL.flower("#ff9ab5"), 96, 52, 30) + nest(LL.flower("#ffd45e"), 186, 58, 24) +
        nest(LL.stars[0], 66, 66, 26) + nest(LL.crab("happy").replace(/^\s+/, ""), 160, 62, 34) + `</svg>`;
      const c = await img(svg, 240, 110); if (c) SP.ti_isle = A.mips(c);
    }
  }

  // ---------- Cake Stacks: its five win-show cakes (Strawberry, Black Forest, Blueberry, Lemon, Honey Cake) ----------
  // For Dessert Mountain (js/scenery-dessert.js): the summit's showpiece and the Cake Canyon. Only the drawings are kept
  // here, as svg pictures (tiny); Dessert Mountain bakes them into its own canvases while it's the world being raced, so
  // they never cost anything in the other worlds. (candle.js only touches the page when its show runs; art() is pure.)
  const CAKES = { imgs: null, ready: null };
  // Dessert Mountain shows them without their cake stands (Jaime, 2026-12-25: "growing out of the landscape"), so the
  // stand's pieces come off and the box is cut to the cake itself: the bottom tier's foot at y = 35, the crowns on top
  const CAKE_VB = 'viewBox="4 -5.5 32 42"';
  const noStand = (svg) => svg
    .replace(/<path d="M16\.4 37[^>]*\/>/g, "").replace(/<rect x="11\.6" y="41\.5"[^>]*\/>/g, "")
    .replace(/<circle cx="[\d.]+" cy="37\.3"[^>]*\/>/g, "").replace(/<rect x="2\.6" y="35"[^>]*\/>/g, "");
  async function cakes(CW) {
    if (!CW || typeof CW.art !== "function") return;
    const out = [];
    for (let i = 0; i < 5; i++) {
      let svg; try { svg = CW.art(i, i === 1 ? 5 : 4); } catch (e) { return; }
      if (!/<svg/.test(svg)) return;
      svg = noStand(svg.replace(/viewBox="[^"]*"/, CAKE_VB).replace(/ style="[^"]*"| aria-hidden="true"/g, ""));
      const im = await A.svgImage(svg, 640, 840); if (!im) return;
      out.push(im);
    }
    CAKES.imgs = out;
    if (CAKES.ready) CAKES.ready(out);
  }

  // ---------- the arcade town: its Pumpkin house (scarecrow and all) and its Pumpkin cottage ----------
  async function town(TA) {
    if (!TA || !TA.icon) return;
    for (const [key, place, id] of [["ti_phouse", "cottage", "pumpkin-house"], ["ti_pcot", "windmill", "pumpkin"],
      ["ti_ging", "bakery", "gingerbread"], ["ti_wcar", "fair", "winter-carousel"], ["ti_igloo", "observatory", "igloo"], ["ti_scot", "cottage", "snowy-cottage"]]) {
      let svg = ""; try { svg = TA.icon(place, id, 300); } catch (e) { svg = ""; }
      const vb = /viewBox="([-\d.\s]+)"/.exec(svg); if (!vb) continue;
      const [, , bw, bh] = vb[1].trim().split(/\s+/).map(Number);
      const w = 300, h = Math.round(300 * bh / bw);
      svg = svg.replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" ').replace(/ style="[^"]*"/, "").replace(/width="[^"]*" height="[^"]*"/, `width="${w}" height="${h}"`);
      const c = await img(svg, w, h, 2); if (c) SP[key] = A.mips(c);
    }
  }

  // ---------- Twinkle City Rooftops: three of the town's buildings, tinted for a night out on the roof gardens ----------
  async function cityTown(TA) {
    if (!TA || !TA.icon) return;
    for (const [key, place, id] of [["ti_cytea", "bakery", "tea"], ["ti_cycup", "bakery", "cupcake"], ["ti_cylib", "booknook", "library"]]) {
      let svg = ""; try { svg = TA.icon(place, id, 300); } catch (e) { svg = ""; }
      const vb = /viewBox="([-\d.\s]+)"/.exec(svg); if (!vb) continue;
      const [, , bw, bh] = vb[1].trim().split(/\s+/).map(Number);
      const w = 300, h = Math.round(300 * bh / bw);
      svg = svg.replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" ').replace(/ style="[^"]*"/, "").replace(/width="[^"]*" height="[^"]*"/, `width="${w}" height="${h}"`);
      const c = await img(svg, w, h, 2); if (!c) continue;
      const g = c.getContext("2d"); g.globalCompositeOperation = "source-atop"; g.fillStyle = "rgba(34,40,110,.26)"; g.fillRect(0, 0, c.width, c.height);
      SP[key] = A.mips(c); WW[key] = 2600;
    }
  }

  // ---------- the Cozy Arcade Museum: the aquarium's sea turtle, facing either way ----------
  // For Aloha Volcano Island (js/scenery-volcano.js bakes it into its own canvases while it's the world being raced).
  const SEA = { imgs: null, ready: null };
  async function seaFriends(MF) {
    if (!MF || typeof MF.draw !== "function") return;
    const out = {};
    for (const [key, flip] of [["turtleL", false], ["turtleR", true]]) {
      let svg; try { svg = MF.draw("turtle", { flip }); } catch (e) { return; }
      if (!/<svg/.test(svg)) return;
      svg = svg.replace(/ aria-hidden="true"/g, "").replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" ');
      const im = await A.svgImage(svg, 768, 576); if (!im) return;
      out[key] = im;
    }
    SEA.imgs = out;
    if (SEA.ready) SEA.ready(out);
  }

  // ---------- Sparkle Swap: the Gem Buddies (little cut gems with faces), small, for the mine's carts ----------
  const GEMS = { faces: null };
  async function gemBuddies(GM) {
    if (!GM || !GM.markup || !GM.KINDS) return;
    const out = [];
    for (const k of GM.KINDS) { const c = await img(GM.markup("faces", k), 64, 64); if (c) out.push(A.mips(c)); }
    if (out.length) GEMS.faces = out;
  }

  // ---------- Spot of Tea: Rosie's china (her yellow kettle, the brass dragon kettle, a teacup) ----------
  // For the Giant Library's reading nook (js/scenery-library.js bakes them into its own canvases while it's the world
  // being raced). scene.js and the book nook's parts (place-books.js) run together against one stand-in window (with a
  // stand-in for hosts.js's one helper the book nook asks for while it sets its scene up).
  const TEA = { imgs: null, ready: null };
  async function teaSet() {
    let src; try { src = await Promise.all(["../house/js/tea-scene.js", "../house/js/tea-place-books.js"].map((u) => fetch(u).then((r) => (r.ok ? r.text() : null)))); } catch (e) { return; }
    if (!src[0] || !src[1]) return;
    const win = { TEA_HOST: { boxTop: (y) => y } }; try { new Function("window", src[0])(win); new Function("window", src[1])(win); } catch (e) { return; }
    const TS = win.TEA_SCENE; if (!TS || !TS.P || !TS.P.kettle || !TS.P.bcup || !TS.art || !TS.art.dragonPot) return;
    const P = TS.P, out = {};
    const pics = { kettle: [() => P.kettle.draw({ c: "butter" }), [-31, -44, 24, 1]], dragon: [() => TS.art.dragonPot(), [-47, -51, 33, 2]],
      cup: [() => P.bcup.draw({}), [-15, -29, 17, 2]] };
    for (const name in pics) {
      const [fn, [x0, y0, x1, y1]] = pics[name]; let inner; try { inner = fn(); } catch (e) { continue; }
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x0} ${y0} ${x1 - x0} ${y1 - y0}">${inner}</svg>`;
      const im = await A.svgImage(svg, (x1 - x0) * 8, (y1 - y0) * 8); if (im) out[name] = im;
    }
    TEA.imgs = out;
    if (TEA.ready) TEA.ready(out);
  }

  async function load(gameSP, WORLD_W) {
    const [LL, MP, FM, CS, TW, MF] = await Promise.all(["../little-lagoons/js/art.js", "../mole-pop/js/art.js", ["../tile-garden/js/finds.js", "../tile-garden/js/market.js"], "../cake-stacks/js/candle.js", "../arcade/js/town-art.js", ["../house/js/sea-kit.js", "../arcade/js/museum-fish.js"]].map(borrow));
    const TH = await borrowTrain(), GM = await borrow("../sparkle-swap/js/gems.js");
    await Promise.all([
      lagoon(LL && LL.ART).catch(() => {}), moles(MP && MP.MP_ART).catch(() => {}), boxes(FM).catch(() => {}),
      train(TH).catch(() => {}), cakes(CS && CS.CAKE_WIN).catch(() => {}), town(TW && TW.TOWN_ART).catch(() => {}), cityTown(TW && TW.TOWN_ART).catch(() => {}), seaFriends(MF && MF.MUSEUM_FISH).catch(() => {}), gemBuddies(GM && GM.GEMS).catch(() => {}), teaSet().catch(() => {}),
    ]);
    if (window.SCENE && SCENE.vividAll && !/[?&]soft\b/.test(location.search)) {   // the same bolder colours as the rest
      const flat = {}; let n = 0;
      for (const k in SP) (Array.isArray(SP[k][0]) ? SP[k] : [SP[k]]).forEach((m) => { flat["t" + n++] = m; });
      SCENE.vividAll(flat);
    }
    for (const k in SP) gameSP[k] = SP[k];
    Object.assign(WORLD_W, WW);
  }

  // ---------- drawing them (game.js calls this for every sprite marked tie) ----------
  // ww: the sprite's width on screen; from it, how far ahead it is (z, in world units) without being told
  function draw(g, sp, sx, sy, ww, clip, t, sprite, W) {
    const k = sp.kind, m = SP[k];
    if (!m) return true;   // not baked (or its game's file couldn't be read): nothing there
    if (sy - ww * 2.2 > clip) return true;
    const z = CAM_DEPTH * WW[k] * (W / 2) / Math.max(1e-3, ww);
    if (k === "ti_mole" || k === "ti_pmole" || k === "ti_gmole") {
      // up while you're coming, a quick look round now and then, and down the hole as you whizz past
      const peek = ((t * 0.35 + sp.ph) % 1) < 0.86 ? 1 : 0.2, near = Math.min(1, Math.max(0, (z - 500) / 900));
      const lv = Math.min(peek, near), f = lv > 0.8 ? 0 : lv > 0.5 ? 1 : lv > 0.2 ? 2 : 3;
      sprite(m[f], sx, sy, ww, clip);
      return true;
    }
    if (k === "ti_tile") { sprite(m[sp.v || 0], sx, sy, ww, clip); return true; }
    if (k === "ti_crab") {   // a sideways scuttle, to and fro, with a little bounce in its step
      const q = Math.sin(t * 1.3 + sp.ph), x = sx + q * ww * 0.6, hop = Math.abs(Math.sin(t * 9 + sp.ph)) * ww * 0.05 * Math.min(1, Math.abs(Math.cos(t * 1.3 + sp.ph)) * 2);
      sprite(m, x, sy - hop, ww, clip);
      return true;
    }
    if (k === "ti_star") {
      const im = m[sp.v || 0], y = sy - (sp.lift || 0) * ww;
      if (!sp.rot || ww < 24) { sprite(im, sx, y, ww, clip); return true; }
      if (y > clip) return true;
      g.save(); g.translate(sx, y - ww / 2); g.rotate(sp.rot + Math.sin(t * 0.8 + sp.ph) * 0.06); sprite(im, 0, ww / 2, ww, clip == null ? null : clip - y + ww / 2); g.restore();
      return true;
    }
    sprite(m, sx, sy, ww, clip);
    return true;
  }

  return { load, draw, SP, CAKES, SEA, GEMS, TEA };
})();
