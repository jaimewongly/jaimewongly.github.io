// Toot Toot Rally: world tie-ins, little nods to the other arcade games (Jaime, 2026-12-25: "Easter eggs, doesn't have to
// be too subtle"). Every drawing is the other game's REAL one, read from that game's own folder, so they always match:
//   Windmill Garden: Mole Pop's moles peeking out of holes by the road (they duck as you whizz past; one wears the
//     flowerpot hat, one is the gold mole), Hazel watering a flower bed with her little watering can (the Mole Pop cover
//     look), and a row of Tile Garden tiles standing in the bed.
//   Seaside Harbour: Little Lagoons' crabs scuttling on the sand and its sea stars on the sand, the rocks and the pier
//     posts, plus a tiny lagoon island (its palm, hut, flower and a sea star) out on the water.
//   Tumbleweed Gulch: a Cookie Box cookie stand on main street, with that game's own iced cookies. (The trestle train
//     wears Choo-Choo Circuit's colours: that one is drawn in js/scenery-west.js.)
// The other games keep their drawings on window.ART too, so each file runs here against a stand-in window and only its
// drawings come back. If a file can't be read (offline before it was kept), that nod just isn't there.
// Placement happens now (the tracks are built); the pictures bake after the friends load (game.js awaits TIEINS.load).
window.TIEINS = (() => {
  "use strict";
  const A = window.ART, O = A.O, bake = A.bake, rr = A.rr, fs = A.fs, circ = A.circ, ell = A.ell;
  const SP = {};   // the baked tie-in pictures (game.js's SP gets them too)
  const WW = { ti_mole: 520, ti_pmole: 520, ti_gmole: 520, ti_hazel: 760, ti_tile: 400, ti_crab: 500, ti_star: 320, ti_isle: 2200, ti_cookies: 1350 };
  const CAM_DEPTH = 1 / Math.tan((100 / 2) * Math.PI / 180);   // game.js K.fov 100

  // ---------- placing them by the road ----------
  const put = (T, i, kind, x, o) => { const s = T.segs[((i % T.N) + T.N) % T.N]; s.sprites.push(Object.assign({ kind, x, tie: 1, ph: (i * 0.618) % 1 * 6 }, o || {})); return s; };
  const TR = (id) => (window.TRACKS || []).find((t) => t.id === id);
  (function place() {
    const G = TR("garden");
    if (G) {
      // a mole patch across from the windmill (Mole Pop's garden is by the windmill), and another across from Hazel
      [[236, 1.85, "ti_mole"], [252, -1.9, "ti_mole"], [266, 1.95, "ti_pmole"], [282, -1.85, "ti_mole"], [304, 1.85, "ti_mole"], [316, -1.95, "ti_mole"]]
        .forEach(([i, x, k]) => put(G, i, k, x));
      [[1076, -1.85, "ti_mole"], [1086, -1.95, "ti_gmole"], [1098, -1.85, "ti_mole"]].forEach(([i, x, k]) => put(G, i, k, x));
      // Hazel's flower bed on the sweets straight (inside the picket fence): Tile Garden tiles, the bed, Hazel watering it
      put(G, 1074, "ti_hazel", 1.85);
      put(G, 1079, "ti_tile", 1.72, { v: 0 }); put(G, 1082, "ti_tile", 1.72, { v: 1 }); put(G, 1085, "ti_tile", 1.72, { v: 2 });
      put(G, 1077, "flowers1", 2.2, { tie: 0 });   // the bed she's watering
      for (let i = 1058; i <= 1076; i++) { const sp = G.segs[i].sprites; for (let n = sp.length - 1; n >= 0; n--) if (/^(flowers|tulips)/.test(sp[n].kind) && sp[n].x > 0 && !sp[n].tie) sp.splice(n, 1); }   // nothing in front of her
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
    const Wt = TR("west");
    if (Wt) put(Wt, 34, "ti_cookies", 2.45);   // main street, between the boot shop and the post office
  })();

  // ---------- reading another game's drawings ----------
  // runs that game's art file against a stand-in window; returns what it put there (plus a top-level const Art, if any)
  async function borrow(url) {
    try {
      const r = await fetch(url); if (!r.ok) return null;
      const src = await r.text(), win = {};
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

  // ---------- Hazel with her little watering can (two frames: holding it, then tipping it so water sprinkles out) ----------
  const CAN = (rot) => `<g transform="translate(168 204) rotate(${rot})"><path d="M14 -6 L44 -26 L48 -21 L22 4 Z" fill="#7fc0a8" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>` +
    `<ellipse cx="47" cy="-25" rx="6" ry="9" transform="rotate(-36 47 -25)" fill="#a9dcc8" stroke="${O}" stroke-width="3.6"/>` +
    `<path d="M-18 -22 C-30 -22 -32 6 -18 8" fill="none" stroke="${O}" stroke-width="9" stroke-linecap="round"/><path d="M-18 -22 C-30 -22 -32 6 -18 8" fill="none" stroke="#7fc0a8" stroke-width="3.6" stroke-linecap="round"/>` +
    `<path d="M-20 -14 C-20 -24 22 -24 22 -14 L20 18 C20 24 -18 24 -18 18 Z" fill="#8fd0b6" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>` +
    `<ellipse cx="1" cy="-16" rx="16" ry="4.5" fill="#6aa892" stroke="${O}" stroke-width="3"/>` +
    `<path d="M-6 0 c0 -5 7 -5 7 0 c0 -5 7 -5 7 0 c0 5 -7 9 -7 11 c0 -2 -7 -6 -7 -11 Z" fill="#ff9ab5" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/></g>`;   // from arcade/tools/covers/friends2.html (the Mole Pop cover)
  const DROPS = [[214, 168, 5], [222, 186, 4.4], [212, 200, 4], [228, 206, 3.6]].map(([x, y, r]) =>
    `<path d="M${x} ${y - r * 1.8} C${x + r} ${y - r * 0.4} ${x + r} ${y + r} ${x} ${y + r} C${x - r} ${y + r} ${x - r} ${y - r * 0.4} ${x} ${y - r * 1.8} Z" fill="#a9dcf2" stroke="${O}" stroke-width="2"/>`).join("");
  async function hazel() {
    const v = window.COZY_VISIT; let svg = null;
    try { svg = v && v.drawFriend("hazel", { viewBox: "-20 -40 280 290" }); } catch (e) { svg = null; }
    if (!svg) return;
    const frames = [];
    for (const f of [0, 1]) {
      const s = svg.replace(/<\/svg>\s*$/, CAN(f ? -32 : -12) + (f ? DROPS : "") + "</svg>");
      const c = await img(s, 280, 290); if (!c) return;
      frames.push(A.mips(c));
    }
    SP.ti_hazel = frames;
  }

  // ---------- Tile Garden: three of its tiles standing in Hazel's bed (Ivory, with a tulip, a daisy and a sunflower) ----------
  async function tiles(TG) {
    if (!TG || !TG.KINDS || !TG.tileOf) return;
    const list = TG.KINDS.garden || [], out = [];
    for (const name of ["Tulip", "Daisy", "Sunflower"]) {
      const k = list.find((q) => q.name === name); if (!k) return;
      const c = await img(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -2 50 62">${TG.tileOf(k, "ivory")}</svg>`, 50, 62, 3); if (!c) return;
      out.push(A.mips(c));
    }
    SP.ti_tile = out;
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

  // ---------- Cookie Box: a little cookie stand on main street, with that game's own iced cookies ----------
  async function cookies(CB) {
    const Art = CB && CB.Art; if (!Art || !Art.cookie || !Art.DESIGNS) return;
    const pick = (s, f) => { const D = Art.DESIGNS[`${f}-${s}`]; return Art.cookie(s, { size: 120, dough: D ? D.dough : undefined, deco: D ? D.deco : undefined }); };
    const ck = [];
    for (const [s, f] of [["heart", "pinkLace"], ["teddy", "chocDip"], ["flower", "sprinkle"], ["scallop", "chocStripe"], ["heart", "sprinkle"]]) {
      let svg; try { svg = pick(s, f); } catch (e) { svg = null; }
      const c = svg && await img(svg.replace(/ width="120" height="120"/, ""), 60, 60, 3); if (c) ck.push(c);
    }
    if (ck.length < 5) return;
    const PINK = "#f9cdd6", PINKD = "#f08aa6", WOOD = "#c98a52", WOODL = "#e8b77e", CREAM = "#fffaf2";
    const c = bake(420, 420, (g) => {
      ell(g, 210, 410, 196, 9); g.fillStyle = "rgba(90,60,40,.14)"; g.fill();
      for (const x of [40, 368]) { rr(g, x, 120, 18, 290, 6); fs(g, WOOD, 6); }
      // the counter: a wooden box with planks, three cookies on a tray on top
      rr(g, 24, 262, 372, 142, 10); fs(g, WOODL, 7);
      g.strokeStyle = "#c89462"; g.lineWidth = 4; for (const y of [300, 336, 372]) { g.beginPath(); g.moveTo(34, y); g.lineTo(386, y); g.stroke(); }
      rr(g, 14, 246, 392, 24, 8); fs(g, WOOD, 6);
      // a big cookie in a frame on the counter's front, like the shop's sign
      circ(g, 210, 334, 52); fs(g, CREAM, 6); g.drawImage(ck[0], 166, 290, 88, 88);
      rr(g, 60, 216, 300, 34, 14); fs(g, CREAM, 5);
      [1, 2, 3, 4].forEach((n, k) => g.drawImage(ck[n], 72 + k * 72, 168, 60, 60));
      // the scalloped awning (one solid pink, the Cookie Box colour), and the sign board
      g.beginPath(); g.moveTo(10, 126); g.lineTo(46, 76); g.lineTo(374, 76); g.lineTo(410, 126); g.closePath(); fs(g, PINK, 7);
      g.beginPath(); g.moveTo(10, 126); for (let i = 0; i < 8; i++) g.arc(35.6 + i * 50 + 0.4, 126, 25, Math.PI, 0, true); g.lineTo(410, 126); fs(g, PINKD, 6);
      rr(g, 60, 8, 300, 70, 16); fs(g, CREAM, 7);
      g.fillStyle = O; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "600 42px Fredoka, 'Trebuchet MS', sans-serif";
      g.fillText("COOKIE BOX", 210, 45, 270);
    });
    SP.ti_cookies = A.mips(c);
  }

  async function load(gameSP, WORLD_W) {
    const [LL, MP, TG, CB] = await Promise.all(["../little-lagoons/js/art.js", "../mole-pop/js/art.js", "../tile-garden/js/art.js", "../cookie-box/js/cookies.js"].map(borrow));
    await Promise.all([
      lagoon(LL && LL.ART).catch(() => {}), moles(MP && MP.MP_ART).catch(() => {}), tiles(TG && TG.ART).catch(() => {}),
      hazel().catch(() => {}), cookies(CB).catch(() => {}),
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
  let racers = null, racersOf = null;
  function hazelRacing() {
    const api = window.__racer, ks = api && api.karts ? api.karts() : null;
    if (ks !== racersOf) { racersOf = ks; racers = !!(ks && ks.some((k) => k.f && k.f.id === "hazel")); }
    return racers;
  }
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
    if (k === "ti_hazel") {
      if (hazelRacing()) return true;   // she's out racing today
      sprite(m[Math.floor(t * 0.7 + sp.ph) % 2], sx, sy, ww, clip);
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

  return { load, draw, SP };
})();
